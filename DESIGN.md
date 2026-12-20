---
name: Atlas public website
description: A connected exhibit of Atlas work, grounded in the Atlas neutral identity and Elabs controls.
colors:
  primary: "oklch(0.875 0.148 116.5)"
  primary-foreground: "oklch(0.24 0.015 285)"
  primary-text: "oklch(0.44 0.14 116.5)"
  primary-text-dark: "oklch(0.86 0.14 116.5)"
  powder-blue: "oklch(0.715 0.084 241.8)"
  accent: "oklch(0.93 0.025 242)"
  accent-dark: "oklch(0.32 0.03 242)"
  background: "oklch(0.985 0.002 257)"
  card: "oklch(1 0 0)"
  foreground: "oklch(0.3 0.021 257)"
  foreground-2: "oklch(0.4 0.021 257)"
  muted: "oklch(0.968 0.002 257)"
  muted-foreground: "oklch(0.5 0.012 257)"
  secondary: "oklch(0.95 0.003 257)"
  border: "oklch(0.88 0.004 257)"
  border-strong: "oklch(0.65 0.008 257)"
  drafting-rule: "oklch(0.74 0.006 257)"
  drafting-rule-dark: "oklch(0.45 0.012 257)"
  input: "oklch(0.63 0.008 257)"
  sidebar: "oklch(0.3 0.021 257)"
  sidebar-hover: "oklch(0.36 0.02 257)"
  sidebar-border: "oklch(0.38 0.018 257)"
  background-dark: "oklch(0.21 0.012 257)"
  card-dark: "oklch(0.25 0.014 257)"
  foreground-dark: "oklch(0.95 0.004 257)"
  foreground-2-dark: "oklch(0.84 0.008 257)"
  muted-dark: "oklch(0.27 0.012 257)"
  muted-foreground-dark: "oklch(0.72 0.01 257)"
  secondary-dark: "oklch(0.28 0.014 257)"
  border-dark: "oklch(0.32 0.012 257)"
  border-strong-dark: "oklch(0.54 0.014 257)"
  input-dark: "oklch(0.56 0.014 257)"
  success: "oklch(0.535 0.115 162.5)"
  success-foreground: "oklch(0.985 0 0)"
  warning: "oklch(0.635 0.157 55)"
  warning-foreground: "oklch(0.2 0.02 55)"
typography:
  display:
    fontFamily: "Inter Tight Variable, Inter, system-ui, sans-serif"
    fontSize: "clamp(3.65rem, 6.65vw, 6.65rem)"
    fontWeight: 760
    lineHeight: 0.985
    letterSpacing: "-0.045em"
  display-mobile:
    fontFamily: "Inter Tight Variable, Inter, system-ui, sans-serif"
    fontSize: "clamp(2.65rem, 12.25vw, 4.3rem)"
    fontWeight: 760
    lineHeight: 1.01
    letterSpacing: "-0.045em"
  headline:
    fontFamily: "Inter Tight Variable, Inter, system-ui, sans-serif"
    fontSize: "clamp(2.3rem, 4vw, 4rem)"
    fontWeight: 740
    lineHeight: 1.04
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Inter Tight Variable, Inter, system-ui, sans-serif"
    fontSize: "clamp(1.6rem, 2.6vw, 2.6rem)"
    fontWeight: 730
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  body:
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, var(--font-cjk-sans), "Helvetica Neue", Arial, sans-serif'
    fontSize: "16px"
    lineHeight: 1.55
  lead:
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, var(--font-cjk-sans), "Helvetica Neue", Arial, sans-serif'
    fontSize: "clamp(1.1rem, 1.42vw, 1.25rem)"
    lineHeight: 1.6
  control:
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, var(--font-cjk-sans), "Helvetica Neue", Arial, sans-serif'
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.4286
  label:
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, var(--font-cjk-sans), "Helvetica Neue", Arial, sans-serif'
    fontSize: "12px"
    lineHeight: 1.3333
rounded:
  control: "2px"
  small: "4px"
  inset: "5px"
  table: "6px"
  blueprint: "6px"
  media: "8px"
  example-card: "7px"
  pill: "9999px"
spacing:
  compact: "4px"
  item: "8px"
  cluster: "12px"
  control: "16px"
  panel: "20px"
  gutter: "clamp(24px, 4vw, 72px)"
  gutter-mobile: "18px"
  section: "clamp(72px, 7vw, 118px)"
  section-mobile: "58px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "36px"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "36px"
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.control}"
    size: "36px"
  button-link:
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    height: "36px"
  asset-tab:
    backgroundColor: "transparent"
    textColor: "{colors.foreground-2}"
    padding: "12px 5px 11px"
    height: "77px"
  asset-tab-selected:
    backgroundColor: "color-mix(in srgb, oklch(0.875 0.148 116.5) 15%, oklch(0.985 0.002 257))"
    textColor: "{colors.primary-foreground}"
  workflow-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.inset}"
    height: "70px"
  mission-step:
    backgroundColor: "{colors.card-dark}"
    textColor: "{colors.foreground-dark}"
    rounded: "{rounded.small}"
    size: "34px"
  mission-step-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
  reuse-tab-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    height: "36px"
  figure-card:
    backgroundColor: "{colors.card-dark}"
    textColor: "{colors.foreground-dark}"
    rounded: "{rounded.table}"
  mission-document:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.blueprint}"
    padding: "clamp(18px, 3.3vw, 42px)"
  asset-panel:
    rounded: "{rounded.inset}"
  example-card:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.example-card}"
  input-search:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.small}"
    height: "48px"
  status-badge:
    rounded: "{rounded.pill}"
    typography: "{typography.label}"
    padding: "2px 10px"
  mission-cover:
    backgroundColor: "{colors.background-dark}"
    textColor: "{colors.foreground-dark}"
    rounded: "{rounded.blueprint}"
  closing-blueprint:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.inset}"
  hero-artwork:
    backgroundColor: "transparent"
    textColor: "{colors.primary-foreground}"
  start-drawing-node:
    backgroundColor: "{colors.card}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.small}"
    padding: "14px 16px"
  start-drawing-result:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.small}"
  navigation:
    backgroundColor: "{colors.background}"
    textColor: "{colors.primary-foreground}"
    height: "72px"
---

# Design System: Atlas public website

## Overview

**Creative North Star: "The Connected Exhibit"**

The public website presents Atlas with a bold editorial voice and precise, working product exhibits. Large, tightly set headings and generous light page surfaces establish a clear reading rhythm. Charcoal sections frame genuine Atlas artifacts like a gallery, with the organization’s lime and powder-blue identity carried through action, selection, ruled drafting sheets, plotted illustrations and reference connections. The visual vocabulary is drawn from the actual Atlas application’s public sign-in blueprint and preserves its technical character.

The exhibit translates the recognizable Atlas workspace into a public presentation. Editorial compositions are spacious and expressive, with functional Elabs controls. The homepage opens with a three-line ownership statement and a full-bleed animated drafting landscape inspired by the Atlas sign-in artwork. Its paper-toned planes, charcoal qualification chart and transparent edges live directly on the page ground. Moving routes connect people and AI to the shared asset and its referenced document, story and whiteboard views. A 32-second illustrated workflow film follows the hero, showing people and AI create shared work, publish and share assets, reuse them in a document and a branching story, update live references and retain ownership. The connected checkout workshop then makes the same lifecycle interactive with independent diagram and chart sources. One published diagram change flows through both live references, and a saved-view switch preserves revision 1. The expanded light asset library and secondary First Light camera qualification tour follow. The examples guide shares the same expanded asset galleries and groups 25 project authoring recipes into a searchable library with shareable links, step navigation and contextual setup returns. Guided setup provides workspace choices, ordered instructions, an example first asset and release/trust information. This system describes `website/` and imports semantic roles from the edition’s existing light and dark themes. The edition pack and authenticated workspace retain their own visual authority.

**Key Characteristics:**

- Light editorial sections and charcoal product galleries.
- Tight, heavy Inter Tight display typography paired with the Atlas system sans for everyday reading and controls.
- Lime actions, active views and source-reference paths, with muted blue, ruled grids, registration targets and plotted geometry as supporting brand material.
- An open drafting landscape with soft grid and lime glow in the opening, and the original sign-in blueprint in the closing sheet, with authentic product screenshots and cover images in the exhibits between them.
- Shared Elabs controls, readable captions and visually explicit selection.

## Colors

The cool-neutral surface ladder gives the distinctive neo-yellow/lime brand a clear stage in both light and dark sections. Preserve the canonical OKLCH values from the imported pack themes.

### Primary

- **Atlas lime** (`primary`): primary actions, selected tabs, selected exhibit edges and reference connections. Shared across light and dark themes.
- **Deep charcoal brand ink** (`primary-foreground`): text over lime and prominent headings on light surfaces.
- **Olive text rung** (`primary-text`): brand emphasis, supporting icons and semantic links on light backgrounds. `primary-text-dark` supplies the corresponding light lime text on charcoal.

### Secondary

- **Powder blue** (`powder-blue`, sourced from `--chart-2`): a supporting chart series and contrasting data accent, including the shorter/longer exposure comparison in the First Light story detour and comparative checkout replay evidence.
- **Pale blue interaction surface** (`accent`): hover treatment for outline and ghost controls. The charcoal section uses `accent-dark` for the same role.

### Tertiary

- **Status green** (`success`, `success-foreground`) and **status amber** (`warning`, `warning-foreground`): semantic row statuses from the Elabs Badge in the table preview.

### Neutral

- **Near-white paper** (`background`), **white plates** (`card`) and **cool mist** (`muted`): page, content panel and supporting sections respectively.
- **Slate ink** (`foreground`, `foreground-2`, `muted-foreground`): primary text, descriptions and captions respectively. The lighter neutral control fill is `secondary`.
- **Fine structure** (`border`, `border-strong`, `input`): quiet dividers, media boundaries and outline control edges. The Atlas hairline ink (`drafting-rule`, `drafting-rule-dark`, from `--hairline-ink-strong`) supplies the drafting sheet furniture.
- **Charcoal rail** (`sidebar`, `sidebar-hover`, `sidebar-border`): the examples workflow filter strip and states, with off-white `foreground-dark` text.
- **Charcoal exhibit ladder** (`background-dark`, `card-dark`, `muted-dark`, `secondary-dark`): gallery ground, media frames and raised control surfaces.
- **Exhibit ink ladder** (`foreground-dark`, `foreground-2-dark`, `muted-foreground-dark`): readable titles, descriptions and captions. `border-dark`, `border-strong-dark` and `input-dark` carry the matching boundaries.

### Named Rules

**The Semantic Plate Rule.** Use the same lime fill on both grounds with its deep charcoal foreground. Use the theme's text rung for brand-colored text on neutral surfaces.

**The Exhibit Ground Rule.** Switch the full theme for a charcoal exhibit section, including its surfaces, control states and ink. Keep the editorial default light.

**The Evidence and State Rule.** A change in a demonstration must have a visible data or artifact consequence and a textual state that communicates its meaning. Distinguish simulated output from genuine Atlas evidence, and keep revision availability, pin refresh and publication explicit.

## Typography

**Display Font:** Inter Tight Variable (Inter, system-ui, sans-serif fallbacks).

**Body Font:** Atlas neutral system sans (system-ui, -apple-system, Segoe UI, Roboto, locale CJK fallbacks, Helvetica Neue, Arial, sans-serif).

**Character:** The display face makes the narrative feel confident and compact. Familiar system text lets examples and controls read naturally. Sentence case dominates the hierarchy.

### Hierarchy

- **Display** (760, fluid 3.65–6.65rem, .985 line height, -.045em tracking): the bold three-line ownership statement. At 1180px and below it uses a 3.8–5.5rem fluid size. At 620px and below it uses a 2.65–4.3rem fluid size with 1.01 leading and natural final-line wrapping. Other statement sections use similarly large, tight type.
- **Headline** (740, fluid 2.3–4rem, 1.04 line height): major sections. Mobile section headings settle at 2.35rem.
- **Title** (730, fluid 1.6–2.6rem, 1.08 line height): asset-library detail heading. Gallery and exhibit titles use nearby weights and scales. Small content titles use 19–23px at 700.
- **Lead** (fluid 1.1–1.25rem, 1.6 line height): introductory explanatory copy. The opening description is capped at 505px on desktop, with 1.58 leading, and uses 17px text on phones. Section descriptions have an 800px maximum.
- **Body** (16px, 1.55 line height): editorial reading. Compact exhibit explanations use 14–15px, and secondary descriptions use the foreground ladder.
- **Control and label** (14px and 12px, respectively): compact navigation through work and captions. Figure labels often carry 650 weight. Small status badges and captions maintain a readable 12px size.

### Named Rules

**The Display and Interface Rule.** Reserve Inter Tight's heavy and compact treatment for display statements and headings, while regular reading, labels and shared controls use Atlas neutral sans. The primary opening action echoes display typography at 17px and 710 weight.

## Layout

The website aligns sections to a shared 1540px maximum-width container with fluid 24–72px gutters. Full-bleed background bands sit outside this content boundary. The editorial spacing rhythm is generous (72–118px section padding), with denser 8–26px gaps inside an exhibit. Alignment and fine rules carry the page from one composition to the next.

The opening is one open editorial scene. The ownership message occupies up to half the content container and the drafting landscape extends into the right edge, with a desktop art width of up to 70vw or 1080px. The page-height hero centers the content with a fluid 730–940px minimum height and 80–116px vertical padding. The overlapping illustration has feathered left and right edges, preserving a quiet reading area for the oversized statement, description, actions and trust line. The selected chart, contributor nodes, independently editable assets and reuse views form the focal composition. The illustrated workflow film follows the hero as a charcoal band framing a light drafting-paper stage with chapter copy on the left and synchronized artwork on the right. The stage has a fluid 390–540px minimum height on desktop and a compact playback rail with chapter navigation. The following dark checkout workshop uses a four-step route and an immediate comparison of the source diagram with its document and story placements, followed by two independent source cards and designed report and story panels. The comparison uses three columns on desktop and compact stacked rows below 620px. The expanded light asset library uses an eight-column icon index above large, inspectable asset demonstrations with compact choice and copy-source controls. First Light follows the gallery as a secondary tour, using a 320–480px mission cover and a five-step progress route, a focused stage pairing a narrow instructional guide with the active artifact canvas, and distinct story scenes and detours. The mission guide is sticky on desktop and its report stacks inside narrower containers. The closing lime drafting sheet pairs actions with the original sign-in blueprint. The examples guide combines search and type selection, workflows and a project-grouped gallery. The setup guide combines a ruled diagram, explicit workspace choices, navigable instructions, team deployment and release/trust information.

- **1120px and below:** Tighten internal exhibit gaps. Asset index becomes four columns. Examples workflow tiles compress at 1100px.
- **1100px and below:** replace the desktop links and actions with disclosed mobile navigation, using a 64px bar until the phone breakpoint.
- **1180px and below:** stack the ownership message and full-width drafting landscape in reading order, using 70px top padding, 45px bottom padding and a 26px gap.
- **850px and below:** stack the closing sheet with its blueprint below the actions. Stack mission instructions and the selected artifact canvas. The asset plate stacks and examples workflow tiles and gallery become two columns. Example detail stacks.
- **760px and below:** stack the film caption and artwork, retaining playback and chapter controls. Stack checkout instruction and artifact columns and preserve the shared revision and document/story view controls.
- **480px and below:** stack the two checkout source cards and keep live/saved switch targets at least 44px high.
- **810px and below:** stack the guided setup hero, deployment choices and instruction workbench; retain the link paths and copyable content.
- **700px and below within the board:** stack the chart, payload illustration and decision note. The document spread stacks within an 850px container.
- **620px and below:** use 18px gutters and a 60px header. The opening uses 46px top padding, 34px bottom padding and a 32px gap. Both actions stack and span the content width. The drafting landscape switches to a compact drawing with legible contributor, asset and reference labels, on the same neutral page ground. Standalone diagram and illustration previews move into a row below the chart. The mission cover stacks its image above the readable headline and actions. The five lifecycle steps remain in a compact route with clear labels. The asset index uses four columns over two rows. Example cards use a compact image-and-text row in one column, and the example dialog fills the viewport with a fixed header and footer, plus a scrollable body. Closing actions stack at full width; at 520px the setup route compacts its hero and diagram and stacks instruction-list markers above text and the expected-asset illustration below its label. At 560px and below the architecture detail of the original drawing replaces the full blueprint image.

## Elevation & Depth

Large contrasts in ground tone organize the page. Inside an exhibit, card fills and one-pixel hairlines create clear edges. Imagery supplies the depth and focal points. Selection adds a lime edge with a secondary one-pixel ring, while restrained ambient shadows lift a few functional controls or framed demonstrations.

### Shadow Vocabulary

- **Opening artwork planes:** offset ink shapes at 5–12px with 5.5–9% opacity create local depth beneath individual assets.
- **Image expansion control:** `0 2px 10px color-mix(in srgb, var(--site-ink) 13%, transparent)`.
- **Board decision note:** `4px 5px 0 color-mix(in srgb,var(--primary) 32%,transparent)`.
- **Selected artifact:** semantic lime edge and explicit selected state.

### Named Rules

**The Hairline Frame Rule.** Use a one-pixel semantic border and surface tone to establish the edge of a framed exhibit. Give the opening artwork transparent margins, layered paper planes and fine local depth. Reserve diffuse elevation for the preview expansion control.

## Shapes

Precise geometry carries the brand. The base theme has a 4px radius and derived 2px control radius. Media frames use 4–8px radii, and status badges are pills. Thin rules, plotted grids and registration targets echo the Atlas sign-in drawing and Home sheet. The desktop opening uses 20-unit plotted lines with heavier 100-unit divisions, a softly radial-masked grid, fine plotter marks and individual angled asset planes. Its transparent outer edges and focal lime glow merge into the page. The First Light tour uses a 6px cover and rounded square heat-grid cells, compact artifact frames and a dotted whiteboard surface. Drafting furniture remains subordinate to reading and controls.

## Components

### Buttons

Use the published Elabs Button and its default, outline, secondary, ghost and link variants. Default controls are 36px tall with a derived 2px radius, 16px horizontal padding and 14px medium text. Primary controls use the lime plate. Outline controls use the local theme's background, foreground and input edge, with a pale blue or dark blue hover. A secondary icon button overlays media to expand the image. Link actions are text-led with inline SVG icons and underline on hover. The opening actions use 56px height and 21px horizontal padding, reduced to 51px height and full width on phones. The image expand controls and key tour and dialog actions use at least 44px height. The closing CTA places a charcoal primary action on the lime band.

Use the shared compound focus ring (2px brand ring plus 1px contrast contour) and library motion. Buttons use the 160ms fast shared transition, scale to .98 on press and fade to 50% opacity when disabled. Honor reduced-motion preferences.

### Chips

Use the library's Badge for status, including the outlined development label and green/amber table status. Small linked asset uses are rectangular 4px outline controls, while informational uses sit on muted 4px chips. State pills carry an actual status or category.

### Cards / Containers

Media and exhibit cards use compact radii, clipped imagery, semantic ground and one-pixel strong edges. A caption names the artifact and its origin. Primary artifact views use `object-fit: contain`, while the First Light concept cover uses `cover`. Real evidence and original previews retain their proportions and are inspectable in the shared Dialog. Generated cover and website simulation imagery carry explicit origin descriptions.

### Navigation

The sticky navigation uses the near-white ground, a fine bottom rule and one 72px row in which every item shares a 40px box and a single centre line. On the left is the workspace sign-in page's lockup: the Atlas mark (32px, optically nudged so its circle, not its lime selection square, sits on the centre line), a 22px hairline and the Inter Tight wordmark at 22px/700. The four primary links sit centred in the remaining space in Atlas neutral sans at 15px/500 with a quiet hover tint; the current page is 600 weight with a 2px lime-text underline. On the right are GitHub and a single-line outline workspace sign-in link carrying a muted "Invite only" tag and an arrow; no header item is two lines tall. From 1260px down the links tighten and GitHub becomes an icon with an accessible label. At 1100px and below the links and actions move into a disclosed vertical menu behind an icon trigger. Keep the original Atlas mark and its construction detail intact. The hero’s primary action and the How it works navigation link lead to the film at `#how-it-works`. Public tour navigation leads directly to the interactive workshop at `#live-workflow`.

### Drafting sheets and blueprint illustrations

Use the reusable DraftingSheet treatment around editorial and exhibit margins. Dot-grid ink is translucent and uses the local theme’s hairline role, with a reduced or masked grid near reading and interaction. The light opening uses an open, full-bleed drawing on the near-white page. `website/src/HeroLandscape.tsx` composes an SVG landscape with fading graph paper, local radial lime glow, plotted orthogonal contribution and reference paths, and angled asset planes. A dominant charcoal shared chart presents the completed First Light heat map with lime cells, square selection handles and a pointer. Separate source, architecture and exploded payload drawings convey independently editable assets. The document, story and whiteboard planes carry recognizable embedded chart views. The outer scenery gently fades toward transparency at both edges. At 620px and below, `LivingAssetDiagram.tsx` supplies a compact alternate composition with a gentle local wash. An unboxed caption and quiet 44px Elabs icon button explain reuse and pause or resume the motion, while the visual retains its complete data in every phase. The illustrated workflow film next establishes the complete lifecycle. Its links lead to the interactive checkout workflow, which makes the source-to-reference relationship directly inspectable before the asset library and First Light mission.

The closing sheet uses the authentic sign-in drawing exported as `atlas-blueprint.svg` from the public canonical `https://atlas.elabs-ai.com/sign-in` page, with a mobile detail of the same architecture supplied by `atlas-blueprint-detail.svg`. Its dark drawing ink sits on lime grid paper.

### Illustrated workflow film

The charcoal `WorkflowFilm` section at `#how-it-works` establishes the lifecycle before visitors enter the interactive checkout workshop. A generous light drafting-paper stage pairs concise chapter copy with large, synchronized illustrations of a fictional checkout project. The art uses the native checkout diagram and chart captures alongside authored prompt, document, story and reference compositions. Five chapters form a single 32-second sequence.

- **0–6s — Create.** A person and AI create two editable shared assets, the routing diagram and the recovery chart.
- **6–12s — Publish and share.** Place the sources in an owned workspace and make them available to authorized collaborators.
- **12–20s — Reuse and present.** Reference the independent sources in a designed report and a story with a detour.
- **20–27s — Update.** Publish the backup route in the source diagram and show the change in both live references. Saved views retain their pinned revision.
- **27–32s — Own.** End with the shared assets, their history and the freedom to use compatible AI assistants.

Artwork progression resolves from a shared playback time so scrubbing and chapter selection show the same state as continuous playback. A visible time rail provides play, pause, replay and seek controls, with five labeled chapter jumps. Playback is silent, starts when the stage is visible and suspends outside the viewport or in a hidden browser tab. Reduced motion starts with the static illustration and permits user-initiated playback. A readable workflow transcript remains available through a disclosure. Final links lead to the interactive checkout and examples guide. The film illustrates product concepts using local assets and fictional data.

### Connected checkout workflow

The charcoal `LiveWorkflow` exhibit opens at `#live-workflow`, with a clear heading, a jump-to-update action, a four-step guide and completion state and one primary progression control. Two native Atlas source assets show the routing diagram and fictional checkout-recovery replay chart as separate objects, with source-download actions. The diagram uses two same-crop native Atlas captures: revision 1 with one processor, revision 2 with the lime backup processor and emphasized timeout route. The document and story use the same source revision in their live or saved placement views. A three-way comparison of source, document figure and story diagram scene shows the update together; each shows an explicit resolved revision and the affected route. The designed report embeds the chart and diagram; the three-scene briefing supports direct navigation and two optional routing/evidence detours with return focus. The primary completion action exposes a copyable project prompt and guided setup. Live and saved publication states are deliberate controls, not a claim that a previously published snapshot mutates. The entire authoring, publication and reference interaction is a website simulation backed by native artwork and fictional data. Actual permission, publication and workspace persistence require Atlas.

### First Light mission tour

The First Light tour offers Build, Publish, Reuse, Share and Update stages. Each advances from a clear task explanation and one primary control to the corresponding artifact and state. The heat grid presents six exposure settings and five temperatures from the released fictional dataset, with 24 completed runs in v1 and all 30 in v2. Every embedded chart is rendered from the same source model. The report and board place a genuine Atlas payload illustration beside the chart and task-specific recommendation. The story combines large narrative scenes with optional exposure comparison and camera-engineering detours, preserving the main route when returning. A source-data disclosure exposes the sample chart data and an example link opens the original Atlas recipe. The connected asset tabs show source chart, report, story and approved whiteboard placement. Publishing v2 refreshes the approved board placement and signals the available revision in report and story; updating their drafts changes the local pins before a separate publication. The shared demo link opens the provisional or qualified example without sign-in. The generated cover and live simulated output previews are identified separately from the genuine Atlas artifact evidence.

### Expanded asset library

On the light asset index, eight icon-and-label tabs align across fine rules with a subtle lime wash and olive underline for selection. The expanded gallery appears on the homepage and `/examples/`; choose a diagram family or chart analytical question, inspect the selected large artifact with its evidence label, and use precise copyable prompts, YAML downloads and enlargement where applicable. The expanded eight-type asset index previews nine diagram examples (15 native viewer captures and ten editable YAML sources), 47 chart examples across eight analytical questions, three document layouts, three interactive stories and three standalone-table concepts with named views, search, sorting and sample CSV downloads. Chart evidence distinguishes 38 native rc.5 ChartSheet renders, one component-only map preview, and eight native current-development renders (flow, network, driver tree, hierarchy, scale, table with small charts, donut and standard key-figure tiles). The latter eight are labeled separately from the deployed release. The native diagram examples cover architecture and its technical/visual lenses and walkthrough, sequence, process, data model, tree, capability map, catalog-backed cloud architecture, reusable component and paired checkout revision. The chart gallery preserves original native render captures and uses explicit capability-status labeling. The document and story experiences are designed site simulations with referenced data, selectable scenes and optional detours; genuine app reader and presenter evidence is linked. Table controls and CSV downloads operate on fictional concept rows. Preserve compact connection actions and the release boundary. Illustrations, whiteboards and images retain their focused native media previews.

### Examples guide

Below the expanded asset library, the discovery panel joins labeled search and type controls (48px height, 4px corners) with a dark four-choice workflow strip. The selected choice uses lime fill and dark ink. Results are grouped by project until filtered, with wider desktop featured cards and full-width mobile feature previews. Each featured entry point has a workflow action. Secondary cards contain authentic previews on desktop and use compact, aspect-preserving thumbnails and text rows on phones. Tables has a separate labeled development concept link. A shared Dialog displays a dark preview region with available views, and a light editable-looking read-only prompt area with prerequisites. The dialog body scrolls independently of header and footer. Mobile prompts cap their height relative to the viewport. The output view supports enlargement with scroll, the rail recipe includes a checkpoint range input and downloadable sample CSV, and the workflow navigation names previous and next recipes. Persistent copy prompt and copy link actions supply explicit status feedback and support manual copying if clipboard access fails. Setup retains the selected recipe in its return URL.

### Guided setup

A light drafting-paper hero explains the three steps using rectangular, fine-rule nodes with familiar Lucide icons and an olive connector. The outcome node uses the lime plate. The first content section presents local, team and hosted demo choices with explicit scope labels. The instruction workbench uses a white card ground with a slim navigation rail and clear section anchors. Copy controls sit beneath read-only command or prompt text, with visible selected/copied feedback; configuration examples switch to charcoal. A simple linear Source → Process → Result diagram illustrates the expected asset. Release limitations and permissions use readable bordered text panels, genuine source links and a distinct path for team deployment.

### Motion and depth

The opening landscape animates glowing dashed input and output route traces, moving signals, contributor and source emphasis, staggered chart-row highlights, focused selection, slight exploded payload motion and reference-plane movement in an eight-second sequence. Route traces travel over 1.65-second loops, with incoming and outgoing emphasis coordinated across the longer cycle. The icon control pauses or resumes the complete sequence. Reduced motion keeps the full drawing legible with no animated signals, trace movement or plane motion and hides the motion control. On supporting desktops wider than 1180px, the artwork translates 0–22px over the first 560px of scroll. The primary action arrow moves 4px on hover over 240ms. The film’s five chapters use a shared 32-second playback clock. Drawing, route traces, document and story changes, and reference emphasis resolve from that time. Playback pauses when the stage leaves view or the browser tab is hidden. Reduced motion begins with a static scene, and the playback rail and transcript support reading at the visitor’s own pace. The checkout live-source update uses a 950ms local emphasis animation across the updated native diagram instances; the saved view stays explicit and reduced motion removes the emphasis. Mission guidance enters over 300ms, the selected output pane over 250ms, and the chart creation entrance lasts 450ms with staggered rows. The final qualification row enters over 600ms. The current/completed lifecycle route and reference states use explicit labels and semantic color. Story detours use separate scene transitions. Example imagery and controls use restrained hover and focus states. Under reduced motion the artifact and state remain visible without spatial animation.

## Do's and Don'ts

### Do:

- **Do** reuse the Elabs component library and edition theme variables for controls, semantic colors and keyboard focus.
- **Do** use actual Atlas artifacts and original project imagery to demonstrate the product, with captions and expand controls where appropriate.
- **Do** preserve the full light/dark role ladder, sentence-case hierarchy, and readable text within each section.
- **Do** use the Atlas drafting-sheet edge, ruler ticks, orthogonal connections and registration marks to frame relevant explanatory drawings.
- **Do** contain authored evidence within its frame and allow intentional cropping on cinematic covers.
- **Do** keep interactivity clear with selected states, meaningful status labels and reduced-motion support.

### Don't:

- **Don't** replace the Atlas mark or substitute an unrelated accent palette for the edition's lime, blue and cool-neutral roles.
- **Don't** flatten both themes into a single set of foreground and surface values.
- **Don't** introduce large orbital-ring ornaments or imply that decorative selection handles on printed drawings can be manipulated.
- **Don't** crop substantive diagrams or documents merely to fill a preview frame.
- **Don't** hide focus indication on interactive exhibits, image previews or controls.
