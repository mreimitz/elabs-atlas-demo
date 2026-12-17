#!/bin/sh
# Writes a throwaway env file for ./smoke.sh (deploy/compose with fresh random secrets), so the
# smoke test runs on a machine without a real deployment, for example a GitHub-hosted runner.
#   scripts/smoke-env.sh <file>        then: ATLAS_ENV_FILE=<file> ./smoke.sh
# The operations and render images are the release manifest's digests. Nothing here is reused.
set -eu
out=${1:?usage: scripts/smoke-env.sh <file>}
cd "$(dirname "$0")/.."
digest() { sed -n "s/^[[:space:]]*\"$1\":[[:space:]]*\"\(sha256:[0-9a-f]\{64\}\)\".*/\1/p" release-manifest.json; }
hex() { openssl rand -hex 32; }
b64u() { openssl rand -base64 "$1" | tr '+/' '-_' | tr -d '=\n'; }
umask 077
cat >"$out" <<ENV
EDITION_IMAGE=unused-smoke-sets-it
ATLAS_OPS_IMAGE=ghcr.io/mreimitz/atlas-ops@$(digest atlas-ops)
ATLAS_RENDER_IMAGE=ghcr.io/mreimitz/atlas-render@$(digest atlas-render)
ATLAS_PUBLIC_ORIGIN=https://atlas.invalid
EDITION_PORT=18080
COMPOSE_PROJECT_NAME=atlas-ci
ATLAS_DB_ADMIN_PASSWORD=$(hex)
ATLAS_DB_MIGRATOR_PASSWORD=$(hex)
ATLAS_DB_RUNTIME_PASSWORD=$(hex)
ATLAS_DB_BACKUP_PASSWORD=$(hex)
ATLAS_CURSOR_KEYS=k1:$(b64u 32)
ATLAS_API_KEY_PEPPER=$(b64u 32)
ATLAS_RENDER_SERVICE_TOKEN=$(hex)
ATLAS_AUTH_SECRET=$(b64u 48)
ATLAS_SESSION_ABSOLUTE_MS=28800000
ATLAS_SESSION_IDLE_MS=3600000
ATLAS_IDENTITY_EVIDENCE_MAX_AGE_MS=300000
ATLAS_LOGIN_ATTEMPT_TTL_MS=600000
ATLAS_MCP_ENABLED=true
ENV
echo "$out"
