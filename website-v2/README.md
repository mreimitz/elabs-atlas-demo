# Atlas public website redesign

The public site explains Atlas to visitors who have never used it. The homepage is a Swiss Drawing Office in six bands: the hero (“Made in chat. Lives in Atlas.”) with a full-bleed drafting desk of five live sheets; a night graveyard band; a change-it-once wiring diagram (`#how-it-works`) with a rev 6 / rev 7 slide switch; a two-door guest band for MCP clients; a four-sheet ledge with a theme key; and an open-files spec plate above an open FAQ list. The separate `/examples/` guide holds everything deeper: the asset explorer, the interactive First Light tour, the 32-second workflow film, the checkout workshop and 25 released-guide and First Light authoring recipes, grouped by project with workflow/type filters, search, preview views, copyable prompts, authentic output inspection or labeled demo previews, recipe navigation and shareable links. `/get-started/` documents local, managed team and invitation-only demo routes, a release-compatible MCP client connection and a small first-asset task. Example-specific setup links preserve their return target. The site is a static React/Vite application using the published Elabs components and this edition’s neutral theme.

## Run locally

Use Node.js 22 and pnpm 11.8.0.

```sh
cd website-v2
pnpm install --frozen-lockfile
pnpm dev
```

Vite prints the local address; the site is under `/welcome/v2/` there too. The live site remains in `website/` at `/welcome/`. To verify the production output:

```sh
pnpm build
pnpm preview
```

The build produces `website-v2/dist/`, built for the path `/welcome/v2/` (see below). It type-checks, validates the 25-recipe catalogue and preview files, builds and prerenders meaningful HTML for `/`, `/examples/`, and `/get-started/`. The interactive client hydrates default routes and renders query-driven state for direct recipe, asset or mission-tour links. The static content remains readable without JavaScript. Interactive controls require JavaScript. The website requires no secrets, database, visitor account or Atlas API connection.

For a production build, set `ATLAS_PUBLIC_SITE_URL` to the actual public HTTPS origin, for example `https://your-public-domain.example`. The prerender build emits route canonical URLs, absolute Open Graph images and a sitemap when this origin is supplied. It emits robots.txt in both cases. Each sitemap entry carries the UTC build date as `<lastmod>`. Use an origin without path or query. Set the variable on the website build project and rebuild when the public domain changes.

## Browser tests

```sh
pnpm build
pnpm exec playwright install chromium
pnpm test
```

With a locally installed Chrome browser, `ATLAS_TEST_BROWSER=chrome pnpm test` uses Chrome instead. Browser validation covers the homepage redline desk, revision switch, theme key, page length and search metadata, the redirects of moved links, anchor positions under the sticky header, the connected checkout workflow, both live and saved reference modes, propagation of the diagram revision, story detours and return focus, the expanded native diagram and chart examples, interactive document and story previews, named table views and sample CSV downloads, First Light publication and connected asset states, examples discovery and prompt actions, mobile navigation, URL-driven examples, guided setup and prerendered HTML. Individual newly authored native diagrams were validated through the actual local viewer and inspected in a browser separately from the public app.

## Atlas Sites design mockup: /welcome/v2/sites-mockup/

A design mockup of Atlas Sites, a planned Atlas capability. It is not a live product, says so on every screen, and is marked `noindex, nofollow` in the page and in a response header. It is a separate page of this build: the three public pages do not link to it, load none of its code and are byte-for-byte what they were before it.

The mockup shows a fictional company, Northline, in eight screens: an overview of three sites built by three assistants with the design change that restyles all of them, each site at desktop, tablet and phone width, the asset library with its pins, the site editor with the assistant activity log and a refused call, the design change review, publish and export, the “Sign in to Atlas” connect flow, and a dashboard layout labelled “Next version”. A bar at the top jumps between them, and each site also opens on its own, without the workspace around it. Everything is clickable and nothing is stored: a reload starts again.

- The page is `sites-mockup/index.html`; the code is in `src/sites-mockup/`. `pnpm build` builds it last, with `vite.sites-mockup.config.ts`, into `dist/sites-mockup/`, so `deploy/vercel/website.sh` deploys it with the rest. With `pnpm dev` it is at `/welcome/v2/sites-mockup/`.
- It uses the published Elabs components: the marketing blocks (`Hero`, `FeatureGrid`, `StatsBand`, `CTASection`), the UI and icon packages and the charts. `SiteNav` and `SiteFooter` are not published, so `src/sites-mockup/site/blocks.tsx` builds them from the published `TopNav`, `Button` and `BrandLogo`.
- All styling comes from design tokens. The two Northline design systems are the theme files in `src/sites-mockup/themes/`; the workspace around them uses this edition's theme. `scripts/check-sites-mockup.mjs` runs in `pnpm build` and fails on a colour value written anywhere else in the mockup.
- `src/styles.css` excludes `src/sites-mockup/` from the public pages' stylesheet. The mockup has its own stylesheet, in which the width breakpoints follow the container, so a site previewed at phone width lays out as it would on a phone.
- `tests/sites-mockup.spec.ts` covers the label, the navigation, the approval and restyle, the pins, the refused call, the release check, publish and export, the connect flow, the linked dashboard selection and the phone layout.

## Vercel deployment: atlas.elabs-ai.com/welcome/v2/

The redesign is served at **<https://atlas.elabs-ai.com/welcome/v2/>**, beside the live site at `/welcome/`, on the same address as the Atlas workspace, which keeps the front page and every other path. Vite builds it for the base path `/welcome/v2/` (`siteBase` in `vite.config.ts`); every link and asset goes through `BASE` (`src/base.ts`), and a browser test fails if any page loads a file outside `/welcome/v2/`. `/welcome/v2` redirects to `/welcome/v2/` in `website/vercel.json`.

Two Vercel projects share the address:

- **`atlas-public-website`** holds the live site and this redesign. `deploy/vercel/website.sh` builds `website/` and `website-v2/`, places the live build under `welcome/` and this build under `welcome/v2/`, together with `website/vercel.json` (caching headers; Vercel builds nothing) and deploys it to production. The redesign's production address is `https://atlas-public-website.vercel.app/welcome/v2/`.
- **`elabs-atlas-demo`**, the workspace container, carries routes that pass `/welcome/…`, `/robots.txt` and `/llms.txt` through to that address and redirect `/welcome` to `/welcome/`. `deploy/vercel/deploy.sh` writes them into the candidate's `vercel.json` from `websitePath` and `websiteUpstream` in `deploy/vercel/settings.json`, and refuses to promote a candidate that does not serve `/welcome/`. Vercel ignores `rewrites` on container deployments; only the legacy `routes` key works there.

To promote this redesign to `/welcome/`, set `siteBase` back to `/welcome/`, replace `website/` with this tree, drop `website-v2/`, and return `website.sh` to a single `/welcome/` build.

Releases follow the workspace's pattern. A push to `main` that touches `website/`, `website-v2/` (or the pack theme) runs `.github/workflows/website-release.yml`: build both sites with `ATLAS_PUBLIC_SITE_URL=https://atlas.elabs-ai.com`, browser tests, then `website.sh`. It uses the same `VERCEL_TOKEN` from the GitHub environment `production`. A website-only change never redeploys the workspace. By hand, with the Vercel CLI logged in to the `elabs-ai` team:

```sh
./deploy/vercel/website.sh
```

The routes themselves change only with a workspace release (`release.yml`). Deploy the website before the first workspace release that carries the routes. `ATLAS_PUBLIC_SITE_URL` stays an origin without a path; the base path is added by the build.

The existing workspace front page continues to require an invitation; the site links to it.

## Search engines and AI assistants

- `src/structured-data.ts` builds one JSON-LD graph per page at prerender: `SoftwareApplication`, `Organization` and `FAQPage` on the homepage; `WebPage`, `Organization` and `BreadcrumbList` on the other two. The version comes from `atlasRelease` in `src/content.ts`.
- `src/faq.ts` is the only source of the questions, for the page and for the JSON-LD.
- The prerender writes `llms.txt` from `siteBase` and `ATLAS_PUBLIC_SITE_URL`, so a later promotion to `/welcome/` needs no URL edits. The file is served at `/welcome/v2/llms.txt`. The origin-root `/llms.txt` stays the live site's file at `/welcome/llms.txt`.
- Until promotion, every v2 page is marked `noindex, nofollow`. Canonical, `og:url` and JSON-LD `@id` already follow `siteBase`.
- `public/assets/brand/og-card.png` (1200 × 630) is the share image of every page. Regenerate it with `node scripts/generate-og-card.mjs`.
- `src/moved-links.ts` sends homepage links shared before the gallery, tour and workshop moved to the same place on `/examples/`.
- The prerendered homepage stays under 90 KB; a browser test checks it.

Known gap: the workspace front page (`/`) and `/sign-in` do not send `noindex`. That page comes from the released Atlas container, and this repository has no verified way to add a response header to it.

## Content and evidence

The genuine Atlas images come from the public release-candidate source repository, including the README and How to Build guide. The First Light satellite cover in `public/assets/mission/first-light.webp` is generated concept art for the fictional mission. The report, story and whiteboard are authored live website previews; the stored preview screenshots are labeled as public simulation views in their metadata. Genuine artifact and derivative metadata retains origin information. Cards and example previews use 360px and 720px WebP derivatives where available. Regenerate checked-in thumbnails with `python3 scripts/generate-thumbnails.py` from `website/` using Pillow. Normal builds use existing derivatives. The desktop opening uses `HeroDesk.tsx`: five Drawing Office sheets on a full-bleed desk, with a recorded redline pass from `chart` `addRows` and a keyboard-accessible `Add a run` key. Below 900px the desk stacks and the key stays pinned. Reduced motion skips the travelling stroke. `DraftingSheet.tsx` provides reusable drafting furniture. The closing illustration is the original SVG exported from the public canonical `https://atlas.elabs-ai.com/sign-in` page at `public/assets/brand/atlas-blueprint.svg`, with a mobile detail at `atlas-blueprint-detail.svg`. The asset library combines original Atlas media and the expanded exhibits rendered in `DiagramGallery.tsx`, `ChartGallery.tsx` and `ArtifactGallery.tsx`. The expanded eight-type asset index previews nine diagram examples (15 native viewer captures and ten editable YAML sources), 47 chart examples across eight analytical questions, three document layouts, three interactive stories and three standalone-table concepts with named views, search, sorting and sample CSV downloads. Chart evidence distinguishes 38 native rc.5 ChartSheet renders, one component-only map preview, and eight native current-development renders (flow, network, driver tree, hierarchy, scale, table with small charts, donut and standard key-figure tiles). The latter eight are labeled separately from the deployed release. Native diagram captures are in `public/assets/gallery/diagrams/`, with the exact `.yaml` files; they were generated from fictional source through the checked-out Atlas offline viewer and edition content theme. The checkout source pair shares stable positions, crop and scale. Native chart artwork is in `public/assets/gallery/charts/`. Designed document and interactive story layouts are authored website previews. Original app reader and presenter evidence remains accessible. All sample table CSVs are fictional and are available locally from the gallery.

The content catalogue is in `src/content.ts`, and example prompts are in `src/examples-data.json`. The prompts include scenario facts, expected output and permission or input fallbacks where relevant; website review verifies public content and interactions, with generated outputs depending on the connected assistant and release. The guided setup links to the release-pinned Compose file and MCP contract, plus the published deployment guide and explicitly distinguishes the single-owner local environment, authenticated team deployment and invitation-only demo. The guide does not accept keys and contains only placeholder connection examples. Actual local installation and authenticated creation require separate validation. Example discovery uses query parameters `workflow`, `type`, `q` and `example` on `/examples/`; a direct link such as `/welcome/v2/examples/?example=rail` opens that example. Recipe dialogs link to `/welcome/v2/get-started/?example=<id>`, starting at the setup choices and retaining a link back to the selected recipe. The expanded asset index accepts `asset`, for example `/welcome/v2/examples/?asset=tables#assets`.

The illustrated workflow film (`src/WorkflowFilm.tsx`, `src/WorkflowFilmArt.tsx`, and `src/workflow-film.css`, anchor `#workflow-film` on `/examples/`) plays a silent 32-second lifecycle of the fictional checkout project. It uses the same native diagram and chart captures as the interactive workshop. The five chapter starts are Create (0s), Publish and share (6s), Reuse and present (12s), Update (20s) and Own (27s). All artwork progression derives from playback position. Playback suspends when the stage is offscreen or the tab is hidden. Reduced motion begins in a static state. Visitors can play, pause, replay, seek, jump to chapters or read the transcript. The film uses bundled assets and changes no workspace state.

The connected checkout workshop (`src/LiveWorkflow.tsx`, anchor `#live-workflow` on `/examples/`) is a self-contained interactive illustration of the released Atlas workflow. The editable diagram and recovery chart remain independent fictional sources, and the same diagram is placed as a report figure and in the story. The visitor can create, publish and reuse both assets or jump to the connected update. Adding and publishing the backup route switches the source diagram to its native capture of revision 2 and both live placements resolve to that revision. Switching to saved views keeps the same source at v2 and shows v1 in the report and story. Publication of affected saved assets still requires an authorized pin refresh and republish; the simulation changes no actual server state. The diagram/evidence story detours return to their parent scene, and completion offers download links for the source YAML and a copyable project prompt. The existing First Light tour retains its `#shared-asset` anchor.

The First Light tour (`src/MissionTour.tsx`, on `/examples/`) is a local simulation of Build → Publish → Reuse → Share → Update. `src/MissionChart.tsx` supplies the exact fictional 30-run dataset from the released `orbit-chart` recipe. Revision 1 records 24 tests; the final +25 °C test is pending. Revision 2 adds its six measured values, matching the released chart. The report, story and whiteboard use the same chart model (`MissionOutputs.tsx`, `MissionStory.tsx`). Two seconds qualifies at every tested temperature. Publishing a source revision updates the approved whiteboard placement and signals the available update in the report and story, whose published pins remain on the earlier revision until the related drafts refresh and publish. The story detours examine why a longer exposure falls short and the imaging payload. Share copies a public-demo link (`/examples/?tour=briefing#shared-asset` or `/examples/?tour=qualified#shared-asset`); the predetermined local preview opens without sign-in. The original chart artifact and recipe are accessible separately, alongside 25 authoring recipes across all workflows. The rail chart recipe retains its checkpoint preview and sample CSV (`public/assets/data/rail-readiness.csv`). No public demo modifies hosted assets, permissions or publication state.

The current direction is recorded in the repository's `PRODUCT.md`, `DESIGN.md` and `.impeccable/surfaces/` briefs. The former exact-comp build artifacts are archived under the ignored `.impeccable/review/superseded-living-assets-build/` folder because subsequent user feedback changed the composition. Current design review uses the latest rendered implementation, with critique evidence retained in the ignored review directory. The user’s design-first default is retained for future direction rounds. No exact-comp gate against the former composition is claimed.
