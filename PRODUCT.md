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
- Standalone assets are independently shared, governed and reusable. Diagrams, charts, illustrations, documents, whiteboards and stories can be linked or, where supported, embedded as figures or scenes. A reusable reference reduces duplicated work and helps teams maintain authoritative assets. Publication makes an approved revision available to authorized references. Document and story pins preserve their earlier approved revision until an authorized editor updates them and publishes the related asset. Whiteboard tiles can show the approved or the latest readable revision, depending on the chosen mode.
- Shared folders, private drafts, review, approved publication, access control and version history make the workspace suitable for collaboratively maintained knowledge.
- The organization pack supplies consistent themes, typography, document and story design, logos, catalog and starters. Atlas is Apache 2.0 licensed and supports self-hosting.

## Operating Context

Atlas is a browser app. The existing edition runs a released Atlas container at `https://atlas.elabs-ai.com` and uses invitation-based sign-in. The actual public sign-in page at `https://atlas.elabs-ai.com/sign-in` informs the public website’s drafting-sheet identity. The separate static public site provides a homepage, a searchable examples guide at `/examples/`, and guided setup at `/get-started/`. First Light, the guided homepage project, lets visitors build and publish a camera qualification chart, reuse it in a mission report, a story and a whiteboard, share the example and update the connected assets after a new result. The story offers two optional evidence and engineering detours. Three curated real artifact examples and the connected eight-type asset library continue the narrative. The examples guide groups 25 recipes by fictional workflow, including the released guide material and new First Light authoring recipes, with search, asset-type filtering, shareable URLs, previous/next navigation and example-specific setup returns. Setup explains local single-owner Docker Desktop, managed team and invitation-only demo routes, compatible MCP client connection, and first editable assets. The site requires no credentials or private workspace data.

## Capabilities and Constraints

The published `0.1.0-rc.5` release is the capability baseline. Tables are labeled in development until released. Claims of certification, adoption, guaranteed performance or general availability require evidence. First Light is a local, self-contained simulation of a fictional camera qualification. Its 30-run data uses the released Atlas guide’s exact values across six exposures and five temperatures; v1 has 24 completed runs and the +25 °C test pending, and v2 adds the final six runs. The public tour concept artwork is generated. The report, story and board are live authored website simulations, and genuine Atlas artwork and chart exports supply separate evidence. Publishing the simulated source v2 updates its approved whiteboard tile and makes the new revision available in the report and story. These published documents and stories retain their existing pins until an editor updates the related drafts. Publishing the affected drafts is a separate action. The shared example URLs open a predetermined provisional or completed preview without sign-in. Approval depends on permissions. The examples retain the separate rail chart recipe with checkpoint data and downloadable CSV. No public interaction writes to an Atlas workspace. Setup uses release-pinned instructions. Actual installation, authenticated creation, production deployment and edition compatibility are separate proofs.

## Brand Commitments

Use the Elabs component library and recognizable Atlas neutral identity: the Atlas mark, charcoal and near-white surfaces, the distinctive neo-yellow/lime primary, powder-blue accents, crisp geometry, precise typography and the application’s drafting-sheet grammar (grid, rulers, registration marks, orthogonal edges and selection handles). The opening uses an animated blueprint inspired by Atlas’s public sign-in artwork to illustrate the shared asset library, contributions by people and AI, and approved references in other assets. The closing sheet uses the authentic exported sign-in blueprint. The public site may be more expressive, bold and engaging than the work interface. The website's appearance should feel related to Atlas while giving product examples room to lead.

## Evidence on Hand

The Atlas source repository supplies real product screenshots and the released How to Build examples, including a fictional rail-service decision, orbital imaging system and device-repair project. Those examples span technical and business use cases and include authored diagrams, charts, illustrations, documents, whiteboards and stories. The edition's `pack/atlas-demo/brand/` and `pack/atlas-demo/theme/` contain the actual identity assets and theme. No verified adoption figures, testimonials or customer endorsements are available.

## Product Principles

1. Establish the ownership proposition in everyday language, then demonstrate authoring, numerical revision and governed reuse with real fictional work.
2. Give technical and business visitors equally credible paths into the product.
3. Show how people and AI assistants collaborate on independently owned, reusable assets.
4. Keep the public tour and examples independent of the authenticated workspace. Provide an explicit local quickstart and self-hosting path, plus an invitation-only sign-in link. Use the released version, permission and data-flow boundaries, prerequisites, and an achievable first asset to support an informed trial.

## Accessibility & Inclusion

The public site should work with keyboard and touch, at mobile and desktop widths, with readable contrast, meaningful alternative text, visible focus and reduced-motion support. Interactive tours should have accessible controls and clear states.
