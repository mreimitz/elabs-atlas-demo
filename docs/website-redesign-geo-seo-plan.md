# Website redesign, GEO and SEO plan

Planning document for the public Atlas website at <https://atlas.elabs-ai.com/welcome/>. This file is the review artifact. It does not change `website/` source, workflows or deploy scripts. Implementation starts only after Manuel approves the homepage headline and the scope below.

Audit window: 25–28 December 2026. Live observations in this document were re-checked on 28 December 2026 against the production origin. Source paths are those in this repository on `main`.

Related documents: `PRODUCT.md`, `DESIGN.md`, `website/README.md`, `.impeccable/surfaces/website-index-html.md`.

## 1. Context and audit baseline (25–28 December 2026)

### 1.1 What is live, and how it is built

| Item | Value |
| --- | --- |
| Public homepage | <https://atlas.elabs-ai.com/welcome/> |
| Examples | <https://atlas.elabs-ai.com/welcome/examples/> |
| Get started | <https://atlas.elabs-ai.com/welcome/get-started/> |
| Source | `website/` (Vite, React, SSR prerender) |
| Website release | `.github/workflows/website-release.yml` then `deploy/vercel/website.sh` |
| Website Vercel project | `atlas-public-website` (`websiteProject` in `deploy/vercel/settings.json`) |
| Website production address | `https://atlas-public-website.vercel.app/welcome/` |
| Public origin | `https://atlas.elabs-ai.com` (`origin` in `deploy/vercel/settings.json`) |
| Workspace proxy | Vercel project `elabs-atlas-demo`; `deploy/vercel/deploy.sh` writes `routes` that pass `/welcome/…` and `/robots.txt` through to the website project |
| Base path | `/welcome/` (`siteBase` in `website/vite.config.ts`; `BASE` in `website/src/base.ts`) |
| Capability baseline | Atlas `0.1.0-rc.5` (`atlasRelease` in `website/src/content.ts`) |
| License | Apache 2.0, <https://github.com/mreimitz/elabs-atlas/blob/main/LICENSE> |
| Source repository | <https://github.com/mreimitz/elabs-atlas> |

The workspace container keeps `/` and every path outside `/welcome/`. `PRODUCT.md` and `DESIGN.md` name the public sign-in drawing at `https://atlas.elabs-ai.com/sign-in`. On 28 December 2026, `GET /` returned the workspace HTML shell (`<title>Atlas</title>`, 559 bytes, no `noindex`). `GET /sign-in` returned Atlas JSON `404` (`{"error":"Resource was not found.","code":"not-found"}`). Implementation of `noindex` must cover the routes the container actually serves.

### 1.2 What already works visually

The visual identity is strong. Inter Tight display type, Atlas lime (`oklch(0.875 0.148 116.5)`), charcoal exhibit grounds and the drafting-blueprint grammar (grid, rulers, registration marks) read as one product. The Hero concept, the closing lime blueprint CTA (`AtlasArchitectureBlueprint` in `website/src/DraftingSheet.tsx`, artwork `website/public/assets/brand/atlas-blueprint.svg`) and `/welcome/get-started/` are the clearest surfaces. Keep those.

### 1.3 Layout issues on the live desktop homepage

Desktop audit of `/welcome/` measured about 10–12 viewports, roughly 9,000–11,000 px of scroll. Current homepage composition is `website/src/App.tsx`:

1. `Hero` (`website/src/Hero.tsx`)
2. `WorkflowFilm` (`#how-it-works`, `website/src/WorkflowFilm.tsx`)
3. `LiveWorkflow` (`#live-workflow`, `website/src/LiveWorkflow.tsx`)
4. `AssetLibrary` (`#assets`, `website/src/AssetLibrary.tsx`)
5. `MissionTour` (`#shared-asset`, `website/src/MissionTour.tsx`)
6. `Ownership` plus `DesignProof` (inline in `App.tsx`)
7. `GetStarted` closing CTA (inline in `App.tsx`)

Observed problems:

- **The same Create → Publish → Reuse → Update story is told three times.** `WorkflowFilm` uses the fictional Checkout project. `LiveWorkflow` repeats Checkout as an interactive workshop. `MissionTour` then tells First Light as a five-step wizard. The narrative jumps from First Light in the Hero (`LivingAssetDiagram` / `HeroLandscape`, 30-run thermal heatmap) to Checkout, then back to First Light.
- **Inline `AssetLibrary` on `/welcome/` stacks four control levels** and duplicates `/welcome/examples/` verbatim (`ExamplesPage` mounts the same `AssetLibrary` with `catalog`). On Diagrams the stack is: 8 asset-type tabs (`assetKinds` in `website/src/content.ts`) → 9 diagram-form chips (`diagrams` in `website/src/DiagramGallery.tsx`) → 3 lenses on the first form (Technical lens, Visual lens, Walkthrough) → actions (Copy authoring prompt, YAML, Inspect diagram).
- **Light and dark grounds switch often.** Live section grounds, in order: light Hero → charcoal `WorkflowFilm` → charcoal `LiveWorkflow` → light `AssetLibrary` → charcoal `MissionTour` → light `Ownership` → lime closing CTA. Inner light stages sit inside the charcoal film and workshop. The page feels stitched together.
- **Empty visual voids.** `WorkflowFilm` frame at `0:00` is a blank stage before playback. The left column under `Your workspace. Your rules.` is empty while the three ownership claims sit on the right. Hero cards clip at the bottom of the drafting landscape. The first Gallery preview and the closing CTA blueprint (`loading="lazy"` on `atlas-blueprint.svg`) pop in blank before scroll.
- **Polish.** The sticky header (72 px desktop, `website/src/site-header.css`) covers anchored heading tops. `#how-it-works` uses `scroll-margin-top: 0` in `website/src/workflow-film.css`. Top nav order is `Public tour · Examples · How it works · Get started` (`website/src/SiteChrome.tsx`) while the page order is How it works (`#how-it-works`) then Public tour (`#live-workflow`). Header and mobile nav say `Invite only`; the footer says `Invitation only`. `/welcome/get-started/` diagram labels (`URL + API key`, `Describe the work`) sit on the arrow shafts (`.start-drawing-edge` in `website/src/get-started.css`). Micro-labels repeat: `Preview · …` on the Checkout workshop, `Fictional example` on diagram captions, `Actual Atlas viewer output` on the diagram canvas.

### 1.4 SEO and GEO baseline, measured on the live site (28 December 2026)

Already working:

| Signal | Observation |
| --- | --- |
| Prerendered HTML | `/welcome/` contains `data-prerendered="true"` |
| Canonical | `<link rel="canonical" href="https://atlas.elabs-ai.com/welcome/" />` |
| Open Graph and Twitter | `og:title`, `og:description`, `og:image`, `og:url`, `twitter:card=summary_large_image` |
| `robots.txt` | `https://atlas.elabs-ai.com/robots.txt` returns `User-agent: *`, `Allow: /`, `Sitemap: https://atlas.elabs-ai.com/welcome/sitemap.xml` |
| Sitemap | `https://atlas.elabs-ai.com/welcome/sitemap.xml` lists the three public URLs |

Gaps:

| Gap | Observation |
| --- | --- |
| JSON-LD | `0` `application/ld+json` blocks on `/welcome/`, `/welcome/examples/` and `/welcome/get-started/` |
| `<title>` | `Atlas — Your work with AI belongs to you.` Names neither the maker (`Elabs AI`) nor the category (`open-source MCP workspace`) |
| `<h1>` | `Your work with AI belongs to you.` Same omission |
| `<h2>`s | Slogan headings: `From idea to connected work.`, `Change once. Every live view.`, `What will you create with Atlas?`, `Build a mission briefing.`, `Your workspace. Your rules.`, `Make Atlas yours.` |
| `llms.txt` | `GET https://atlas.elabs-ai.com/llms.txt` → `404`. `GET https://atlas.elabs-ai.com/welcome/llms.txt` → `404` |
| Signal to noise | Homepage HTML is 191,647 bytes. Fictional Checkout and First Light copy, plus the eight-tab gallery, dilute the core product facts |
| Sitemap | Three `<loc>` entries, no `<lastmod>` (`website/scripts/prerender.mjs`) |
| App / auth indexing | Workspace shell at `/` has `<title>Atlas</title>` and no `noindex`. `/sign-in` is documented as the public sign-in drawing and currently answers JSON 404 |
| `og:image` | `https://atlas.elabs-ai.com/welcome/assets/examples/readme-whiteboard.png`, a product screenshot rather than a dedicated 1200×630 social card |

`website/index.html` currently sets the homepage description to: `Atlas is the open-source workspace where people and MCP-compatible AI assistants create, connect and share reusable knowledge assets. Explore real examples and self-host Atlas.`

Name collision: “Atlas” is also MongoDB Atlas, Stripe Atlas and other products. Search and generative engines need `Atlas by Elabs AI` plus the MCP-workspace category in the title, the first paragraph and structured data.

## 2. Homepage redesign concept (~5.5 viewports, 6 bands, 1 unified story)

### 2.1 Target metrics

| Metric | Current `/welcome/` | Target |
| --- | --- | --- |
| Desktop length | ~10–12 viewports, ~9,000–11,000 px | ~5.5 viewports |
| Stories | Checkout film, Checkout workshop, First Light tour | 1 unified story: First Light |
| Interactive controls on home | 4 nested gallery levels, plus film chapters and two wizards | 1 primary interactive toggle on home (v1 / v2), plus the later theme swatches |
| Surface shifts | Light → charcoal → charcoal → light → charcoal → light → lime, with inner light stages | 3: Light → 1 signature Charcoal band → Atlas Lime CTA |
| Full `AssetLibrary` | On `/welcome/` and `/welcome/examples/` | Only on `/welcome/examples/` |

Keep the Connected Exhibit identity from `DESIGN.md`: Inter Tight, Atlas lime, charcoal, drafting furniture, Elabs controls. The homepage becomes shorter and more citable. Depth stays on `/welcome/examples/` and `/welcome/get-started/`.

### 2.2 Band-by-band blueprint

#### Band 1. Hero + AI-agnostic strip (Light, ~1 screen)

Keep the open editorial Hero: oversized statement, short lead, two actions, quiet hosting note, one First Light asset card from the existing drafting landscape. Clip no card at the bottom of the first viewport.

Add a compact strip under the actions:

`Works with Claude · ChatGPT · Cursor · Any MCP client`

The lead must contain a quotable definition in the first 50 words (see §3.1). Primary action: scroll to the charcoal band (`#how-it-works` retained as the in-page anchor). Secondary action: `/welcome/get-started/#local`.

**Headline decision, required before implementation.** Manuel picks one direction. Do not ship a fourth hybrid.

| Direction | Candidate `<h1>` | Why it works | Risk |
| --- | --- | --- | --- |
| Anti-lock-in | Keep your work when you switch AI. | Names the switching cost. Matches the current lead (“Keep your assets when you switch assistants.”) | Less explicit about ownership of the workspace |
| Ownership | Your work with AI belongs to you. | Current line. Strong, already in the Hero, matches `PRODUCT.md` | Search still needs Elabs AI and MCP in the title and first paragraph |
| Single source | Edit once. Every live view updates. | Names the product mechanism visitors can see in Band 2 | Weaker as a first-screen ownership claim |

Until a choice is recorded, implementation copy uses the Ownership `<h1>` and puts anti-lock-in and single-source language in the lead and Band 2 heading.

#### Band 2. Edit once, update everywhere (Charcoal signature band, ~1 screen)

This is the only charcoal band on the redesigned homepage. One horizontal stage. One toggle:

- `v1 (24 runs)` — First Light heatmap with the +25 °C row pending
- `v2 (30 runs, hot test)` — the six added measurements from the released 30-run dataset

The toggle updates three artifacts together: the First Light heatmap, the report conclusion, and the story slide. That is the Create / Publish / Reuse / Update story, shown once, on the same project the Hero already introduced.

This band replaces, on `/welcome/` only:

- `WorkflowFilm` (32-second Checkout film)
- `LiveWorkflow` (Checkout workshop)
- the five-step `MissionTour` wizard

Retain `#how-it-works` on this band so existing links keep working. First Light evidence rules from `PRODUCT.md` stay: v1 has 24 completed runs, v2 adds six, the dataset is fictional, and the public interaction writes nothing to a workspace. Saved-pin versus live-reference behaviour can be a one-line caption under the stage, with the full pin-refresh explanation on `/welcome/examples/` or a future `/welcome/how-it-works/` if that route is added later.

`prefers-reduced-motion`: show the selected revision as a static stage. Keyboard: the toggle is a two-option control with visible selected state.

#### Band 3. What lives in Atlas (Light, ~1 screen)

A 2×2 bento of the four strongest artifacts:

1. Diagram
2. Chart
3. Document
4. Story

Each tile is a static or lightly inspectable preview, one quiet caption, no tab strip. One CTA: `Explore examples` → `/welcome/examples/`.

The full filterable `AssetLibrary` (8 tabs, diagram forms, chart questions, document and story galleries, table preview) lives only on `/welcome/examples/`. Update the examples-page table links that currently point at `/welcome/?asset=tables#assets` (`website/src/ExamplesPage.tsx`) so they stay on `/welcome/examples/`.

#### Band 4. Why teams own it (Light, ~0.7 screen)

Replace the current `Ownership` layout (heading on the left, claims stacked on the right, empty left column) with a balanced 3-column horizontal grid:

1. Swappable AI clients
2. Self-hosted permissions
3. Open and portable YAML / HTML / SVG / PNG

Reuse the three claims already in `Ownership` (`website/src/App.tsx`): MCP clients with a static bearer header, folder / draft / review / publication permissions, Apache 2.0 and export of structured source plus HTML, SVG or PNG. Drop the tall left narrative column.

#### Band 5. One theme, every asset (Subtle neutral, ~0.8 screen)

Move `DesignProof` out of the ownership block into its own band. Interactive accent swatches:

- Lime (Atlas primary)
- Powder blue
- Muted forest
- Signal amber

Selecting a swatch recolors a live 2×2 of miniature Slide, Document, Diagram and Illustration. This is a website demonstration of the organization theme, labeled as such. The existing theme-editor screenshot (`theme-accent.png`, `theme-preview.png`) can remain as evidence on `/welcome/examples/` or beside the swatches if it still fits the height budget.

This band uses a subtle neutral ground (`muted` in `DESIGN.md`), not a fourth charcoal exhibit.

#### Band 6. FAQ + Lime blueprint CTA + single-row footer (Light FAQ → Atlas Lime CTA, ~1 screen)

A concise FAQ of 5–6 questions (copy in §3.3) sits on the light ground. Then the existing lime blueprint CTA (`Make Atlas yours.`, guided setup, self-host, GitHub, release notes). Eager-load `atlas-blueprint.svg` and reserve its aspect ratio so the sheet is painted before scroll. Close with a single-row footer: brand, Examples, Get started, Source, Apache 2.0, workspace sign-in.

### 2.3 Section disposition

Every current `website/src/App.tsx` section, plus chrome:

| Current piece | Source | Disposition | Destination |
| --- | --- | --- | --- |
| Skip link, `#top` | `App.tsx` | Keep | `/welcome/` |
| `Header` | `website/src/SiteChrome.tsx` | Simplify | Reorder nav; align invitation wording |
| `Hero` | `website/src/Hero.tsx` | Keep, simplify | Band 1. Keep First Light landscape. Add MCP strip. Unclip cards |
| `WorkflowFilm` | `website/src/WorkflowFilm.tsx` | Move | `/welcome/examples/` or a later `/welcome/how-it-works/`. Remove from `/welcome/` |
| `LiveWorkflow` | `website/src/LiveWorkflow.tsx` | Move | Same as the film. Checkout remains a deep example, not the homepage story |
| `AssetLibrary` | `website/src/AssetLibrary.tsx` | Move | `/welcome/examples/` only. Homepage gets the 2×2 bento |
| `MissionTour` | `website/src/MissionTour.tsx` | Condense | Band 2 toggle stage. Full five-step tour can live on `/welcome/examples/` if still needed |
| `Ownership` | `App.tsx` | Simplify | Band 4, 3-column grid |
| `DesignProof` | `App.tsx` | Simplify | Band 5, interactive swatches |
| Closing `GetStarted` CTA | `App.tsx`, `DraftingSheet.tsx` | Keep | Band 6, eager-loaded blueprint |
| `Footer` | `SiteChrome.tsx` | Condense | Single row |
| FAQ | (none today) | Add | Band 6, visible Q&A matching FAQPage JSON-LD |

`/welcome/examples/` keeps the 25 recipes, the expanded galleries and the First Light / Checkout depth. `/welcome/get-started/` keeps local, team and invitation-only demo routes.

### 2.4 Acceptance criteria for the redesign

- Desktop `/welcome/` measures about 5.5 viewports at 1440×900, within half a viewport.
- A visitor can state the First Light update (24 runs → 30 runs) after Band 2 without meeting Checkout.
- `/welcome/` has no eight-tab `AssetLibrary`.
- Ground sequence is light, one charcoal band, light / subtle neutral, lime CTA.
- Hero cards and the closing blueprint are fully visible on first paint of their bands.
- Manuel’s chosen headline is the only `<h1>` on `/welcome/`.

## 3. GEO and SEO optimization plan

GEO here means Generative Engine Optimization: making Atlas easy for search engines and AI assistants to identify, quote and cite. Each item below has implementation detail and acceptance criteria. None of this work ships in the planning PR.

### 3.1 Brand disambiguation, `<title>`, `<meta description>`, `<h1>` and intro copy

**Intent.** Distinguish Atlas by Elabs AI from MongoDB Atlas, Stripe Atlas and other products named Atlas. Put the maker and the category in the title, the first paragraph and the social tags.

**Recommended homepage `<title>`:**

`Atlas by Elabs AI — Open-Source MCP Workspace for AI Diagrams, Charts & Docs`

**Recommended meta description** (about 150–160 characters):

`Atlas by Elabs AI is an open-source, self-hosted MCP workspace. People and AI assistants create diagrams, charts, documents and stories you keep when you switch clients.`

**Quotable definition, first 50 words of the Hero lead** (edit only for the chosen headline):

`Atlas by Elabs AI is an open-source, self-hosted MCP workspace. People and compatible AI assistants create, share and reuse diagrams, charts, documents and stories. The assets stay in Atlas when you change assistants.`

**`<h1>`:** the headline Manuel picks in §2.2. The `<h1>` may stay editorial. The title, description and first paragraph carry the disambiguation.

Apply the same maker prefix on the other public routes:

| Route | `<title>` |
| --- | --- |
| `/welcome/` | `Atlas by Elabs AI — Open-Source MCP Workspace for AI Diagrams, Charts & Docs` |
| `/welcome/examples/` | `Atlas by Elabs AI Examples — Diagrams, Charts, Documents and Stories` |
| `/welcome/get-started/` | `Get started with Atlas by Elabs AI — Self-host and connect an MCP client` |

`og:title` matches `<title>`. `og:description` matches the meta description.

**Files (implementation):** `website/index.html`, `website/examples/index.html`, `website/get-started/index.html`, `website/src/Hero.tsx`, and any prerender path that copies those tags.

**Acceptance criteria:**

- View-source of each public URL shows the titles above.
- The first 50 words of `/welcome/` contain `Atlas by Elabs AI`, `open-source` and `MCP`.
- A search for `Atlas by Elabs AI` is unambiguous against MongoDB Atlas and Stripe Atlas in the title and description.

### 3.2 JSON-LD structured data

**Intent.** Give crawlers and generative engines a machine-readable identity for the product, the maker and the FAQ.

Emit one `<script type="application/ld+json">` graph on `/welcome/` (prerendered, so it is present with JavaScript disabled). Include:

1. `SoftwareApplication`
2. `Organization`
3. `FAQPage` whose questions and answers match the visible FAQ in Band 6

**`SoftwareApplication` fields:**

| Field | Value |
| --- | --- |
| `name` | `Atlas` |
| `alternateName` | `Atlas by Elabs AI` |
| `applicationCategory` | `BusinessApplication` |
| `operatingSystem` | `Docker, Linux, macOS, Windows` (self-hosted; Docker Desktop is the documented local path) |
| `softwareVersion` | `0.1.0-rc.5` |
| `license` | `https://github.com/mreimitz/elabs-atlas/blob/main/LICENSE` |
| `offers` | `Offer` with `price` `0`, `priceCurrency` `USD` |
| `codeRepository` | `https://github.com/mreimitz/elabs-atlas` |
| `creator` / `author` | `Organization` named `Elabs AI` |
| `url` | `https://atlas.elabs-ai.com/welcome/` |
| `downloadUrl` | `https://atlas.elabs-ai.com/welcome/get-started/` |
| `description` | Same sentence as the meta description |

**`Organization` fields:**

| Field | Value |
| --- | --- |
| `name` | `Elabs AI` |
| `url` | `https://elabs-ai.com/` |
| `sameAs` | `https://github.com/mreimitz/elabs-atlas`, `https://atlas.elabs-ai.com/welcome/` |

Add further `sameAs` URLs only when a stable public profile exists.

**`FAQPage`:** one `Question` / `acceptedAnswer` pair per visible FAQ item. Wording matches the page.

`softwareVersion` must be read from `atlasRelease.version` in `website/src/content.ts` so a later release bump cannot drift.

Examples and Get started may carry a smaller graph (`WebPage` + `Organization` + breadcrumb). Homepage JSON-LD is required.

**Acceptance criteria:**

- Prerendered `/welcome/` HTML contains exactly one JSON-LD script, parseable as JSON.
- The graph includes `SoftwareApplication`, `Organization` and `FAQPage`.
- `softwareVersion` is `0.1.0-rc.5` until `content.ts` changes.
- FAQ questions in JSON-LD match the visible headings, character for character after whitespace normalisation.
- Rich-result testing reports no missing required `SoftwareApplication` name or `FAQPage` pair.

### 3.3 Searchable and citable heading structure, plus FAQ

**Intent.** Replace slogan `<h2>`s with headings a person or a model can cite. Add direct Q&A.

Proposed homepage outline after the chosen `<h1>`:

| Band | Proposed `<h2>` |
| --- | --- |
| 2 | Edit a source once and update every live view |
| 3 | Diagrams, charts, documents and stories in Atlas |
| 4 | Self-hosted permissions, portable files, swappable AI clients |
| 5 | One organization theme across every Atlas asset |
| 6 FAQ | Frequently asked questions about Atlas by Elabs AI |
| 6 CTA | Install Atlas and create the first asset |

Keep Inter Tight and the existing type scale. The visible heading can still use a short display line; the accessible name and the document outline should remain explicit. If a short display line is kept for visual rhythm, pair it with a visually hidden or adjacent sentence that names the capability.

**Visible FAQ (5–6 items).** Answers stay factual against `PRODUCT.md` and release `0.1.0-rc.5`. No adoption claims.

1. **What is Atlas?**  
   Atlas by Elabs AI is an open-source, self-hosted workspace. People and MCP-compatible AI assistants create, edit, share, review and publish diagrams, charts, illustrations, whiteboards, documents and stories. Atlas does not call a model and does not need a model API key.

2. **Which AI assistants work with Atlas?**  
   Compatible MCP clients that support a static bearer header. The public site names Claude, ChatGPT, Cursor and any MCP client in that class. Connection steps are on `/welcome/get-started/`.

3. **How is Atlas different from Notion or Miro?**  
   Atlas stores durable, independently governed assets with structured source (YAML or Markdown where it applies). A diagram or chart can be referenced from a document, story or whiteboard. Live views follow the latest readable source. Saved views keep their recorded revision until an editor refreshes the pins and publishes. Notion and Miro are collaborative documents and boards; Atlas is a self-hosted asset workspace with MCP access and publication history.

4. **Is Atlas free and self-hosted?**  
   Yes. Atlas is Apache 2.0 licensed. You can run the release candidate on Docker Desktop, or self-host a team workspace. The hosted demo at this origin is invitation-only.

5. **What formats can I export?**  
   Structured source, including YAML. Supported published views export as self-contained HTML, SVG or PNG.

6. **Optional sixth: Does Atlas work without an AI assistant?**  
   Yes. People can author visually. Assistants are optional MCP clients. The public tour needs no account.

**Acceptance criteria:**

- `/welcome/` has one `<h1>` and no slogan-only `<h2>` of the current form (`From idea to connected work.`, `Change once. Every live view.`, `Build a mission briefing.`, `Your workspace. Your rules.`).
- Each FAQ question is an `<h3>` (or equivalent) with the answer in the following paragraph, visible without opening a disclosure, or in a disclosure whose content is in the prerendered HTML.
- FAQ copy matches §3.2 JSON-LD.

### 3.4 `/llms.txt` and `/welcome/llms.txt`

**Intent.** Give AI crawlers a short Markdown brief at the origin root, the same way `robots.txt` is already proxied.

**Implementation:**

1. Add `website/public/llms.txt`. Vite copies `public/` into the site root, which `website.sh` stages under `/welcome/`, so the file is served at `https://atlas.elabs-ai.com/welcome/llms.txt` and at `https://atlas-public-website.vercel.app/welcome/llms.txt`.
2. In `deploy/vercel/deploy.sh`, add a route beside the existing `robots.txt` route:

   `{"src":"^/llms\\.txt$","dest":"$website_upstream$website_path/llms.txt"}`

   Today the generated `vercel.json` has three routes: `/welcome` → 308 `/welcome/`, `/welcome/(.*)` → upstream, `/robots.txt` → `$website_upstream$website_path/robots.txt`. The `llms.txt` route is the same pattern. Container deployments ignore `rewrites`; keep using `routes`.
3. A website-only release is not enough for the origin-root URL. `/llms.txt` on `atlas.elabs-ai.com` appears only after the workspace release that writes the new route (`release.yml` / `deploy.sh`). `/welcome/llms.txt` appears with the website release.

**Suggested `llms.txt` body** (Markdown, plain, no HTML):

```markdown
# Atlas by Elabs AI

> Atlas by Elabs AI is an open-source, self-hosted MCP workspace. People and compatible AI assistants create, share and reuse diagrams, charts, documents and stories. Assets stay in Atlas when you switch clients.

Atlas is Apache 2.0 licensed. Release baseline: 0.1.0-rc.5. Atlas does not call a model and does not require a model API key. Compatible MCP clients use a static bearer header.

## Canonical URLs

- Home: https://atlas.elabs-ai.com/welcome/
- Examples: https://atlas.elabs-ai.com/welcome/examples/
- Get started: https://atlas.elabs-ai.com/welcome/get-started/
- Source: https://github.com/mreimitz/elabs-atlas
- License: https://github.com/mreimitz/elabs-atlas/blob/main/LICENSE

## Asset types

Diagrams, charts, illustrations, whiteboards, documents and stories. Standalone tables are a development preview.

## MCP

Connect a compatible MCP client to a workspace URL with an API key. See https://atlas.elabs-ai.com/welcome/get-started/

## Optional

- Examples and recipes: https://atlas.elabs-ai.com/welcome/examples/
- Sitemap: https://atlas.elabs-ai.com/welcome/sitemap.xml
```

Keep the file short. Link, do not paste, the long gallery copy.

**Acceptance criteria:**

- `GET https://atlas.elabs-ai.com/welcome/llms.txt` returns `200`, `text/plain` or `text/markdown`, and the body above (or the approved revision).
- After the workspace route ships, `GET https://atlas.elabs-ai.com/llms.txt` returns the same body.
- The file names Elabs AI, MCP, Apache 2.0, `0.1.0-rc.5` and the three canonical public URLs.

### 3.5 Signal-to-noise reduction

**Intent.** The 191 KB homepage HTML currently spends a large share of its text on fictional Checkout and First Light walkthroughs and on the eight-tab gallery. Crawlers and models should meet product facts first.

**Implementation:**

- Remove `WorkflowFilm`, `LiveWorkflow` and the inline `AssetLibrary` from `App.tsx`.
- Keep one First Light demonstration (Band 2) with a short caption that the dataset is fictional.
- Move deep Checkout copy, diagram YAML, chart catalogues and recipe prompts to `/welcome/examples/`.
- Keep one quiet evidence caption per exhibit (see §4).

**Acceptance criteria:**

- Prerendered `/welcome/` HTML is materially smaller than 191,647 bytes. Target: under 90 KB, measured the same way (`curl` of the production or preview HTML).
- `/welcome/` HTML contains the §3.1 definition, the FAQ answers and the three ownership claims.
- `/welcome/` HTML does not contain the Checkout workshop steps or the nine diagram-form chips.
- `/welcome/examples/` still exposes the galleries and the 25 recipes.

### 3.6 Technical SEO, routing and social previews

**Sitemap `<lastmod>`.** `website/scripts/prerender.mjs` currently writes:

```xml
<url><loc>https://atlas.elabs-ai.com/welcome/</loc></url>
```

Add `<lastmod>` in `YYYY-MM-DD` (UTC date of the website build, or the last commit date that touched that route’s source). Example:

```xml
<url>
  <loc>https://atlas.elabs-ai.com/welcome/</loc>
  <lastmod>2026-12-28</lastmod>
</url>
```

**`noindex` on app and auth routes.** The workspace shell at `https://atlas.elabs-ai.com/` currently returns `<title>Atlas</title>` and no robots directive. Search can treat `/` as a second Atlas homepage and compete with `/welcome/`. Add `noindex, nofollow` (or `noindex`) on the workspace HTML shell and on any auth route the container serves, including `/sign-in` if that path is restored as an HTML page. `/welcome/` stays indexable. This change lives in the Atlas workspace HTML, which this edition consumes as a released container; if the edition cannot edit that shell, record the gap and add a Vercel route header only if the container response can carry `X-Robots-Tag`. Do not `noindex` `/welcome/`.

**Longer-term host split.** Today marketing is `/welcome/` and the app owns `/`. A later option: marketing at `https://atlas.elabs-ai.com/` and the app at `https://app.atlas.elabs-ai.com/`. That split needs DNS, cookies, MCP client URLs and a redirect plan. It is out of scope for the first implementation PR. Record it so `noindex` on `/` is understood as the near-term fix.

**Social card.** Replace `og:image` `…/assets/examples/readme-whiteboard.png` with a dedicated 1200×630 branded card: Atlas mark, `Atlas by Elabs AI`, lime and charcoal, short category line. Store it under `website/public/assets/brand/` (for example `og-card.png`). Use the same card on all three public routes unless a route-specific card is designed later. `twitter:card` stays `summary_large_image`. Absolute URL uses `ATLAS_PUBLIC_SITE_URL`, as prerender already does for `og:image`.

**Acceptance criteria:**

- Live `sitemap.xml` includes `<lastmod>` on all three URLs.
- Workspace `/` (and `/sign-in` if it returns HTML) sends `noindex`. `/welcome/` does not.
- Each public route’s `og:image` is the 1200×630 card, absolute HTTPS URL, and the image is 1200×630.
- Sharing debugger previews show the new card.

## 4. UI polish and implementation checklist

These items ship with the redesign implementation, after this plan is approved.

| Item | Current source | Change |
| --- | --- | --- |
| Gallery preview and closing blueprint | First gallery images use `loading="lazy"` (`AssetLibrary.tsx`, `DiagramGallery.tsx`). `AtlasArchitectureBlueprint` lazy-loads `atlas-blueprint.svg` (`DraftingSheet.tsx`) | Eager-load above-the-fold and closing-band art. Reserve aspect ratios so bands do not jump. Homepage bento images are in or near the first screens after the charcoal band; treat them as eager or reserved |
| Anchored headings under the sticky header | Header is `position: sticky; min-height: 72px`. `#how-it-works` has `scroll-margin-top: 0`. `#live-workflow` and `#shared-asset` use `12px` | Set `scroll-margin-top` on every in-page target to at least the header height plus a small gap (desktop 72 px header; phone 60 px). Apply to `#how-it-works`, FAQ ids and any retained anchors |
| Top nav order | `Public tour · Examples · How it works · Get started` | `How it works · Examples · Get started`. `How it works` points at Band 2 (`#how-it-works`). Drop `Public tour` once Checkout leaves the homepage |
| Invitation wording | Header: `Invite only`. Footer and Get started: `Invitation only` | Use `Invitation only` in header, mobile nav and footer |
| Get started diagram | Labels `URL + API key` and `Describe the work` overlap the vertical arrow (`.start-drawing-edge > span` with `margin: 0 0 9px 19px`) | Place labels beside the shaft, or increase edge height, so type never crosses the line or the arrow head. Check desktop and the compact rules at the existing get-started breakpoints |
| Micro-labels | Repeated `Preview · …`, `Fictional example`, `Actual Atlas viewer output` | One quiet caption per exhibit. Keep a single fictional-data note on Band 2. Keep native-viewer provenance on `/welcome/examples/` where evidence rules in `DESIGN.md` still require it |

**Verification (implementation PR):**

```sh
cd website
pnpm build
pnpm exec playwright install chromium
pnpm test
```

Then inspect the production build output:

- `website/dist/index.html` contains `data-prerendered="true"`, the new `<title>`, one JSON-LD block, the FAQ, and no eight-tab gallery.
- `website/dist/llms.txt` exists.
- `website/dist/sitemap.xml` contains `<lastmod>` on three URLs.
- Playwright still covers prerender, `/welcome/` asset paths, examples and get-started. Update tests that currently expect the old `<h1>` `Your work with AI belongs to you.` if the headline changes, and tests that expect Checkout on the homepage (`website/tests/site.spec.ts`).
- After deploy: live `/welcome/`, `/welcome/llms.txt`, `/robots.txt`, `/welcome/sitemap.xml`. After the workspace route ships: live `/llms.txt`.

Browser check: desktop and a phone width; Hero unclipped; Band 2 toggle; examples gallery still complete; get-started diagram labels clear of arrows; sticky header does not cover Band 2 or FAQ headings.

## 5. Ready-to-run implementation brief

Copy the block below into Claude Code or a follow-up agent only after Manuel has approved (1) one headline direction from §2.2 and (2) this scope. Until that approval, do not edit `website/` or deploy scripts.

```text
Implement the approved Atlas public-website redesign and GEO/SEO plan in
docs/website-redesign-geo-seo-plan.md.

Repository: mreimitz/elabs-atlas-demo
Public site: https://atlas.elabs-ai.com/welcome/
Source: website/ (Vite + prerender). Deploy: .github/workflows/website-release.yml
and deploy/vercel/website.sh to Vercel project atlas-public-website. Origin
routes live in deploy/vercel/deploy.sh (workspace project elabs-atlas-demo).

Approved headline direction: [Anti-lock-in | Ownership | Single source]
Approved <h1>: [paste the chosen line]

Do not start until those two lines are filled.

Scope:
1. Rebuild /welcome/ as the six bands in plan §2. One story: First Light.
   Band 2 is the only charcoal band, with a v1 (24 runs) / v2 (30 runs, hot test)
   toggle that updates heatmap, report conclusion and story slide together.
   Remove WorkflowFilm, LiveWorkflow and inline AssetLibrary from the homepage.
   Keep the full AssetLibrary on /welcome/examples/. Retarget examples table
   links that currently go to /welcome/?asset=tables#assets.
2. Apply plan §3: titles, meta descriptions, first-50-word definition, JSON-LD
   (SoftwareApplication, Organization, FAQPage), explicit <h2>s, visible FAQ,
   website/public/llms.txt, sitemap <lastmod>, 1200×630 og:image, and the
   ^/llms\.txt$ route in deploy/vercel/deploy.sh next to ^/robots\.txt$.
   Note that origin-root /llms.txt needs a workspace release after the route
   change. Add noindex on the workspace shell if this edition can do so;
   otherwise record the remaining gap. Do not move marketing to the domain
   root in this change.
3. Apply plan §4 polish: eager-load / reserved ratios, scroll-margin-top,
   nav order How it works · Examples · Get started, Invitation only wording,
   get-started arrow labels, one caption per exhibit.
4. Keep DESIGN.md identity: Inter Tight, Atlas lime, charcoal, drafting
   blueprint, Elabs controls. Keep PRODUCT.md evidence rules: fictional data
   labeled, no public write to a workspace, tables still a development preview.
5. Update website/tests/site.spec.ts for the new homepage heading, missing
   Checkout homepage flow, prerendered JSON-LD, title, llms.txt and sitemap
   lastmod.
6. Verify with: cd website && pnpm build && pnpm test. Inspect dist HTML.
   Check desktop and mobile in the browser.

Out of scope: Atlas core, Neon, edition Dockerfile, marketing-on-root /
app.atlas.elabs-ai.com host split.

Open a PR against main. Do not merge.
```

## Approval

| Decision | Owner | Status |
| --- | --- | --- |
| Homepage headline direction (§2.2) | Manuel | Anti-lock-in: “Stop losing good work inside chat threads.” |
| Six-band homepage scope (§2) | Manuel | Approved; Atlas lime `#D6EE54` is the default theme swatch |
| GEO/SEO items (§3) | Manuel | Approved |
| Implementation PR | Follow-up agent, after approval | Opened; see `website/README.md` for the open `noindex` item |

This planning PR adds only this file.
