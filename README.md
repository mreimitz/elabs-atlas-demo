# elabs-atlas-demo: a personal Atlas edition on Vercel

This repository is a working **Atlas edition**: an organization pack plus a declaration that pins one released Atlas, built into one container image. It runs at <https://atlas.elabs-ai.com> on Vercel's Container Runtime (beta) with a Neon PostgreSQL database.

The repository also contains a standalone [public Atlas website](website/README.md). It introduces Atlas and presents interactive examples without a visitor account. It is built and deployed separately from the authenticated workspace, and served on the same address at <https://atlas.elabs-ai.com/welcome/>. The redesign in `website-v2/` is served beside it at <https://atlas.elabs-ai.com/welcome/v2/>.

It is also a tutorial. Follow the steps below to make your own edition repository. Nothing here contains Atlas source code. The build pulls the released Atlas builder image by digest, and the pack in `pack/atlas-demo/` is the only thing this repository adds.

| What                | Value                                                             |
| ------------------- | ----------------------------------------------------------------- |
| Edition / pack id   | `atlas-demo`, edition version `0.1.0`                             |
| Atlas release       | `0.1.0-rc.5` (builder, runtime and operations images pinned by digest) |
| Image               | `ghcr.io/mreimitz/elabs-atlas-demo:0.1.0-atlas0.1.0-rc.5`, deployed by digest |
| Hosting             | Vercel team `elabs-ai`, project `elabs-atlas-demo`, Container Runtime |
| Database            | Neon PostgreSQL 16 (Vercel Marketplace)                           |
| Sign-in             | Atlas's own (Better Auth) with Google, invite-only                |

## What is in this repository

| Path                               | What it is                                                                                         |
| ---------------------------------- | -------------------------------------------------------------------------------------------------- |
| `atlas.edition.json`               | The declaration: edition id and version, the Atlas release, builder and runtime by digest, the pack, the image name. |
| `atlas.edition.schema.json`        | Its schema (from Atlas's `edition-template/`).                                                     |
| `release-manifest.json`            | A copy of the Atlas release's manifest; the digests in the declaration must match it.              |
| `pack/atlas-demo/`                 | The organization pack: theme, brand, starters, templates. A copy of Atlas's `neutral` pack, renamed. |
| `Dockerfile`, `.dockerignore`      | The edition image (two stages: the builder builds the pack, the runtime runs it). Unchanged template. |
| `build.sh`, `smoke.sh`, `push.sh`  | Steps 1–4 of the edition contract: check and build, start and answer ready, push.                  |
| `deploy/deploy.sh`                 | Step 5, the deploy kit: `./deploy/deploy.sh <target>`.                                             |
| `deploy/vercel/`                   | **The target this edition uses**: database jobs, candidate deployment, check, promote. `env.example` lists every key. `website.sh` deploys the public website, which the workspace serves under `/welcome/`. |
| `deploy/compose/`                  | The reference target on one machine. Kept because `smoke.sh` uses it for step 3.                   |
| `scripts/smoke-env.sh`             | Writes a throwaway env file so `smoke.sh` runs on a CI runner.                                    |
| `.github/workflows/release.yml`    | Push to `main` or manual dispatch: build, smoke, push to ghcr.io, deploy to Vercel.                |
| `.github/workflows/website-release.yml` | Push to `main` touching `website/` or `website-v2/`, or manual dispatch: build, test and deploy the public website and the redesign. |
| `.github/workflows/check.yml`      | Pull requests: check and build only. No secrets.                                                   |
| `.github/workflows/daily-jobs.yml` | Once a day: `POST /internal/jobs/run-due` (Atlas's daily jobs, since the container sleeps).        |
| `docs/dg-404-vercel-results.md`    | What was observed running Atlas on Vercel (cold start, stream cut, daily jobs, fit).              |

## Make your own edition

### 1. Copy the template

Start from Atlas's `edition-template/` (or from this repository). Keep `Dockerfile`, `.dockerignore`, `build.sh`, `smoke.sh`, `push.sh`, `deploy/deploy.sh` and `deploy/compose/`. Drop the deploy targets you will not use (this edition dropped `deploy/azure`).

### 2. Pin a release

Pick a published Atlas release (Atlas's `docs/releases/<version>/`). Copy its `release-manifest.json` into the repository root, and set these three values in `atlas.edition.json` from it:

```json
"atlas": {
  "version": "0.1.0-rc.5",
  "builder": "ghcr.io/mreimitz/atlas-builder:0.1.0-rc.5@sha256:53aa6f23…",
  "runtime": "node:22-bookworm-slim@sha256:43ac6c60…"
}
```

The digest is what builds; the tag is only for people. Upgrading later means changing these three values and the manifest together.

### 3. Make the pack yours

Copy a pack into `pack/<your-id>/` and set its `id` to the same value as `edition` in `atlas.edition.json`. Atlas's `pack/neutral/` is a good start: this edition copied it unchanged except for the id. Two rules for an edition's pack:

- no `deploy`, `local` or `guard` key in `pack.json` (the check refuses them), so delete `guard`;
- no `checks/` folder inside the image (`.dockerignore` already drops it; this edition removed it).

Keep the pack's `atlas` range. `>=0.1.0 <1.0.0` accepts the prerelease `0.1.0-rc.5`; the check confirmed that.

Then change `theme/`, `brand/` and `workspace/` at will. Atlas's `docs/organization-pack.md` describes every key.

### 4. Build and test locally

You only need Docker:

```sh
./build.sh                                     # steps 1 and 2: check, then build; prints the tag
scripts/smoke-env.sh /tmp/smoke.env            # a throwaway env file
ATLAS_ENV_FILE=/tmp/smoke.env ./smoke.sh       # step 3: start with PostgreSQL, migrate, answer ready
```

To compare your pinned digests with the release:

```sh
docker run --rm --network none -v "$PWD:/edition:ro" <builder image> \
  atlas pack check --edition /edition --manifest /edition/release-manifest.json
```

### 5. Connect Vercel and Neon

1. **Vercel project.** Create a project in your team (no Git connection is needed: the workflow deploys with the CLI). Put its `orgId` and `projectId` (Project Settings → General) and your domain in `deploy/vercel/settings.json`. Under Settings → Functions, raise the max duration to 800 s (Pro). Add your domain under Settings → Domains.
2. **Neon.** In the Vercel dashboard go to Storage → Marketplace → Neon and create a PostgreSQL 16 database. Connect it to the project for **Production only**. For previews, use a separate Neon branch, or no database at all. Never give Preview the production database.
3. **Safeguards for a public repository.**
   - Production secrets live only in Vercel's *Production* environment and in the GitHub environment `production`.
   - Deploying workflows run on `push` to `main`, `workflow_dispatch` or `schedule`, never on `pull_request_target`.
   - If you also connect the Git repository to Vercel, keep *Git Fork Protection* on (Settings → Git). It is on by default.

### 6. Set the environment

`deploy/vercel/env.example` lists every key, with a recipe for each secret. It has two parts:

- **A. Vercel project env, Production.** `PORT=8080` (Vercel's default is 80), the public origin, `ATLAS_DATABASE_URL` as `atlas_runtime`, the keyring, the pepper, the auth secret, the session limits, `ATLAS_SCHEDULER=external` plus its token, `ATLAS_MAIL=none`, `ATLAS_STORAGE=database`, `ATLAS_MCP_ENABLED=true`, `ATLAS_EVENT_STREAM_ENABLED=false`, and later the two Google keys and `ATLAS_AUTH_EMAIL_PASSWORD=false`.
- **B. GitHub environment `production`.** `VERCEL_TOKEN`, Neon's owner URL (`ATLAS_DB_ADMIN_URL`), the three database role passwords and `ATLAS_SCHEDULER_TOKEN`. Also set the repository variable `ATLAS_PUBLIC_ORIGIN`.

Generate secrets with `openssl` and paste them straight into the dashboards. They never need to exist in a file or a chat.

Then push to `main` (or run *Edition release* by hand). The workflow does the following:

1. builds the image, compares it with the manifest, and starts it once with a throwaway database;
2. pushes the image to `ghcr.io/<owner>/<repo>`;
3. creates the database roles, migrates and applies grants, using Atlas's `atlas-ops` image;
4. deploys a candidate that is just `FROM <image>@sha256:<digest>`, without the domain;
5. checks that the candidate answers `/health/ready` and that `/api/version` names exactly the pinned release;
6. promotes the candidate.

The ghcr.io package must be **public** so Vercel can pull it. After the first push, open Package settings → Change visibility.

### 7. Run the setup wizard

On an empty database Atlas prints a one-time setup token in its log at every start (`{"event":"setup-token","token":"atlas-setup-…"}`). Find it with `vercel logs` or in the Vercel dashboard (Deployment → Logs). Keep one instance running while you set up: a new start prints a new token.

1. Create a Google OAuth client (Google Cloud Console → APIs & Services → Credentials → OAuth client ID → *Web application*). Authorized redirect URI: `https://<your domain>/api/identity/better-auth/callback/google`.
2. Put `ATLAS_AUTH_GOOGLE_CLIENT_ID`, `ATLAS_AUTH_GOOGLE_CLIENT_SECRET` (Sensitive) and `ATLAS_AUTH_EMAIL_PASSWORD=false` in the Vercel Production env and redeploy. You can also enter the Google keys in the wizard itself, which stores them sealed with `ATLAS_CURSOR_KEYS`.
3. Open `https://<your domain>/setup`, paste the token, name your organization, and run the **Google test sign-in**. The account that passes the test becomes the owner and first administrator, and setup closes for good.
4. Invite people by email from the administration pages. Sign-in is invite-only by default.

## Daily jobs on a platform that sleeps

Vercel stops an idle container after about 5 minutes, so Atlas's in-process daily timer would rarely fire. With `ATLAS_SCHEDULER=external`, Atlas runs its daily jobs only when `POST /internal/jobs/run-due` arrives with `Authorization: Bearer <ATLAS_SCHEDULER_TOKEN>`.

- Vercel Cron sends `GET`, which the route refuses.
- Vercel Schedules can send `POST` but has no header for the token.
- So `.github/workflows/daily-jobs.yml` sends the request at 00:23 UTC.

GitHub pauses scheduled workflows in public repositories after 60 days without commits.

## Known issues

- **Strong ETags behind Vercel.** Vercel compresses larger responses and weakens their ETags, which Atlas 0.1.0-rc.5's browser client refuses ("The Atlas service returned an unexpected response"). `vercel-etag-shim.cjs`, loaded by the edition image, sends responses that carry an ETag uncompressed, so their ETag stays strong. It is the only change to Atlas's template `Dockerfile`. Remove it once Atlas accepts weak ETags. Details: `docs/dg-404-vercel-results.md`.

## Upgrading Atlas

Change `atlas.version`, `atlas.builder` and `atlas.runtime`, and replace `release-manifest.json` with the new release's. Read that release's note (contract changes, migrations), then push. The workflow migrates before the new image takes traffic. The candidate check refuses an image that answers another release.
