# DG-404: Atlas on Vercel's Container Runtime, observations

Spike S4 of RS-35 (`planning/Research/RS-35-open-source-distribution/outputs/2026-11-21-spike-s4-vercel-test-plan.md` in the Atlas repository), run on this edition. Every row says what was observed and when. A row without an observation says "not measured".

## Limits read (Vercel docs, read 2026-12-11)

| Limit | Value | Source |
| --- | --- | --- |
| Container Runtime status | Beta, all plans | vercel.com/docs/functions/runtimes/container |
| How a container is built | Root `Dockerfile` (or `Dockerfile.vercel`) built by Vercel, pushed to Vercel Container Registry | same |
| Port | default 80, override with the `PORT` env var | same |
| Max request duration | Pro: default 300 s, max 800 s | vercel.com/docs/functions/limitations |
| Memory / CPU | Pro: default 2 GB / 1 vCPU, max 4 GB / 2 vCPU | same |
| Scale to zero | after 5 min without traffic (production), 30 s (preview); SIGTERM, 30 s grace | same |
| Streamed responses | count against the max duration | same |
| Cron | Vercel Cron sends GET only; Vercel Schedules (beta) can POST but has no auth header | vercel.com/docs/cron-jobs, /docs/schedules/configuration |
| Region | single region by default (`iad1`) | vercel.com/docs/functions/runtimes |

## Deployment

### Run 1: 2026-12-17, "Edition release" run 50071859040 (merge of PR #1)

| Step | Result |
| --- | --- |
| Build, manifest comparison, smoke on a GitHub-hosted runner | passed |
| Push | `ghcr.io/mreimitz/elabs-atlas-demo@sha256:09f6478ca56a4de6ee1dc1fcee3f1a6fa798289d270c7ca3cdf7866e5808eea4` |
| Anonymous pull check (what Vercel's build needs) | passed: the package pulls anonymously |
| Database roles against Neon | **failed** at `role-create`, `sqlstate` `XX000`; production unchanged |

Findings:

- **TLS to Neon with `verify` works.** The roles job connected as Neon's owner role and ran its reads (`admin-connect`, `admin-check`, `role-read`) before the failing statement. It ran with `rejectUnauthorized: true`, Node's bundled CA store and no CA file. That client setting is the same one the runtime uses with `ATLAS_DATABASE_TLS=verify`.
- **Neon refuses pre-hashed passwords.** `db-roles-managed.mjs` creates a role (and resets a password) with a SCRAM-SHA-256 verifier. Neon's docs (neon.com/docs/manage/roles, read 2026-12-17): "Passwords must be supplied in plain text … Hashed passwords are not supported"; a hash "fails with `Neon only supports being given plaintext passwords`". Neon also requires about 60 bits of entropy (the 64-hex-character passwords are fine).
- **Workaround in this edition** (`deploy/vercel/deploy.sh`): before the roles phase, set the three login roles' passwords in plaintext over verified TLS (create if missing, else set again). The roles phase then finds every login working and sets no password itself. Tested locally against PostgreSQL 16 with TLS, twice: the first run created the roles (`passwordsSet: []`), the re-run reported `changed: false`. Not yet run against Neon.
- **For Atlas core:** consider a plaintext-password mode in `db-roles-managed.mjs` (for example `ATLAS_DB_PASSWORD_FORM=plaintext`) for managed PostgreSQL services that refuse verifiers.

### Run 2: 2026-12-17, run 50074050191 (merge of PR #2, the inline workaround)

| Step | Result |
| --- | --- |
| Build, smoke, push | passed; image `…@sha256:6f3532585f3fd55839f9ecc5ffa1476344246acfd02b391d5c1e18a7a280c1c8` |
| Neon login roles (workaround) | passed: `atlas_migrator`, `atlas_runtime`, `atlas_backup` created |
| Atlas roles phase on Neon | passed: `administrator: "createrole"`, created only `atlas_audit_reader` (so Neon accepted a role without a password), `passwordsSet: []`, migrator membership granted, database `atlas` created |
| Migration | passed: schema 137 (137 applied) |
| Grants | passed |
| Vercel candidate | **failed**: the deployment was empty ("Build Completed … [36ms]", no outputs) and answered Vercel's `404 NOT_FOUND`; readiness never 200, not promoted; production unchanged |

Findings:

- **The project's framework is unset, so Vercel did not use the Container Runtime.** A root `Dockerfile` alone, and a `Dockerfile.vercel` alone (tested by hand), both built nothing. A `vercel.json` with `{"framework":"container"}` next to the root `Dockerfile` (tested by hand as an unpromoted candidate) built the container: Vercel pulled `FROM ghcr.io/mreimitz/elabs-atlas-demo@sha256:6f35…` anonymously, built in 3.2 s, pushed it to its registry (`vcr.vercel.com/elabs-ai/elabs-atlas-demo/dockerfile@sha256:213e4448…`) and served it. `deploy.sh` now writes that `vercel.json`.
- **Vercel can build FROM a public ghcr.io image by digest.** No `vercel vcr` step is needed.
- **On that candidate:** `/api/version` answered exactly 0.1.0-rc.5 (build 1.261208.154055, commit f539e646) and edition `atlas-demo` 0.1.0. `/health/ready` first answered 503: the probe budget is 1 s (`probeTimeoutMs`), and the first probe spent 1,053 ms on 23 database statements. The next four answered 200 in 1.16 s, then 0.19 to 0.23 s. Neon's compute was probably waking up. `deploy.sh` retries readiness 10 times, 10 s apart, which covers it.
- **Two instances started within the same second**, each printing its own setup token. A setup token works only on the instance that printed it, so the setup wizard may need several tries, or a single instance while setting up.
- `vercel curl` added a "Protection Bypass for Automation" secret to the project the first time it ran; it stays until revoked.

### Run 2, attempt 2: 2026-12-17 (project framework set to `container` through the API, job re-run)

- Database steps passed again with nothing to do: login roles `password-set`, roles phase `changed: false`, migration `applied: 0` (schema 137), grants passed.
- The candidate built as a container ("Ready in 17s"): `elabs-atlas-demo-c05fh1x4j`.
- The script's readiness check still failed 10 times. The candidate was healthy: asked by hand right after, `/health/ready` answered 200 in 0.20 s and 0.24 s, and `/api/version` answered exactly rc.5 and edition `atlas-demo` 0.1.0. **Script bug:** the `vc` helper appended `--token … --scope …` after its arguments, and in `vercel curl … -- <curl options>` everything after `--` goes to curl. So the CLI had no token, started an interactive device login and failed every time (reproduced by hand). Fixed: global options now come first, and the error output of `vercel curl` is no longer discarded. `vercel deploy` and `vercel promote` were not affected: nothing in their calls follows `--`.

### Run 3: 2026-12-17, run 50089538431 (merge of PR #3, d158d8c)

| Step | Result |
| --- | --- |
| Build (now with `vercel-etag-shim.cjs`), manifest comparison, smoke, push | passed; image `…@sha256:1aa1ded195a2c32caf5b0033e134955cd3a69dc64ee64c411b226a5d89f55df5` |
| Database (roles, migration, grants) | passed, nothing to change (`changed: false`, `applied: 0`) |
| Vercel container build | passed: `FROM` pulled from ghcr.io by digest (buildah cache hit) |
| Candidate readiness and `/api/version` (through `vercel curl`) | **passed**: the `--token`/`--scope` order fix is confirmed |
| Promote | **failed**: `vercel promote https://elabs-atlas-demo-1j888prgr-elabs-ai.vercel.app` (run inside the folder with `.vercel/project.json`) → "Deployment doesn't belong to current team elabs-ai" |

- The deployment really is in team `elabs-ai` (read-only API: `team.id` `team_CREpBGwTjqJ21Rj1cpNRTPCv`). The CLI compares it with its own "current team", which did not match in that setup. Not pinned down further.
- The planning session then promoted the same candidate by hand: `vercel --token … --scope elabs-ai promote dpl_9Dcgg3HKxrZMPFVcQ1AFGdDHCemc --yes`, run from a folder without `.vercel/project.json`. That succeeded, and atlas.elabs-ai.com now serves it, **so the ETag shim is live**.
- Fix in `deploy.sh`: resolve the candidate's deployment ID with `vercel inspect <url>`, then `vercel promote <dpl_id> --yes` from a folder without the project link. This is the path proven by hand. The ID lookup is verified read-only against this candidate. The promote itself is verified only by the hand promotion, not yet by the workflow.

### Run 4: 2026-12-17, run 50092060465 (merge of PR #4, 21c6e24)

- Everything up to the switch passed again: build, database, container build, candidate readiness and version.
- Promote **failed** again: `vercel promote dpl_J9mRnmfqs3aK3rg1KHXvDoZ24F4K --yes`, by ID and from a folder without `.vercel/project.json`, answered "Deployment doesn't belong to current team elabs-ai". The same command works by hand with a different token, so the CLI's team lookup for the CI token is the problem, not the URL form or the project link. Production stayed on `dpl_9Dcgg3HK…`.
- Fix: `deploy.sh` now promotes through the REST API (`POST /v10/projects/<project>/promote/<deployment>?teamId=<team>`), with the token in a mode-600 header file. Before that, it prints the team the token reaches (`GET /v2/teams/<team>`, slug and ID; a failure says the token is not on that team). After it, it waits until `GET /v4/aliases/<domain>` names the new deployment (30 tries, 5 s apart). `targets.production` on the project was not usable for this: it named a cancelled deployment, apparently the ignored Git build of `main`.
- Verified read-only with the session's token: team lookup 200 (`elabs-ai`); a wrong team 403; the alias lookup names the current production deployment. The POST was not run outside the workflow.

### Run 5: 2026-12-17, run 50094837028 (merge of PR #5, 85b1dd6)

- It stopped at the new team diagnostic, before the promotion: `GET /v2/teams/team_CREpBGwTjqJ21Rj1cpNRTPCv` → **403 `{"error":{"code":"team_unauthorized"}}`**. Production unchanged.
- **Finding:** `VERCEL_TOKEN` ("elabs-atlas-demo release") is a team-scoped token for `team_CREpBGwTjqJ21Rj1cpNRTPCv` with no user scope. It can deploy, but it gets 403 `team_unauthorized` on `GET /v2/teams/:id`. The CLI's `vercel promote` probably failed for the same reason: it resolves the team before promoting ("Deployment doesn't belong to current team", runs 3 and 4).
- Fix: the team lookup is now only a diagnostic. On non-2xx it prints `deploy/vercel: warning: team lookup HTTP <status> (team-scoped token?)` and Vercel's body, then continues. The promotion POST and the alias wait are unchanged. Run 4's note above says the lookup's failure stops the script; that is no longer so.

### Strong ETags behind Vercel (`vercel-etag-shim.cjs`)

Found by the planning session with a probe deployment on the `elabs-ai` team: Vercel compresses responses of about 1 KB or more (brotli) and then rewrites a strong ETag `"x"` into a weak `W/"x"`. `Cache-Control: no-transform` does not prevent this. The rc.5 client accepts only strong ETags (`/^"[A-Za-z0-9_-]+"$/`), so `GET /api/v1/public` (2 to 3 KB) failed with "The Atlas service returned an unexpected response". The catalog works only because its response is small. A response that already names a `Content-Encoding` (`identity` or `gzip`) keeps its strong ETag through Vercel.

Workaround in this edition, with the Atlas image unchanged: `vercel-etag-shim.cjs`, loaded through `NODE_OPTIONS=--require` in the edition image, marks every response that has an ETag and no encoding as `Content-Encoding: identity`. Such responses then go out uncompressed. Responses without an ETag are untouched.

**Remove the shim once Atlas accepts weak ETags** (planned as an Atlas core change): delete `vercel-etag-shim.cjs`, its two lines in `Dockerfile` and its line in `.dockerignore`.

Verified locally (2026-12-17):
- the shim in plain Node: an ETag set with `setHeader` or passed to `writeHead` gets `identity`, an existing `gzip` is kept, a 304 with an ETag gets `identity`, and a response without an ETag gets nothing;
- `./build.sh` accepts the changed Dockerfile (pack check and in-build check pass), and `./smoke.sh` answers ready;
- the image's HEALTHCHECK passes with the shim loaded (`healthy`, exit 0).

Not verified locally: `/api/v1/public` itself, which needs a signed-in session (401 without one, no ETag). Not yet observed on Vercel.

## Q1. Cold start

First observations (candidate `elabs-atlas-demo-lzhtf1tdi`, 2026-12-17, through `vercel curl`, which adds its own overhead): the first request after deploy, `/health/live`, answered 200 in 1.47 s; the server logged `server-started` about 0.7 s after `managed-services-composed`. Not yet measured: first request after a 5-minute scale-down, repeated over a day.

## Q2. Event stream cut and reconnect

Not measured. `ATLAS_EVENT_STREAM_ENABLED=false` in phase 1.

## Q3. Daily jobs

Design: `ATLAS_SCHEDULER=external`; `.github/workflows/daily-jobs.yml` sends `POST /internal/jobs/run-due` at 00:23 UTC. Not observed yet.

## Q4. Fit

Not measured.
