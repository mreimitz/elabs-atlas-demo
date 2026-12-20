# Atlas public website

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Standalone React website using the published Elabs component library (`@elabs-ai/components-*`), Atlas's neutral theme and brand identity, and a static Vite build with prerendered content for all three public routes. It lives in this edition repository and is deployable separately from the hosted Atlas workspace. The public showcase runs without an account or backend.

## Users

Technical and business knowledge workers are equally important. Architects, engineering and product teams explain systems and maintain shared technical knowledge. Consultants, business teams and other collaborators make decisions, communicate evidence, create documents and present stories. Both can work with their chosen AI assistants and with one another. First-time visitors have no assumed knowledge of Atlas.

## Product Purpose

Atlas is an open-source, self-hosted workspace where people and AI assistants create, edit, share, review and publish diagrams, charts, illustrations, whiteboards, documents and stories. Standalone tables are shown as a clearly identified development preview. Assets are durable, reusable, governed by their owners, and consistently styled in the organization's design. The public website should establish what Atlas is and why it matters within seconds, let visitors explore convincing examples without signing in, and lead them to the source code and self-hosting instructions.

## Positioning

- Assets belong to their owners and live independently of any single AI client, harness or model. Several MCP-connected agents and people can contribute to the same shared asset using their permissions. Atlas itself does not call a model or require a model API key.
- A person or assistant describes content using structured source (YAML or Markdown where applicable), and Atlas renders the layout and design. People can also author visually.
- Standalone assets are independently shared, governed and reusable. Diagrams, charts, illustrations, documents, whiteboards and stories can be linked or, where supported, embedded as figures or scenes. A reusable reference reduces duplicated work and helps teams maintain authoritative assets. Publication makes an approved revision available to authorized references. Live views follow the latest readable source. Saved document and story views preserve their recorded approved revision until an authorized editor refreshes the pins and publishes the affected asset. Whiteboard tiles can show the approved or the latest readable revision, depending on the chosen mode.
- Shared folders, private drafts, review, approved publication, access control and version history make the workspace suitable for collaboratively maintained knowledge.
- The organization pack supplies consistent themes, typography, document and story design, logos, catalog and starters. Atlas is Apache 2.0 licensed and supports self-hosting.

## Operating Context

Atlas is a browser app. The existing edition runs a released Atlas container at `https://atlas.elabs-ai.com` and uses invitation-based sign-in. The actual public sign-in page at `https://atlas.elabs-ai.com/sign-in` informs the public website’s drafting-sheet identity. The separate static public site provides a homepage, an examples guide at `/examples/`, and guided setup at `/get-started/`. Directly after the hero, the homepage’s 32-second illustrated workflow film (`#how-it-works`) introduces Create, Publish and share, Reuse and present, Update, and Own. It shows people and compatible AI assistants working on owned assets, including a live diagram change that reaches its document and story placements. The film is silent, self-contained, seekable and illustrated with native Atlas checkout captures. Its chapter controls and transcript let visitors follow the workflow at their own pace. The interactive checkout workshop (`#live-workflow`) then follows the same fictional project in detail: create and publish a diagram and chart, reference each source in a designed document and story, and add a backup route once to the existing diagram. The source, live document figure and live story scene show the changed route together; the saved-view switch exposes the earlier pinned revision. The story includes routing and outage-evidence detours. The expanded eight-type library follows the checkout workshop and also appears on the examples route. The secondary First Light tour (`#shared-asset`) shows the camera qualification project, chart creation, publication, report/story/whiteboard reuse, sharing, pin refreshing and separate publication. The examples guide retains 25 searchable, shareable project recipes, including released material and First Light recipes, with previous/next navigation and example-specific setup returns. Setup explains local single-owner Docker Desktop, managed team and invitation-only demo routes, compatible MCP client connection, and first editable assets. The site requires no credentials or private workspace data.

## Capabilities and Constraints

The published `0.1.0-rc.5` release is the capability baseline. Standalone tables and eight additional current-development chart forms carry explicit development labels. Claims of certification, adoption, guaranteed performance or general availability require evidence. The workflow film and interactive checkout workshop are local simulations using independently rendered native diagram and chart artwork and two paired native diagram revisions with a stable layout. The document, story and three-way live/saved comparison are website demonstrations of the release’s reference behavior, not actual writes to a server. The 1,000-attempt-per-step payment replay is fictional and is not a performance promise. The expanded eight-type asset index previews nine diagram examples (15 native viewer captures and ten editable YAML sources), 47 chart examples across eight analytical questions, three document layouts, three interactive stories and three standalone-table concepts with named views, search, sorting and sample CSV downloads. Chart evidence distinguishes 38 native rc.5 ChartSheet renders, one component-only map preview, and eight native current-development renders (flow, network, driver tree, hierarchy, scale, table with small charts, donut and standard key-figure tiles). The latter eight are labeled separately from the deployed release. First Light uses the released guide’s exact fictional 30-run thermal dataset across six exposures and five temperatures; v1 has 24 completed runs with the final +25 °C test pending and v2 adds six runs. Its cover concept art is generated. Its report, story and board are website simulations with original Atlas evidence available separately. Publishing the simulated source v2 updates the approved board placement and makes the source revision available to the report and story. Saved pins retain their earlier revision until the related drafts refresh and publish. Shared mission URLs open a predetermined provisional or completed preview without sign-in. Approval depends on permissions. The examples retain the separate rail chart recipe with checkpoint data and downloadable CSV. No public interaction writes to an Atlas workspace. Setup uses release-pinned instructions. Actual installation, authenticated creation, production deployment and edition compatibility are separate proofs.

## Brand Commitments

Use the Elabs component library and recognizable Atlas neutral identity: the Atlas mark, charcoal and near-white surfaces, the distinctive neo-yellow/lime primary, powder-blue accents, crisp geometry, precise typography and the application’s drafting-sheet grammar (grid, rulers, registration marks, orthogonal edges and selection handles). The opening pairs an oversized ownership statement with an animated, full-bleed drafting landscape inspired by Atlas’s public sign-in artwork. The chart is the focal object on the near-white page, with a restrained local lime glow, a softly masked plotted grid, transparent side edges and layered asset planes. Moving routes illustrate contributions by people and AI and approved references in documents, stories and whiteboards. The compact phone layout and reduced-motion state retain the drawing’s meaning. The closing sheet uses the authentic exported sign-in blueprint. The public site may be more expressive, bold and engaging than the work interface. The website's appearance should feel related to Atlas while giving product examples room to lead.

## Evidence on Hand

The Atlas source repository supplies real product screenshots and the released How to Build examples, including a fictional rail-service decision, orbital imaging system and device-repair project. Those examples span technical and business use cases and include authored diagrams, charts, illustrations, documents, whiteboards and stories. New fictional diagrams were rendered using the actual locally built Atlas viewer and the edition content theme, with downloadable exact YAML. Chart previews distinguish pinned-release native, component-only and current-development output. Connected checkout and authored document/story/table previews demonstrate public interactions separately from native product screenshots. The edition's `pack/atlas-demo/brand/` and `pack/atlas-demo/theme/` contain the actual identity assets and theme. No verified adoption figures, testimonials or customer endorsements are available.

## Product Principles

1. Establish the ownership proposition in everyday language, then demonstrate authoring, visible live resolution and governed saved revisions with real fictional work.
2. Give technical and business visitors equally credible paths into the product.
3. Show how people and AI assistants collaborate on independently owned, reusable assets.
4. Keep the public tour and examples independent of the authenticated workspace. Provide an explicit local quickstart and self-hosting path, plus an invitation-only sign-in link. Use the released version, permission and data-flow boundaries, prerequisites, and an achievable first asset to support an informed trial.

## Accessibility & Inclusion

The public site should work with keyboard and touch, at mobile and desktop widths, with readable contrast, meaningful alternative text, visible focus and reduced-motion support. Interactive tours should have accessible controls and clear states.
