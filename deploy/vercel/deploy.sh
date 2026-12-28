#!/bin/sh
# Step 5 of contract C5 for the target `vercel`: Vercel's Container Runtime (beta) with a
# PostgreSQL database outside Vercel (Neon). Run through the kit's entry:
#
#   ./deploy/deploy.sh vercel [<image>@sha256:<digest>]
#
# The image must already be pushed (./push.sh) to a registry Vercel can pull from; the digest
# defaults to .atlas-release/digest. It never builds the edition image: Vercel builds only a
# one-line Dockerfile, `FROM <image>@sha256:<digest>`, so the deployed bytes are the ones
# build.sh checked and smoke.sh showed ready.
#
#   1. The database jobs of the Atlas release, in its operations image (ATLAS_OPS_IMAGE):
#      roles (atlas_migrator, atlas_runtime, atlas_backup), the migration, the grants.
#   2. The candidate: a production deployment WITHOUT the domain (vercel deploy --prod
#      --skip-domain). /api/version must name exactly the release of release-manifest.json,
#      and /health/ready must answer 200. Otherwise the domain stays on the previous one.
#   3. The switch: vercel promote. Then the public origin is checked the same way.
#
# Input (environment, or the env file deploy/vercel/.env / ATLAS_ENV_FILE; values in the
# environment win; the file is read as KEY=value lines, never run):
#   VERCEL_TOKEN                 a Vercel token for the team (secret)
#   ATLAS_OPS_IMAGE              the release's atlas-ops image by digest
#   ATLAS_DB_ADMIN_URL           postgresql://<owner>:<password>@<host>/<database>, no query (secret)
#   ATLAS_DB_MIGRATOR_PASSWORD, ATLAS_DB_RUNTIME_PASSWORD, ATLAS_DB_BACKUP_PASSWORD (secrets)
# Names and IDs come from settings.json. No value is printed.
# Exit 0 rolled out; 1 a failed step (before the switch: production unchanged); 2 wrong usage.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)
usage() {
  echo "deploy/vercel: $1" >&2
  exit 2
}
fail() {
  echo "deploy/vercel: $1" >&2
  exit 1
}

# --- Input ----------------------------------------------------------------------------------
[ $# -le 1 ] || usage 'one argument at most, <image>@sha256:<digest>'
if [ $# -eq 1 ]; then
  image=$1
elif [ -s "$root/.atlas-release/digest" ]; then
  image=$(cat "$root/.atlas-release/digest")
else
  usage 'no image: pass <image>@sha256:<digest>, or run ./push.sh first'
fi
case $image in
  *@sha256:*) ;;
  *) usage "\"$image\" is not <image>@sha256:<digest> (a tag is refused)" ;;
esac
sha=${image##*@sha256:}
case $sha in
  *[!0-9a-f]* | "") usage "\"$image\" has a malformed digest" ;;
esac
[ ${#sha} -eq 64 ] || usage "\"$image\" has a malformed digest"

env_file=${ATLAS_ENV_FILE:-$here/.env}
if [ -f "$env_file" ]; then
  [ ! -L "$env_file" ] || usage "$env_file is a symbolic link"
  while IFS= read -r line || [ -n "$line" ]; do
    case $line in
      "" | \#*) continue ;;
      *=*) ;;
      *) continue ;;
    esac
    key=${line%%=*}
    case $key in *[!A-Z0-9_]*) continue ;; esac
    eval "present=\${$key+x}"
    [ -n "$present" ] || export "$key=${line#*=}"
  done <"$env_file"
fi
for key in VERCEL_TOKEN ATLAS_OPS_IMAGE ATLAS_DB_ADMIN_URL ATLAS_DB_MIGRATOR_PASSWORD \
  ATLAS_DB_RUNTIME_PASSWORD ATLAS_DB_BACKUP_PASSWORD; do
  eval "value=\${$key:-}"
  [ -n "$value" ] || usage "$key is not set (environment or $env_file)"
done
export ATLAS_DB_ADMIN_URL ATLAS_DB_MIGRATOR_PASSWORD ATLAS_DB_RUNTIME_PASSWORD ATLAS_DB_BACKUP_PASSWORD

setting() { sed -n "s/^[[:space:]]*\"$1\":[[:space:]]*\"\([^\"]*\)\".*/\1/p" "$here/settings.json"; }
team=$(setting team)
org_id=$(setting orgId)
project_id=$(setting projectId)
origin=$(setting origin)
case $org_id$project_id in *REPLACE_ME*) usage 'fill in orgId and projectId in deploy/vercel/settings.json' ;; esac
manifest() { sed -n "s/^[[:space:]]*\"$1\":[[:space:]]*\"\([^\"]*\)\".*/\1/p" "$root/release-manifest.json" | head -n 1; }
release_version=$(manifest version)
release_build=$(manifest build)
release_commit=$(manifest commit)

# The admin URL's host; the migrator uses the same server, database ATLAS_DB_NAME (atlas).
hostport=$(printf '%s' "$ATLAS_DB_ADMIN_URL" | sed -n 's#^postgres\(ql\)\{0,1\}://[^@]*@\([^/?]*\)/.*$#\2#p')
[ -n "$hostport" ] || usage 'ATLAS_DB_ADMIN_URL is not postgresql://user:password@host/database'
ATLAS_MIGRATION_DATABASE_URL="postgresql://atlas_migrator:$ATLAS_DB_MIGRATOR_PASSWORD@$hostport/${ATLAS_DB_NAME:-atlas}"
export ATLAS_MIGRATION_DATABASE_URL

echo "deploy/vercel: image $image" >&2
echo "deploy/vercel: release $release_version ($release_build), operations image $ATLAS_OPS_IMAGE" >&2

# --- 0. Can Vercel pull the image? ---------------------------------------------------------
# Vercel's build pulls the image anonymously (FROM <image>@sha256:...). A private package would
# fail there, after the migration has run; so ask the registry first, as an anonymous client.
# Done for ghcr.io; other registries are not checked here.
anonymous_pull() {
  repo=${image%@sha256:*}
  repo=${repo#ghcr.io/}
  token=$(curl -fsS --max-time 30 "https://ghcr.io/token?scope=repository:$repo:pull" |
    sed -n 's/.*"token":"\([^"]*\)".*/\1/p') || return 1
  [ -n "$token" ] || return 1
  curl -fsS --max-time 30 -o /dev/null -H "Authorization: Bearer $token" \
    -H 'Accept: application/vnd.oci.image.index.v1+json, application/vnd.oci.image.manifest.v1+json, application/vnd.docker.distribution.manifest.v2+json, application/vnd.docker.distribution.manifest.list.v2+json' \
    "https://ghcr.io/v2/$repo/manifests/sha256:$sha"
}
case $image in
  ghcr.io/*)
    anonymous_pull || fail "$image cannot be pulled anonymously, so Vercel cannot build FROM it. Make the package public (GitHub: Packages > ${image%@*} > Package settings > Change visibility > Public), then run this again. Nothing was changed."
    echo "deploy/vercel: $image pulls anonymously" >&2
    ;;
esac

# --- 1. Database jobs ----------------------------------------------------------------------
# Secrets reach the containers by name (-e NAME), never on the command line.
ops() {
  docker run --rm --read-only --cap-drop ALL --security-opt no-new-privileges:true "$@"
}
# Neon accepts only plaintext passwords in SQL ("Neon only supports being given plaintext
# passwords"), but db-roles-managed.mjs sends a SCRAM verifier when it creates a role or resets
# its password. So the three login roles get their passwords here first, in plaintext over
# verified TLS (Neon stores them hashed): created if missing, else set again. The roles phase
# then logs in with each password, finds it right, and sets none itself. It still checks and
# corrects every attribute, the migrator membership and the database.
ops -e ATLAS_DB_ADMIN_URL -e ATLAS_DB_MIGRATOR_PASSWORD -e ATLAS_DB_RUNTIME_PASSWORD \
  -e ATLAS_DB_BACKUP_PASSWORD "$ATLAS_OPS_IMAGE" node --input-type=module -e '
    import pg from "pg";
    const client = new pg.Client({ connectionString: process.env.ATLAS_DB_ADMIN_URL, ssl: { rejectUnauthorized: true } });
    const roles = { atlas_migrator: "ATLAS_DB_MIGRATOR_PASSWORD", atlas_runtime: "ATLAS_DB_RUNTIME_PASSWORD", atlas_backup: "ATLAS_DB_BACKUP_PASSWORD" };
    const done = {};
    try {
      await client.connect();
      for (const [role, key] of Object.entries(roles)) {
        const password = client.escapeLiteral(process.env[key]);
        const exists = (await client.query("SELECT 1 FROM pg_roles WHERE rolname = $1", [role])).rowCount > 0;
        await client.query(exists
          ? `ALTER ROLE ${role} WITH PASSWORD ${password}`
          : `CREATE ROLE ${role} LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD ${password}`);
        done[role] = exists ? "password-set" : "created";
      }
      console.log(JSON.stringify({ neonRoles: "ok", ...done }));
    } catch (error) {
      console.log(JSON.stringify({ neonRoles: "failed", sqlstate: error?.code ?? null, message: String(error?.message ?? "").slice(0, 200) }));
      process.exitCode = 1;
    } finally {
      await client.end().catch(() => {});
    }' || fail 'setting the login roles'"'"' passwords failed; production unchanged'
ops -e ATLAS_DB_ADMIN_URL -e ATLAS_DB_MIGRATOR_PASSWORD -e ATLAS_DB_RUNTIME_PASSWORD \
  -e ATLAS_DB_BACKUP_PASSWORD "$ATLAS_OPS_IMAGE" node scripts/db-roles-managed.mjs --phase=roles ||
  fail 'database roles failed; production unchanged'
ops -e ATLAS_MIGRATION_DATABASE_URL "$ATLAS_OPS_IMAGE" node scripts/migrate-managed.mjs ||
  fail 'migration failed; production unchanged'
ops -e ATLAS_DB_ADMIN_URL "$ATLAS_OPS_IMAGE" node scripts/db-roles-managed.mjs --phase=grants ||
  fail 'grants failed; production unchanged (the migration has run)'

# --- 2. The candidate ----------------------------------------------------------------------
work=$(mktemp -d)
# A folder without .vercel/project.json, for the promotion (see step 3).
unlinked=$(mktemp -d)
trap 'rm -rf "$work" "$unlinked"' EXIT
mkdir "$work/.vercel"
printf '{"orgId":"%s","projectId":"%s"}\n' "$org_id" "$project_id" >"$work/.vercel/project.json"
printf '# Generated by deploy/vercel/deploy.sh: the edition image, by digest.\nFROM %s\n' "$image" >"$work/Dockerfile"
# Without this, a project whose framework is unset ("Other") builds nothing from the Dockerfile:
# the deployment is empty and answers 404 (release run 2, 2026-12-17). `container` selects
# Vercel's Container Runtime for this deployment, without changing the project's settings.
#
# The public website (website/, deployed by deploy/vercel/website.sh to its own static project)
# shares this address under websitePath: these routes pass that path, /robots.txt and /llms.txt through
# to the website's production address before the container sees the request. Only the legacy
# `routes` key works here: a container deployment ignores `rewrites` and `redirects` (both
# tried on a preview, 2026-12-20). Without websiteUpstream in settings.json, no route is added.
website_upstream=$(setting websiteUpstream)
website_path=$(setting websitePath)
if [ -n "$website_upstream" ]; then
  case $website_upstream in https://*) ;; *) usage 'websiteUpstream in settings.json is not https://…' ;; esac
  case $website_path in /*[!/]) ;; *) usage 'websitePath in settings.json must start with / and not end with /' ;; esac
  printf '{"framework":"container","routes":[%s,%s,%s,%s]}\n' \
    "{\"src\":\"^$website_path\$\",\"status\":308,\"headers\":{\"Location\":\"$website_path/\"}}" \
    "{\"src\":\"^$website_path/(.*)\$\",\"dest\":\"$website_upstream$website_path/\$1\"}" \
    "{\"src\":\"^/robots\\\\.txt\$\",\"dest\":\"$website_upstream$website_path/robots.txt\"}" \
    "{\"src\":\"^/llms\\\\.txt\$\",\"dest\":\"$website_upstream$website_path/llms.txt\"}" \
    >"$work/vercel.json"
  node -e 'JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"))' "$work/vercel.json" ||
    fail 'the generated vercel.json is not JSON; production unchanged'
else
  printf '{"framework":"container"}\n' >"$work/vercel.json"
fi
# Global options first: in `vercel curl ... -- <curl options>` everything after `--` goes to
# curl, so a --token placed last never reached the CLI (release run 2, attempt 2).
vc() { vercel --token "$VERCEL_TOKEN" --scope "$team" "$@"; }
url=$(cd "$work" && vc deploy --prod --skip-domain --yes) || fail 'vercel deploy failed; production unchanged'
url=$(printf '%s\n' "$url" | grep -E '^https://' | tail -n 1)
[ -n "$url" ] || fail 'vercel deploy named no deployment URL; production unchanged'
echo "deploy/vercel: candidate $url" >&2

check_version() {
  # $1: the /api/version answer. It must name exactly the release of release-manifest.json.
  printf '%s' "$1" | node --input-type=module -e '
    let s = ""; for await (const c of process.stdin) s += c;
    const r = JSON.parse(s).release ?? {};
    const [v, b, c] = process.argv.slice(1);
    if (r.version !== v || r.build !== b || r.commit !== c) {
      console.error(`release ${JSON.stringify(r)} is not ${v} ${b} ${c}`); process.exit(1);
    }' "$release_version" "$release_build" "$release_commit"
}
# Through the deployment's own URL (deployment protection bypassed by `vercel curl`). The first
# request starts a cold container, so readiness is asked a few times.
ready=
for attempt in 1 2 3 4 5 6 7 8 9 10; do
  # stderr is kept: it says why a try failed (a 503 while the database wakes, or a CLI error).
  if (cd "$work" && vc curl /health/ready --deployment "$url" -- -fsS --max-time 60 -o /dev/null); then
    ready=yes
    break
  fi
  sleep 10
done
[ -n "$ready" ] || fail "candidate $url never answered /health/ready 200; production unchanged"
version=$(cd "$work" && vc curl /api/version --deployment "$url" -- -fsS --max-time 60) ||
  fail 'candidate /api/version failed; production unchanged'
check_version "$version" || fail 'candidate runs another release; production unchanged'
if [ -n "$website_upstream" ]; then
  # The website must answer through the candidate: deploy it first (deploy/vercel/website.sh).
  (cd "$work" && vc curl "$website_path/" --deployment "$url" -- -fsS --max-time 60 -o /dev/null) ||
    fail "candidate does not serve the public website at $website_path/ (is $website_upstream deployed?); production unchanged"
fi

# --- 3. The switch -------------------------------------------------------------------------
# Through Vercel's REST API, not `vercel promote`: the CLI (69.0.0) refused the CI token's
# promotion by URL and by ID alike with "Deployment doesn't belong to current team"
# (release runs 3 and 4, 2026-12-17), while the same deployment was in the right team.
deployment_id=$( (cd "$unlinked" && vc inspect "$url") 2>&1 |
  sed -n 's/^[[:space:]]*id[[:space:]][[:space:]]*\(dpl_[A-Za-z0-9]*\).*$/\1/p' | head -n 1)
[ -n "$deployment_id" ] || fail "could not read the deployment ID of $url; production unchanged"

# The token goes in a header file (mode 600, removed on exit), never on a command line or in
# the log. Every response body printed below is Vercel's, which holds no secret.
umask 077
auth="$unlinked/auth-header"
printf 'Authorization: Bearer %s\n' "$VERCEL_TOKEN" >"$auth"
api() {
  # $1 method, $2 path with query; the body goes to $unlinked/response, the status is printed.
  curl -sS --max-time 60 -X "$1" -H @"$auth" -o "$unlinked/response" -w '%{http_code}' \
    "https://api.vercel.com$2"
}
response() { head -c 600 "$unlinked/response" 2>/dev/null; echo; }
field() { sed -n "s/.*\"$1\":\"\([^\"]*\)\".*/\1/p" "$unlinked/response" | head -n 1; }

# Diagnostic only: which team the token reaches. A team-scoped token may deploy and promote
# but not read the team record (403 team_unauthorized, release run 5), so this never stops.
status=$(api GET "/v2/teams/$org_id") || status=000
case $status in
  2??) echo "deploy/vercel: VERCEL_TOKEN reaches team $(field slug) ($(field id))" >&2 ;;
  *)
    echo "deploy/vercel: warning: team lookup HTTP $status (team-scoped token?)" >&2
    response >&2
    ;;
esac

echo "deploy/vercel: promoting $deployment_id" >&2
status=$(api POST "/v10/projects/$project_id/promote/$deployment_id?teamId=$org_id") || status=000
case $status in
  2??) ;;
  *)
    response >&2
    fail "promoting $deployment_id failed (HTTP $status); production unchanged"
    ;;
esac

# The promotion completes asynchronously: wait until the domain points at the deployment.
domain=${origin#https://}
domain=${domain%%/*}
switched=
for attempt in $(seq 1 30); do
  status=$(api GET "/v4/aliases/$domain?teamId=$org_id") || status=000
  if [ "$status" = 200 ] && grep -q "\"deploymentId\":\"$deployment_id\"" "$unlinked/response"; then
    switched=yes
    break
  fi
  sleep 5
done
[ -n "$switched" ] ||
  fail "promoted $deployment_id, but $domain did not point at it within 150 s (last HTTP $status); check the project's deployments"
echo "deploy/vercel: $domain points at $deployment_id" >&2
rm -f "$auth"
curl -fsS --max-time 60 -o /dev/null "$origin/health/ready" ||
  fail "promoted, but $origin/health/ready failed; roll back with: vercel rollback --scope $team"
version=$(curl -fsS --max-time 60 "$origin/api/version") ||
  fail "promoted, but $origin/api/version failed; roll back with: vercel rollback --scope $team"
check_version "$version" ||
  fail "promoted, but $origin answers another release; roll back with: vercel rollback --scope $team"
echo "deploy/vercel: $origin serves $url" >&2
echo "$image"
