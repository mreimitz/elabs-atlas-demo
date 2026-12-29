import {
  ChartNoAxesCombined, FileText, GitBranch, Image as ImageIcon,
  LayoutGrid, Presentation, Shapes, Table2,
} from "lucide-react";
import { BASE } from "./base";

export const atlasRelease = {
  version: "0.1.0-rc.5",
  commit: "f539e646c8a8eca2c88f426f3a18d3cafc3c2000",
};

const repository = "https://github.com/mreimitz/elabs-atlas";
const releasedDocs = `${repository}/blob/${atlasRelease.commit}/docs`;

export const links = {
  github: repository,
  install: `${repository}/blob/main/docs/run-and-deploy.md`,
  quickstart: `${repository}/blob/main/docs/run-and-deploy.md#try-atlas-on-docker-desktop-published-images`,
  app: "https://atlas.elabs-ai.com/",
  examples: `${BASE}examples/`,
  getStarted: `${BASE}get-started/`,
  release: `${repository}/blob/main/docs/releases/${atlasRelease.version}/release-note.md`,
  releaseManifest: `${repository}/blob/main/docs/releases/${atlasRelease.version}/release-manifest.json`,
  mcpSetup: `${releasedDocs}/managed-mcp.md#client-setup`,
  toolGroups: `${releasedDocs}/managed-mcp.md#tool-groups`,
  apiKeys: `${releasedDocs}/managed-api-keys.md`,
  policy: `${releasedDocs}/managed-policy.md`,
  edition: "https://github.com/mreimitz/elabs-atlas-demo",
  threatModel: `${releasedDocs}/managed-threat-model.md`,
  dataHandling: `${releasedDocs}/managed-data-handling.md`,
  identity: `${releasedDocs}/managed-identity.md`,
  security: `${repository}/blob/main/.github/SECURITY.md`,
  releases: `${repository}/tree/main/docs/releases`,
  watch: `${repository}/subscription`,
  invite: `${repository}/issues/new?title=${encodeURIComponent("Request an invite to the hosted Atlas demo")}&body=${encodeURIComponent("Please invite me to the invitation-only Atlas demo at https://atlas.elabs-ai.com/.\n\nName:\nOrganisation:\nWhy I want access:\n")}`,
};

export const example = (file: string) => `${BASE}assets/examples/${file}`;
export const exampleThumbnail = (file: string, size: 360 | 720 = 720) => `${BASE}assets/thumbnails/${file.replace(/\.[^.]+$/, "")}-${size}.webp`;
export const setupForExample = (recipe: string) => `${links.getStarted}?example=${encodeURIComponent(recipe)}`;


export type Example = { title: string; kind: string; image: string; alt: string; detail: string };

export type AssetKind = {
  id: string;
  name: string;
  icon: typeof FileText;
  title: string;
  description: string;
  uses: string[];
  examples: Example[];
  preview?: boolean;
};

export const assetKinds: AssetKind[] = [
  {
    id: "diagrams", name: "Diagrams", icon: GitBranch,
    title: "Explain how things connect.",
    description: "Create precise architecture, process, sequence, data-model and capability diagrams. Reuse catalog components, link detailed diagrams and switch between technical and visual lenses.",
    uses: ["Documents as figures", "Stories as scenes", "Whiteboard tiles", "Linked diagrams"],
    examples: [
      { title: "Architecture", kind: "Diagram", image: "orbit-architecture.jpg", alt: "An orbital imaging pipeline drawn in Atlas, showing system boundaries and services", detail: "A technical view traces an image through four system boundaries." },
      { title: "Visual view", kind: "Diagram", image: "orbit-visual.jpg", alt: "Visual lens of the same orbital imaging architecture", detail: "A simplified view communicates the same system to a wider audience." },
      { title: "Sequence", kind: "Diagram", image: "orbit-sequence.jpg", alt: "Sequence diagram showing the transfer of a spacecraft image", detail: "Follow messages, the retry branch and the verified archive." },
      { title: "Data model", kind: "Diagram", image: "orbit-data.jpg", alt: "Entity relationships from observation to publication", detail: "Trace published science imagery back through the underlying data." },
      { title: "Process", kind: "Diagram", image: "repair-flow.jpg", alt: "Swimlane workflow for a device repair service", detail: "Make the handoffs, owners and decisions in a process visible." },
      { title: "Capabilities", kind: "Diagram", image: "repair-capabilities.jpg", alt: "Capability map for a fictional repair service", detail: "Explain the business capabilities in a form a partner can present." },
    ],
  },
  {
    id: "charts", name: "Charts", icon: ChartNoAxesCombined,
    title: "Turn data into evidence.",
    description: "Build a reusable chart from pasted data, CSV or Excel. Combine visualizations, key figures, annotations and focused steps. Bring the same chart into a briefing, document or whiteboard.",
    uses: ["Documents as figures", "Stories as scenes", "Whiteboard tiles", "Data and visual views"],
    examples: [
      { title: "Readiness trend", kind: "Chart", image: "rail-readiness-dark.jpg", alt: "Four rail corridors plotted against a release threshold, one below target", detail: "Compare progress against a common target and focus on the exception." },
      { title: "Thermal test", kind: "Chart", image: "orbit-thermal-grid-dark.jpg", alt: "A heat grid of camera exposures across test temperatures", detail: "See the exposure setting that passed at every temperature." },
      { title: "Repair time", kind: "Chart", image: "repair-time-bridge-dark.jpg", alt: "Waterfall chart bridging repair times before and after a modular component", detail: "Explain how a design choice changed repair time." },
      { title: "Chart editor", kind: "Editor", image: "readme-chart-editor.png", alt: "Atlas chart editor with data columns and chart controls", detail: "Build the chart from data and edit its visual presentation in Atlas." },
      { title: "Team performance", kind: "Chart", image: "readme-chart.png", alt: "A chart page with key figures and a team performance trend", detail: "Bring key figures, trends and focused commentary into one chart asset." },
    ],
  },
  {
    id: "tables", name: "Tables", icon: Table2, preview: true,
    title: "Make structured knowledge reusable.",
    description: "Standalone tables are being developed for structured records, columns and views. This preview shows the direction using fictional First Light test data, with a sortable view built from the same component system.",
    uses: ["Standalone structured records", "Named views", "Shared knowledge workspace"],
    examples: [],
  },
  {
    id: "illustrations", name: "Illustrations", icon: Shapes,
    title: "Make the complex tangible.",
    description: "Author technical and isometric illustrations from structured source. Highlight parts, step through a mechanism and use the organization's design language across figures and presentations.",
    uses: ["Document figures", "Story scenes", "Visual explanations"],
    examples: [
      { title: "Imaging payload", kind: "Illustration", image: "imaging-payload.jpg", alt: "Exploded isometric illustration of an imaging payload with a highlighted detector", detail: "Expose the optical and electronic layers of an imaging payload." },
      { title: "Repairable device", kind: "Illustration", image: "repair-teardown-dark.jpg", alt: "Exploded view of a handheld device with a replaceable yellow-green module", detail: "Show the parts that make a device serviceable." },
      { title: "Light appearance", kind: "Illustration", image: "imaging-payload-light.jpg", alt: "The same imaging payload rendered in Atlas's light appearance", detail: "The same illustration adapts to the organization's visual design." },
    ],
  },
  {
    id: "documents", name: "Documents", icon: FileText,
    title: "Build documents from living knowledge.",
    description: "Write structured Markdown with a visual editor and organization-owned designs. Bring in existing diagrams, charts and illustrations using references, then publish a readable web document or designed pages.",
    uses: ["Embedded figures", "Shared document links", "Whiteboard tiles"],
    examples: [
      { title: "Northwind platform", kind: "Document", image: "readme-reuse-document.png", alt: "A Northwind platform document with an embedded architecture diagram", detail: "A diagram from the library becomes a figure inside the report." },
      { title: "Decision record", kind: "Document", image: "rail-document.jpg", alt: "An Atlas decision document for the rail-service announcement", detail: "Record evidence, options, the chosen action and its follow-up." },
      { title: "Solution design", kind: "Editor", image: "readme-document.png", alt: "Atlas document editor with Markdown content and rendered pages", detail: "Author a solution design with guidance and a formatted preview." },
    ],
  },
  {
    id: "whiteboards", name: "Whiteboards", icon: LayoutGrid,
    title: "Bring everything into one conversation.",
    description: "Arrange existing Atlas assets beside sticky notes, shapes, connections and frames. Build a shared working surface from the material your team already maintains.",
    uses: ["Diagrams and charts", "Documents and stories", "Images", "Notes and decisions"],
    examples: [
      { title: "Decision board", kind: "Whiteboard", image: "rail-board.jpg", alt: "A whiteboard showing the rail evidence, choices and proposed announcement", detail: "Bring evidence and decisions together on one board." },
      { title: "Mixed assets", kind: "Whiteboard", image: "readme-whiteboard.png", alt: "An Atlas whiteboard containing a diagram, chart, document and sticky notes", detail: "Arrange many asset types together while their source remains in the library." },
    ],
  },
  {
    id: "stories", name: "Stories", icon: Presentation,
    title: "Present the knowledge you already have.",
    description: "Compose visual slides and live diagram or chart scenes into a presentation, including optional detours. Present with a separate audience window, or export a designed PDF.",
    uses: ["Reusable diagrams", "Charts and illustrations", "Speaker notes", "Audience and presenter views"],
    examples: [
      { title: "The 06:00 decision", kind: "Story", image: "story-cover.jpg", alt: "Atlas story cover over a train waiting at a station before dawn", detail: "Open a fictional morning-service briefing with a compelling cover." },
      { title: "Evidence scene", kind: "Story", image: "story-evidence.jpg", alt: "A story slide showing rail corridor readiness and a shuttle interval", detail: "Give a decision-maker the important facts at a glance." },
      { title: "Presenter view", kind: "Story", image: "readme-presenter.png", alt: "Atlas presenter controls beside the data platform diagram", detail: "Navigate scenes, see notes and detours while the audience sees the presentation." },
    ],
  },
  {
    id: "images", name: "Images", icon: ImageIcon,
    title: "Keep visual material in the same library.",
    description: "Store images with descriptive metadata and reuse them as visual material in the assets your team creates.",
    uses: ["Document imagery", "Story art", "Whiteboard tiles"],
    examples: [
      { title: "The city before dawn", kind: "Image", image: "rail-cover-art.jpg", alt: "A train at a station before dawn", detail: "A visual asset used as the cover of the rail decision story." },
    ],
  },
];
