# Atlas public website

The public site explains Atlas to visitors who have never used it. The spacious editorial opening establishes ownership with a living Atlas drafting-sheet diagram. The First Light mission tour leads through a specific camera qualification: build a thermal chart, publish it, reuse it in a report, story and whiteboard, share the briefing and follow the next result into those connected assets. The homepage continues into three curated authentic examples, a responsive asset library and self-hosting paths. The separate `/examples/` guide contains 25 released-guide and First Light authoring recipes, grouped by project with workflow/type filters, search, preview views, copyable prompts, authentic output inspection or labeled demo previews, navigation and shareable links. The separate `/get-started/` guide documents local, managed team and invitation-only demo routes, a release-compatible MCP client connection and a small first-asset task. Example-specific setup links preserve their return target. The site is a static React/Vite application using the published Elabs components and this edition’s neutral theme.

## Run locally

Use Node.js 22 and pnpm 11.8.0.

```sh
cd website
pnpm install --frozen-lockfile
pnpm dev
```

Vite prints the local address. To verify the production output:

```sh
pnpm build
pnpm preview
```

The build produces `website/dist/`, which can be served by any static web host. It type-checks, validates the 25-recipe catalogue and preview files, builds and prerenders meaningful HTML for `/`, `/examples/`, and `/get-started/`. The interactive client hydrates default routes and renders query-driven state for direct recipe, asset or mission-tour links. The static content remains readable without JavaScript. Interactive controls require JavaScript. The website requires no secrets, database, visitor account or Atlas API connection.

For a production build, set `ATLAS_PUBLIC_SITE_URL` to the actual public HTTPS origin, for example `https://your-public-domain.example`. The prerender build emits route canonical URLs, absolute Open Graph images and a sitemap when this origin is supplied. It emits robots.txt in both cases. Use an origin without path or query. Set the variable on the website build project and rebuild when the public domain changes.

## Browser tests

```sh
pnpm build
pnpm exec playwright install chromium
pnpm test
```

With a locally installed Chrome browser, `ATLAS_TEST_BROWSER=chrome pnpm test` uses Chrome instead. The browser suite covers the First Light mission lifecycle, chart exploration, connected report/story/whiteboard states and story detours, sharing, the library and sortable table concept, image expansion, examples discovery and prompt actions, mobile navigation, URL-driven examples, guided setup and prerendered HTML.

## Standalone Vercel deployment

Create a new static Vercel project for the public website, pointing at this repository. Select `website` as its root directory, the Vite framework, and enable inclusion of source files outside the root directory so the build can import this edition's shared theme files. Use Node.js 22 and pnpm 11.8.0. The project configuration supplies the build command and `dist` output directory. Assign the public marketing domain to the new project and supply the same HTTPS origin as the build environment variable `ATLAS_PUBLIC_SITE_URL`. The configured headers cache fingerprinted Vite resources, revalidate HTML and use a bounded cache for public image paths. Confirm the production host applies the routing, caching and social metadata correctly after deploying. Public origin assignment, deployment and production cache verification remain separate from the local website build. The existing `atlas.elabs-ai.com` workspace is linked from the site and continues to require an invitation.

See [Vercel's monorepo configuration guidance](https://vercel.com/docs/monorepos/monorepo-faq) for the shared-source setting.

The public site does not participate in the Atlas edition image build. Website-only changes are excluded from the edition release trigger. A change to the shared pack theme is relevant to both surfaces and should be checked in each.

## Content and evidence

The genuine Atlas images come from the public release-candidate source repository, including the README and How to Build guide. The First Light satellite cover in `public/assets/mission/first-light.webp` is generated concept art for the fictional mission. The report, story and whiteboard are authored live website previews; the stored preview screenshots are labeled as public simulation views in their metadata. Genuine artifact and derivative metadata retains origin information. Cards and example previews use 360px and 720px WebP derivatives where available. Regenerate checked-in thumbnails with `python3 scripts/generate-thumbnails.py` from `website/` using Pillow. Normal builds use existing derivatives. The opening uses the sign-in-inspired `LivingAssetDiagram.tsx`, with moving contribution routes, a selected chart and approved references. A compact drawing and reduced-motion behavior support phones and accessibility. `DraftingSheet.tsx` provides reusable drafting furniture. The closing illustration is the original SVG exported from the public canonical `https://atlas.elabs-ai.com/sign-in` page at `public/assets/brand/atlas-blueprint.svg`, with a mobile detail at `atlas-blueprint-detail.svg`. The asset library uses curated Atlas media, including nine actual native story layouts and the First Light qualification table concept; tables remain explicitly labeled in development against the pinned release.

The content catalogue is in `src/content.ts`, and example prompts are in `src/examples-data.json`. The prompts include scenario facts, expected output and permission or input fallbacks where relevant; website review verifies public content and interactions, with generated outputs depending on the connected assistant and release. The guided setup links to the release-pinned Compose file and MCP contract, plus the published deployment guide and explicitly distinguishes the single-owner local environment, authenticated team deployment and invitation-only demo. The guide does not accept keys and contains only placeholder connection examples. Actual local installation and authenticated creation require separate validation. Example discovery uses query parameters `workflow`, `type`, `q` and `example` on `/examples/`; a direct link such as `/examples/?example=rail` opens that example. Recipe dialogs link to `/get-started/?example=<id>`, starting at the setup choices and retaining a link back to the selected recipe. The home asset index accepts `asset`, for example `/?asset=tables#assets`.

The First Light tour (`src/MissionTour.tsx`) is a local simulation of Build → Publish → Reuse → Share → Update. `src/MissionChart.tsx` supplies the exact fictional 30-run dataset from the released `orbit-chart` recipe. Revision 1 records 24 tests; the final +25 °C test is pending. Revision 2 adds its six measured values, matching the released chart. The report, story and whiteboard use the same chart model (`MissionOutputs.tsx`, `MissionStory.tsx`). Two seconds qualifies at every tested temperature. Publishing a source revision updates the approved whiteboard placement and signals the available update in the report and story, whose published pins remain on the earlier revision until the related drafts refresh and publish. The story detours examine why a longer exposure falls short and the imaging payload. Share copies a public-demo link (`/?tour=briefing#shared-asset` or `/?tour=qualified#shared-asset`); the predetermined local preview opens without sign-in. The original chart artifact and recipe are accessible separately, alongside 25 authoring recipes across all workflows. The rail chart recipe retains its checkpoint preview and sample CSV (`public/assets/data/rail-readiness.csv`). No public demo modifies hosted assets, permissions or publication state.

The current direction is recorded in the repository's `PRODUCT.md`, `DESIGN.md` and `.impeccable/surfaces/` briefs. The former exact-comp build artifacts are archived under the ignored `.impeccable/review/superseded-living-assets-build/` folder because subsequent user feedback changed the composition. Current design review uses the latest rendered implementation, with critique evidence retained in the ignored review directory. The user’s design-first default is retained for future direction rounds. No exact-comp gate against the former composition is claimed.
