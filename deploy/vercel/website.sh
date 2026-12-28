#!/bin/sh
# The public websites on Vercel, at <origin><websitePath>/ (atlas.elabs-ai.com/welcome/)
# and <origin><websitePath>/v2/ (atlas.elabs-ai.com/welcome/v2/).
#
#   ./deploy/vercel/website.sh [--skip-build]
#
# website/ is the live site at /welcome/. website-v2/ is the redesign at /welcome/v2/.
# Both are static Vite builds in the same Vercel project (websiteProject in settings.json),
# not part of the edition image. The workspace deployment (deploy.sh) passes websitePath through
# to this project's production address (websiteUpstream), so both sites answer under the
# workspace's own domain. This script:
#
#   1. builds website/ for /welcome/ and website-v2/ for /welcome/v2/, each with
#      ATLAS_PUBLIC_SITE_URL=<origin> (canonical URLs, sitemap), unless --skip-build is given
#      and both dist trees already exist;
#   2. stages website/dist under <websitePath>/ and website-v2/dist under <websitePath>/v2/,
#      with website/vercel.json (caching headers, the /welcome/v2 trailing-slash redirect, no
#      build on Vercel's side) and deploys it to production of the website project;
#   3. checks that the website's production address and the public origin both serve both sites.
#
# Input: VERCEL_TOKEN (environment, a Vercel token for the team; secret). Without it, the Vercel
# CLI's own login on this machine is used. Names and IDs come from settings.json.
# Exit 0 deployed and answering; 1 a failed step; 2 wrong usage.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)
usage() {
  echo "deploy/vercel/website: $1" >&2
  exit 2
}
fail() {
  echo "deploy/vercel/website: $1" >&2
  exit 1
}

build=yes
for arg in "$@"; do
  case $arg in
    --skip-build) build= ;;
    *) usage "unknown argument \"$arg\" (only --skip-build)" ;;
  esac
done

setting() { sed -n "s/^[[:space:]]*\"$1\":[[:space:]]*\"\([^\"]*\)\".*/\1/p" "$here/settings.json"; }
team=$(setting team)
org_id=$(setting orgId)
origin=$(setting origin)
project_id=$(setting websiteProjectId)
path=$(setting websitePath)
upstream=$(setting websiteUpstream)
[ -n "$project_id" ] && [ -n "$upstream" ] || usage 'set websiteProjectId and websiteUpstream in deploy/vercel/settings.json'
case $path in /*[!/]) ;; *) usage 'websitePath in settings.json must start with / and not end with /' ;; esac

live="$root/website"
preview="$root/website-v2"
preview_path="$path/v2"

build_site() {
  dir=$1
  (cd "$dir" && pnpm install --frozen-lockfile && ATLAS_PUBLIC_SITE_URL=$origin pnpm build) ||
    fail "the website build in $dir failed; nothing deployed"
}

if [ -n "$build" ]; then
  build_site "$live"
  build_site "$preview"
fi
[ -f "$live/dist/index.html" ] || usage 'website/dist/index.html is missing: build first, or drop --skip-build'
[ -f "$preview/dist/index.html" ] || usage 'website-v2/dist/index.html is missing: build first, or drop --skip-build'
# Each build must have been made for its path, or every asset link points elsewhere.
grep -q "\"$path/assets/" "$live/dist/index.html" ||
  fail "website/dist was not built for $path/ (vite.config.ts siteBase); nothing deployed"
grep -q "\"$preview_path/assets/" "$preview/dist/index.html" ||
  fail "website-v2/dist was not built for $preview_path/ (vite.config.ts siteBase); nothing deployed"

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/.vercel" "$work$path" "$work$preview_path"
printf '{"orgId":"%s","projectId":"%s"}\n' "$org_id" "$project_id" >"$work/.vercel/project.json"
cp -R "$live/dist/." "$work$path/"
cp -R "$preview/dist/." "$work$preview_path/"
cp "$live/vercel.json" "$work/vercel.json"

if [ -n "${VERCEL_TOKEN:-}" ]; then
  vc() { vercel --token "$VERCEL_TOKEN" --scope "$team" "$@"; }
else
  vc() { vercel --scope "$team" "$@"; }
fi
url=$(cd "$work" && vc deploy --prod --yes) || fail 'vercel deploy failed; the previous website stays in production'
url=$(printf '%s\n' "$url" | grep -oE 'https://[^" ]+\.vercel\.app' | head -n 1) || true
echo "deploy/vercel/website: deployed ${url:-(no URL printed)}" >&2

# Production aliases move asynchronously: ask a few times. Both must serve the prerendered page.
check() {
  for attempt in 1 2 3 4 5 6 7 8 9 10 11 12; do
    if curl -fs --max-time 30 "$1" | grep -q 'data-prerendered="true"'; then return 0; fi
    sleep 5
  done
  return 1
}
check "$upstream$path/" ||
  fail "$upstream$path/ does not serve the website; roll back with: vercel rollback --scope $team (in the website project)"
echo "deploy/vercel/website: $upstream$path/ serves the website" >&2
check "$upstream$preview_path/" ||
  fail "$upstream$preview_path/ does not serve the redesign; roll back with: vercel rollback --scope $team (in the website project)"
echo "deploy/vercel/website: $upstream$preview_path/ serves the redesign" >&2
if check "$origin$path/"; then
  echo "deploy/vercel/website: $origin$path/ serves the website" >&2
else
  # Not fatal: the workspace's routes arrive with its next release (deploy.sh).
  echo "deploy/vercel/website: warning: $origin$path/ does not serve the website yet; release the workspace (deploy.sh) to add its routes" >&2
fi
if check "$origin$preview_path/"; then
  echo "deploy/vercel/website: $origin$preview_path/ serves the redesign" >&2
else
  echo "deploy/vercel/website: warning: $origin$preview_path/ does not serve the redesign yet; release the workspace (deploy.sh) to add its routes" >&2
fi
