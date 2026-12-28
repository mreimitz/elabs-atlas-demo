# Atlas public website

The public site explains Atlas to visitors who have never used it. The open editorial hero establishes independent asset ownership. The 32-second illustrated workflow film immediately follows the hero, showing creation, publication, sharing, reuse, updates and independent ownership. The interactive checkout workshop then lets visitors create and publish a routing diagram and recovery chart, embed both in a document and story, add a backup route to the diagram and inspect the change across its two live placements. Saved views retain revision 1. The expanded asset gallery follows the tour, and the secondary First Light mission then demonstrates a thermal-chart qualification workflow with controlled publishing, reference updates and sharing. The separate `/examples/` guide combines the expanded asset explorer with 25 released-guide and First Light authoring recipes, grouped by project with workflow/type filters, search, preview views, copyable prompts, authentic output inspection or labeled demo previews, recipe navigation and shareable links. `/get-started/` documents local, managed team and invitation-only demo routes, a release-compatible MCP client connection and a small first-asset task. Example-specific setup links preserve their return target. The site is a static React/Vite application using the published Elabs components and this edition’s neutral theme.

## Run locally

Use Node.js 22 and pnpm 11.8.0.

```sh
cd website
pnpm install --frozen-lockfile
pnpm dev
```

Vite prints the local address; the site is under `/welcome/` there too. To verify the production output:

```sh
pnpm build
pnpm preview
```

The build produces `website/dist/`, built for the path `/welcome/` (see below). It type-checks, validates the 25-recipe catalogue and preview files, builds and prerenders meaningful HTML for `/`, `/examples/`, and `/get-started/`. The interactive client hydrates default routes and renders query-driven state for direct recipe, asset or mission-tour links. The static content remains readable without JavaScript. Interactive controls require JavaScript. The website requires no secrets, database, visitor account or Atlas API connection.

For a production build, set `ATLAS_PUBLIC_SITE_URL` to the actual public HTTPS origin, for example `https://your-public-domain.example`. The prerender build emits route canonical URLs, absolute Open Graph images and a sitemap when this origin is supplied. It emits robots.txt in both cases. Use an origin without path or query. Set the variable on the website build project and rebuild when the public domain changes.

## Browser tests

```sh
pnpm build
pnpm exec playwright install chromium
pnpm test
```

With a locally installed Chrome browser, `ATLAS_TEST_BROWSER=chrome pnpm test` uses Chrome instead. Browser validation covers the connected checkout workflow, both live and saved reference modes, propagation of the diagram revision, story detours and return focus, the expanded native diagram and chart examples, interactive document and story previews, named table views and sample CSV downloads, First Light publication and connected asset states, examples discovery and prompt actions, mobile navigation, URL-driven examples, guided setup and prerendered HTML. Individual newly authored native diagrams were validated through the actual local viewer and inspected in a browser separately from the public app.

## Vercel deployment: atlas.elabs-ai.com/welcome/

The site is served at **<https://atlas.elabs-ai.com/welcome/>**, on the same address as the Atlas workspace, which keeps the front page and every other path. Vite builds it for the base path `/welcome/` (`siteBase` in `vite.config.ts`); every link and asset goes through `BASE` (`src/base.ts`), and a browser test fails if any page loads a file outside `/welcome/`.

Two Vercel projects share the address:

- **`atlas-public-website`** holds this static site and the redesign in `website-v2/`. `deploy/vercel/website.sh` builds both, places `website/dist` under `welcome/` and `website-v2/dist` under `welcome/v2/`, together with `website/vercel.json` (caching headers, the `/welcome/v2` trailing-slash redirect; Vercel builds nothing) and deploys it to production. The production addresses are `https://atlas-public-website.vercel.app/welcome/` and `https://atlas-public-website.vercel.app/welcome/v2/`.
- **`elabs-atlas-demo`**, the workspace container, carries routes that pass `/welcome/…` and `/robots.txt` through to that address and redirect `/welcome` to `/welcome/`. `deploy/vercel/deploy.sh` writes them into the candidate's `vercel.json` from `websitePath` and `websiteUpstream` in `deploy/vercel/settings.json`, and refuses to promote a candidate that does not serve `/welcome/`. Vercel ignores `rewrites` on container deployments; only the legacy `routes` key works there.

The redesign stays at `/welcome/v2/` until it is promoted. Promotion is: set `siteBase` in `website-v2/vite.config.ts` back to `/welcome/`, replace `website/` with that tree, drop `website-v2/`, and return `website.sh` to a single `/welcome/` build.

Releases follow the workspace's pattern. A push to `main` that touches `website/`, `website-v2/` (or the pack theme) runs `.github/workflows/website-release.yml`: build both sites with `ATLAS_PUBLIC_SITE_URL=https://atlas.elabs-ai.com`, browser tests, then `website.sh`. It uses the same `VERCEL_TOKEN` from the GitHub environment `production`. A website-only change never redeploys the workspace. By hand, with the Vercel CLI logged in to the `elabs-ai` team:

```sh
./deploy/vercel/website.sh
```

The routes themselves change only with a workspace release (`release.yml`). Deploy the website before the first workspace release that carries the routes. `ATLAS_PUBLIC_SITE_URL` stays an origin without a path; the base path is added by the build.

The existing workspace front page continues to require an invitation; the site links to it.

## Content and evidence

The genuine Atlas images come from the public release-candidate source repository, including the README and How to Build guide. The First Light satellite cover in `public/assets/mission/first-light.webp` is generated concept art for the fictional mission. The report, story and whiteboard are authored live website previews; the stored preview screenshots are labeled as public simulation views in their metadata. Genuine artifact and derivative metadata retains origin information. Cards and example previews use 360px and 720px WebP derivatives where available. Regenerate checked-in thumbnails with `python3 scripts/generate-thumbnails.py` from `website/` using Pillow. Normal builds use existing derivatives. The desktop opening uses the sign-in-inspired `HeroLandscape.tsx` with transparent-edged artwork, a radial-masked grid and local lime glow under the selected chart, layered angled source and reference planes, and an eight-second sequence of moving route traces, chart-row emphasis, payload motion and reference highlights. `LivingAssetDiagram.tsx` supplies a compact phone drawing, the accessible illustration label, quiet caption and pause control. The illustration and headline stack at 1180px and below, with alternate compact geometry at 620px and below. Reduced motion preserves the complete static artwork. `DraftingSheet.tsx` provides reusable drafting furniture. The closing illustration is the original SVG exported from the public canonical `https://atlas.elabs-ai.com/sign-in` page at `public/assets/brand/atlas-blueprint.svg`, with a mobile detail at `atlas-blueprint-detail.svg`. The asset library combines original Atlas media and the expanded exhibits rendered in `DiagramGallery.tsx`, `ChartGallery.tsx` and `ArtifactGallery.tsx`. The expanded eight-type asset index previews nine diagram examples (15 native viewer captures and ten editable YAML sources), 47 chart examples across eight analytical questions, three document layouts, three interactive stories and three standalone-table concepts with named views, search, sorting and sample CSV downloads. Chart evidence distinguishes 38 native rc.5 ChartSheet renders, one component-only map preview, and eight native current-development renders (flow, network, driver tree, hierarchy, scale, table with small charts, donut and standard key-figure tiles). The latter eight are labeled separately from the deployed release. Native diagram captures are in `public/assets/gallery/diagrams/`, with the exact `.yaml` files; they were generated from fictional source through the checked-out Atlas offline viewer and edition content theme. The checkout source pair shares stable positions, crop and scale. Native chart artwork is in `public/assets/gallery/charts/`. Designed document and interactive story layouts are authored website previews. Original app reader and presenter evidence remains accessible. All sample table CSVs are fictional and are available locally from the gallery.

The content catalogue is in `src/content.ts`, and example prompts are in `src/examples-data.json`. The prompts include scenario facts, expected output and permission or input fallbacks where relevant; website review verifies public content and interactions, with generated outputs depending on the connected assistant and release. The guided setup links to the release-pinned Compose file and MCP contract, plus the published deployment guide and explicitly distinguishes the single-owner local environment, authenticated team deployment and invitation-only demo. The guide does not accept keys and contains only placeholder connection examples. Actual local installation and authenticated creation require separate validation. Example discovery uses query parameters `workflow`, `type`, `q` and `example` on `/examples/`; a direct link such as `/welcome/examples/?example=rail` opens that example. Recipe dialogs link to `/welcome/get-started/?example=<id>`, starting at the setup choices and retaining a link back to the selected recipe. The expanded asset index accepts `asset`, for example `/welcome/?asset=tables#assets` or `/welcome/examples/?asset=tables#assets`.

The illustrated workflow film (`src/WorkflowFilm.tsx`, `src/WorkflowFilmArt.tsx`, and `src/workflow-film.css`, anchor `#how-it-works`) plays a silent 32-second lifecycle of the fictional checkout project. It uses the same native diagram and chart captures as the interactive workshop. The five chapter starts are Create (0s), Publish and share (6s), Reuse and present (12s), Update (20s) and Own (27s). All artwork progression derives from playback position. Playback suspends when the stage is offscreen or the tab is hidden. Reduced motion begins in a static state. Visitors can play, pause, replay, seek, jump to chapters or read the transcript. The hero and How it works navigation link lead here, and the Public tour navigation link leads directly to the interactive workshop. The film uses bundled assets and changes no workspace state.

The connected checkout workshop (`src/LiveWorkflow.tsx`, anchor `#live-workflow`) is a self-contained interactive illustration of the released Atlas workflow. The editable diagram and recovery chart remain independent fictional sources, and the same diagram is placed as a report figure and in the story. The visitor can create, publish and reuse both assets or jump to the connected update. Adding and publishing the backup route switches the source diagram to its native capture of revision 2 and both live placements resolve to that revision. Switching to saved views keeps the same source at v2 and shows v1 in the report and story. Publication of affected saved assets still requires an authorized pin refresh and republish; the simulation changes no actual server state. The diagram/evidence story detours return to their parent scene, and completion offers download links for the source YAML and a copyable project prompt. The existing First Light tour retains its `#shared-asset` anchor.

The First Light tour (`src/MissionTour.tsx`) is a local simulation of Build → Publish → Reuse → Share → Update. `src/MissionChart.tsx` supplies the exact fictional 30-run dataset from the released `orbit-chart` recipe. Revision 1 records 24 tests; the final +25 °C test is pending. Revision 2 adds its six measured values, matching the released chart. The report, story and whiteboard use the same chart model (`MissionOutputs.tsx`, `MissionStory.tsx`). Two seconds qualifies at every tested temperature. Publishing a source revision updates the approved whiteboard placement and signals the available update in the report and story, whose published pins remain on the earlier revision until the related drafts refresh and publish. The story detours examine why a longer exposure falls short and the imaging payload. Share copies a public-demo link (`/?tour=briefing#shared-asset` or `/?tour=qualified#shared-asset`); the predetermined local preview opens without sign-in. The original chart artifact and recipe are accessible separately, alongside 25 authoring recipes across all workflows. The rail chart recipe retains its checkpoint preview and sample CSV (`public/assets/data/rail-readiness.csv`). No public demo modifies hosted assets, permissions or publication state.

The current direction is recorded in the repository's `PRODUCT.md`, `DESIGN.md` and `.impeccable/surfaces/` briefs. The former exact-comp build artifacts are archived under the ignored `.impeccable/review/superseded-living-assets-build/` folder because subsequent user feedback changed the composition. Current design review uses the latest rendered implementation, with critique evidence retained in the ignored review directory. The user’s design-first default is retained for future direction rounds. No exact-comp gate against the former composition is claimed.
