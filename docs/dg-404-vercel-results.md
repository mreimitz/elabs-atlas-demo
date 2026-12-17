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

## Q1. Cold start

Not measured.

## Q2. Event stream cut and reconnect

Not measured. `ATLAS_EVENT_STREAM_ENABLED=false` in phase 1.

## Q3. Daily jobs

Design: `ATLAS_SCHEDULER=external`; `.github/workflows/daily-jobs.yml` sends `POST /internal/jobs/run-due` at 00:23 UTC. Not observed yet.

## Q4. Fit

Not measured.
