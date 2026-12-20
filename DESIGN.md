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
    fontSize: "clamp(3.1rem, 4.65vw, 4.65rem)"
    fontWeight: 750
    lineHeight: 1.025
    letterSpacing: "-0.038em"
  display-mobile:
    fontFamily: "Inter Tight Variable, Inter, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 10.5vw, 3.55rem)"
    fontWeight: 750
    lineHeight: 1.055
    letterSpacing: "-0.038em"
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
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.blueprint}"
    padding: "19px 24px 22px"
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
    height: "76px"
---

# Design System: Atlas public website

## Overview

**Creative North Star: "The Connected Exhibit"**

The public website presents Atlas with a bold editorial voice and precise, working product exhibits. Large, tightly set headings and generous light page surfaces establish a clear reading rhythm. Charcoal sections frame genuine Atlas artifacts like a gallery, with the organization’s lime and powder-blue identity carried through action, selection, ruled drafting sheets, plotted illustrations and reference connections. The visual vocabulary is drawn from the actual Atlas application’s public sign-in blueprint and preserves its technical character.

The exhibit translates the recognizable Atlas workspace into a public presentation. Editorial compositions are spacious and expressive, with functional Elabs controls. The homepage opens with an ownership statement and a large animated blueprint inspired by the Atlas sign-in artwork. The drawing illustrates people and AI contributing to a reusable asset library. First Light, a guided mission qualification, leads from an illustrated project cover through chart creation, publication, connected report, story and board previews, sharing and a governed source update. A focused selection of three authentic examples follows, then a light indexed asset library. The examples guide groups real Atlas project artifacts and authoring prompts into a searchable library with shareable links, step navigation and contextual setup returns. Guided setup provides workspace choices, ordered instructions, an example first asset and release/trust information. This system describes `website/` and imports semantic roles from the edition’s existing light and dark themes. The edition pack and authenticated workspace retain their own visual authority.

**Key Characteristics:**

- Light editorial sections and charcoal product galleries.
- Tight, heavy Inter Tight display typography paired with the Atlas system sans for everyday reading and controls.
- Lime actions, active views and source-reference paths, with muted blue, ruled grids, registration targets and plotted geometry as supporting brand material.
- A living lime blueprint in the opening and the original sign-in blueprint in the closing sheet, with authentic product screenshots and cover images in the exhibits between them.
- Shared Elabs controls, readable captions and visually explicit selection.

## Colors

The cool-neutral surface ladder gives the distinctive neo-yellow/lime brand a clear stage in both light and dark sections. Preserve the canonical OKLCH values from the imported pack themes.

### Primary

- **Atlas lime** (`primary`): primary actions, selected tabs, selected exhibit edges and reference connections. Shared across light and dark themes.
- **Deep charcoal brand ink** (`primary-foreground`): text over lime and prominent headings on light surfaces.
- **Olive text rung** (`primary-text`): brand emphasis, supporting icons and semantic links on light backgrounds. `primary-text-dark` supplies the corresponding light lime text on charcoal.

### Secondary

- **Powder blue** (`powder-blue`, sourced from `--chart-2`): a supporting chart series and contrasting data accent, including the shorter/longer exposure comparison in the story detour.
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

- **Display** (750, fluid 3.1–4.65rem, 1.025 line height, -.038em tracking): the two-line ownership statement. At 1050px and below it uses a 3.4–4.55rem fluid size. At 620px and below it uses a 2.5–3.55rem fluid size with 1.055 leading, settling at 35px for the smallest phones. Other statement sections use similarly large, tight type.
- **Headline** (740, fluid 2.3–4rem, 1.04 line height): major sections. Mobile section headings settle at 2.35rem.
- **Title** (730, fluid 1.6–2.6rem, 1.08 line height): asset-library detail heading. Gallery and exhibit titles use nearby weights and scales. Small content titles use 19–23px at 700.
- **Lead** (fluid 1.1–1.25rem, 1.6 line height): introductory explanatory copy. The opening description is capped at 510px on desktop and uses 17px text with 1.58 leading on phones. Section descriptions have an 800px maximum.
- **Body** (16px, 1.55 line height): editorial reading. Compact exhibit explanations use 14–15px, and secondary descriptions use the foreground ladder.
- **Control and label** (14px and 12px, respectively): compact navigation through work and captions. Figure labels often carry 650 weight. Small status badges and captions maintain a readable 12px size.

### Named Rules

**The Display and Interface Rule.** Reserve Inter Tight's heavy and compact treatment for display statements and headings, while regular reading, labels and shared controls use Atlas neutral sans. The primary opening action echoes display typography at 17px and 710 weight.

## Layout

The website aligns sections to a shared 1540px maximum-width container with fluid 24–72px gutters. Full-bleed background bands sit outside this content boundary. The editorial spacing rhythm is generous (72–118px section padding), with denser 8–26px gaps inside an exhibit. Alignment and fine rules carry the page from one composition to the next.

The opening is a spacious two-column editorial composition, with a .92:1.12 column split, a 44–80px gap and 82–122px vertical padding. The left column holds the ownership headline, description, actions and trust line. The right column presents a living lime blueprint with a selected chart, contributor nodes, independently editable assets and reuse views. The following dark First Light tour uses a 320–480px mission cover, a five-step progress route, and a focused stage pairing a narrow instructional guide with the active, larger artifact canvas. The guide is sticky on desktop. The responsive report becomes a two-page spread within a sufficiently wide canvas and a stacked page sequence in narrower containers. Story scenes and detours use distinct compositions, with the presenter controls beneath the scene. The curated featured examples use a wide chart-and-copy composition and two subsequent story/document articles. The light asset library uses an eight-column icon index above a large media-and-description plate. The closing lime drafting sheet pairs actions with the original sign-in blueprint. The examples guide combines search and type selection, workflows and a project-grouped gallery. The setup guide combines a ruled diagram, explicit workspace choices, navigable instructions, team deployment and release/trust information.

- **1120px and below:** Tighten internal exhibit gaps. Asset index becomes four columns. Examples workflow tiles compress at 1100px.
- **1100px and below:** replace the desktop links and actions with disclosed mobile navigation, using a 64px bar until the phone breakpoint.
- **1050px and below:** stack the ownership message and living blueprint in reading order, using 64px top padding, 60px bottom padding and a 40px gap.
- **850px and below:** stack the closing sheet with its blueprint below the actions. Stack mission instructions and the selected artifact canvas. The asset plate stacks and examples workflow tiles and gallery become two columns. Example detail stacks.
- **810px and below:** stack the guided setup hero, deployment choices and instruction workbench; retain the link paths and copyable content.
- **700px and below within the board:** stack the chart, payload illustration and decision note. The document spread stacks within an 850px container.
- **620px and below:** use 18px gutters and a 60px header. The opening uses 48px top padding, 40px bottom padding and a 36px grid gap. Both actions stack and span the content width. The living blueprint switches to a compact drawing with legible contributor, asset and reference labels. Standalone diagram and illustration previews move into a row below the chart. The mission cover stacks its image above the readable headline and actions. The five lifecycle steps remain in a compact route with clear labels. The asset index uses four columns over two rows. Example cards use a compact image-and-text row in one column, and the example dialog fills the viewport with a fixed header and footer, plus a scrollable body. Closing actions stack at full width; at 520px the setup route compacts its hero and diagram and stacks instruction-list markers above text and the expected-asset illustration below its label. At 560px and below the architecture detail of the original drawing replaces the full blueprint image.

## Elevation & Depth

Large contrasts in ground tone organize the page. Inside an exhibit, card fills and one-pixel hairlines create clear edges. Imagery supplies the depth and focal points. Selection adds a lime edge with a secondary one-pixel ring, while restrained ambient shadows lift a few functional controls or framed demonstrations.

### Shadow Vocabulary

- **Opening artwork:** `0 18px 40px color-mix(in srgb, var(--primary-foreground) 10%, transparent)`.
- **Image expansion control:** `0 2px 10px color-mix(in srgb, var(--site-ink) 13%, transparent)`.
- **Board decision note:** `4px 5px 0 color-mix(in srgb,var(--primary) 32%,transparent)`.
- **Selected artifact:** semantic lime edge and explicit selected state.

### Named Rules

**The Hairline Frame Rule.** Use a one-pixel semantic border and surface tone to establish the edge of an exhibit. Reserve diffuse elevation for the opening artwork and preview expansion control.

## Shapes

Precise geometry carries the brand. The base theme has a 4px radius and derived 2px control radius. Media frames use 4–8px radii, and status badges are pills. Thin rules, plotted grids and registration targets echo the Atlas sign-in drawing and Home sheet. The opening uses 12px grid lines with heavier 60px divisions, a 6px frame and fine plotter marks. The First Light tour uses a 6px cover and rounded square heat-grid cells, compact artifact frames and a dotted whiteboard surface. Drafting furniture remains subordinate to reading and controls.

## Components

### Buttons

Use the published Elabs Button and its default, outline, secondary, ghost and link variants. Default controls are 36px tall with a derived 2px radius, 16px horizontal padding and 14px medium text. Primary controls use the lime plate. Outline controls use the local theme's background, foreground and input edge, with a pale blue or dark blue hover. A secondary icon button overlays media to expand the image. Link actions are text-led with inline SVG icons and underline on hover. The opening actions use 54px height and 21px horizontal padding, reduced to 51px height and full width on phones. The image expand controls and key tour and dialog actions use at least 44px height. The closing CTA places a charcoal primary action on the lime band.

Use the shared compound focus ring (2px brand ring plus 1px contrast contour) and library motion. Buttons use the 160ms fast shared transition, scale to .98 on press and fade to 50% opacity when disabled. Honor reduced-motion preferences.

### Chips

Use the library's Badge for status, including the outlined development label and green/amber table status. Small linked asset uses are rectangular 4px outline controls, while informational uses sit on muted 4px chips. State pills carry an actual status or category.

### Cards / Containers

Media and exhibit cards use compact radii, clipped imagery, semantic ground and one-pixel strong edges. A caption names the artifact and its origin. Primary artifact views use `object-fit: contain`, while the First Light concept cover uses `cover`. Real evidence and original previews retain their proportions and are inspectable in the shared Dialog. Generated cover and website simulation imagery carry explicit origin descriptions.

### Navigation

The sticky navigation uses the near-white ground, Atlas mark and close-set Atlas wordmark, a fine bottom rule and a restrained row of links. The desktop bar is 76px tall, with the mark on the left, the primary links centered, and GitHub plus an outline workspace sign-in link labeled invitation-only on the right. Mobile replaces the desktop links with an icon menu trigger and a disclosed vertical navigation. Keep the original Atlas mark and its construction detail intact.

### Drafting sheets and blueprint illustrations

Use the reusable DraftingSheet treatment around editorial and exhibit margins. Dot-grid ink is translucent and uses the local theme’s hairline role, with a reduced or masked grid near reading and interaction. The light opening uses open paper with fine plotter marks around one lime drawing. `website/src/LivingAssetDiagram.tsx` composes a sign-in-inspired SVG with contributor nodes, orthogonal input and output paths, a dashed workspace boundary, and a dominant charcoal chart with lime bars, square selection handles and a pointer. Separate diagram and illustration previews convey the breadth of independently editable assets. The document, story and whiteboard previews contain recognizable forms of the same chart. The compact drawing at 620px and below has its own geometry. A caption explains the illustrated reuse, and an Elabs icon button pauses or plays motion. The drawing provides a conceptual overview with fixed sample values. The First Light tour in the next section supplies a complete mission, including chart authoring, publication, reuse, sharing and a new result.

The closing sheet uses the authentic sign-in drawing exported as `atlas-blueprint.svg` from the public canonical `https://atlas.elabs-ai.com/sign-in` page, with a mobile detail of the same architecture supplied by `atlas-blueprint-detail.svg`. Its dark drawing ink sits on lime grid paper.

### First Light mission tour

The First Light tour offers Build, Publish, Reuse, Share and Update stages. Each advances from a clear task explanation and one primary control to the corresponding artifact and state. The heat grid presents six exposure settings and five temperatures from the released fictional dataset, with 24 completed runs in v1 and all 30 in v2. Every embedded chart is rendered from the same source model. The report and board place a genuine Atlas payload illustration beside the chart and task-specific recommendation. The story combines large narrative scenes with optional exposure comparison and camera-engineering detours, preserving the main route when returning. A source-data disclosure exposes the sample chart data and an example link opens the original Atlas recipe. The connected asset tabs show source chart, report, story and approved whiteboard placement. Publishing v2 refreshes the approved board placement and signals the available revision in report and story; updating their drafts changes the local pins before a separate publication. The shared demo link opens the provisional or qualified example without sign-in. The generated cover and live simulated output previews are identified separately from the genuine Atlas artifact evidence.

### Asset library and featured examples

On the light asset index, eight icon-and-label tabs align across fine horizontal rules, using a subtle 15% lime wash, 3px olive underline and darker selected text. Compact default/outline Buttons select a small curated set of examples with a 44px minimum height. The diagrams lead with the First Light architecture, charts feature distinct chart forms, and stories lead with native scene layouts. The table concept uses the complete qualification dataset with three result filters, sortable numerical columns and a scrollable table, clearly labeled in development. Preserve concise connection links and exact recipe links. The preceding `FeaturedExamples` section gives the repair-time waterfall a large focal plate and follows with two equally weighted story and connected-document examples, each with an inspectable image and matching recipe action.

### Examples guide

The discovery panel joins labeled search and type controls (48px height, 4px corners) with a dark four-choice workflow strip. The selected choice uses lime fill and dark ink. Results are grouped by project until filtered, with wider desktop featured cards and full-width mobile feature previews. Each featured entry point has a workflow action. Secondary cards contain authentic previews on desktop and use compact, aspect-preserving thumbnails and text rows on phones. Tables has a separate labeled development concept link. A shared Dialog displays a dark preview region with available views, and a light editable-looking read-only prompt area with prerequisites. The dialog body scrolls independently of header and footer. Mobile prompts cap their height relative to the viewport. The output view supports enlargement with scroll, the rail recipe includes a checkpoint range input and downloadable sample CSV, and the workflow navigation names previous and next recipes. Persistent copy prompt and copy link actions supply explicit status feedback and support manual copying if clipboard access fails. Setup retains the selected recipe in its return URL.

### Guided setup

A light drafting-paper hero explains the three steps using rectangular, fine-rule nodes with familiar Lucide icons and an olive connector. The outcome node uses the lime plate. The first content section presents local, team and hosted demo choices with explicit scope labels. The instruction workbench uses a white card ground with a slim navigation rail and clear section anchors. Copy controls sit beneath read-only command or prompt text, with visible selected/copied feedback; configuration examples switch to charcoal. A simple linear Source → Process → Result diagram illustrates the expected asset. Release limitations and permissions use readable bordered text panels, genuine source links and a distinct path for team deployment.

### Motion and depth

The opening blueprint animates incoming contribution routes, the chart selection and outgoing reuse routes in a staggered 5.8s cycle. The icon control pauses or resumes the sequence, and reduced motion preserves the labeled diagram without moving particles. On supported desktops wider than 1050px the blueprint translates 0–13px over the first 520px of scroll. The primary action arrow moves 4px on hover over 240ms. Mission guidance enters over 300ms, the selected output pane over 250ms, and the chart creation entrance lasts 450ms with staggered rows. The final qualification row enters over 600ms. The current/completed lifecycle route and reference states use explicit labels and semantic color. Story detours use separate scene transitions. Example imagery and controls use restrained hover and focus states. Under reduced motion the artifact and state remain visible without spatial animation.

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
