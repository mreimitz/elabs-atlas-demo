import { BASE } from "./base";

export type AssetTile = {
  id: string;
  name: string;
  line: string;
  status?: string;
  planned?: boolean;
  preview?: string;
  previewAlt?: string;
  native?: "table" | "linked" | "form" | "workbook" | "design";
};

/** Homepage showcase. Shipped tiles use gallery or edition captures. Planned tiles are marked and are not available in 0.1.0-rc.5. */
export const assetTiles: AssetTile[] = [
  {
    id: "diagram",
    name: "Diagrams",
    line: "The assistant writes the structure. Atlas lays out the architecture, process or sequence.",
    preview: `${BASE}assets/gallery/diagrams/cold-chain.webp`,
    previewAlt: "Atlas architecture diagram of a fictional cold-chain process.",
  },
  {
    id: "chart",
    name: "Charts",
    line: "The assistant charts the data. The same chart can sit in a document, story or whiteboard.",
    preview: `${BASE}assets/gallery/charts/heat-grid.webp`,
    previewAlt: "Atlas heat-grid chart of fictional facilities electricity load.",
  },
  {
    id: "document",
    name: "Documents",
    line: "The assistant writes the document and can place other assets in it as figures.",
    preview: `${BASE}assets/examples/readme-document.png`,
    previewAlt: "Atlas document editor with Markdown source and a formatted page.",
  },
  {
    id: "illustration",
    name: "Illustrations",
    line: "The assistant describes the parts. Atlas draws the technical or isometric illustration.",
    preview: `${BASE}assets/examples/imaging-payload.jpg`,
    previewAlt: "Exploded isometric illustration of an imaging payload.",
  },
  {
    id: "story",
    name: "Stories",
    line: "The assistant builds scenes that can show the same diagrams, charts and documents.",
    preview: `${BASE}assets/examples/readme-story-layouts.png`,
    previewAlt: "Atlas story scenes in several layouts.",
  },
  {
    id: "whiteboard",
    name: "Whiteboards",
    line: "The assistant arranges existing assets beside notes, shapes and decisions.",
    preview: `${BASE}assets/examples/readme-whiteboard.png`,
    previewAlt: "An Atlas whiteboard containing a diagram, chart, document and sticky notes.",
  },
  {
    id: "table",
    name: "Tables",
    line: "User tables: records that share the same columns, views and colour rules.",
    status: "On the roadmap. Launch acceptance DG-595 is still planned. Not in 0.1.0-rc.5.",
    planned: true,
    native: "table",
  },
  {
    id: "linked-table",
    name: "Linked tables",
    line: "Links, lookups and rollups connect one table to another.",
    status: "On the roadmap with user tables. Not offered in 0.1.0-rc.5.",
    planned: true,
    native: "linked",
  },
  {
    id: "workbook",
    name: "Workbooks",
    line: "A workbook holds related tables, shared choices and templates.",
    status: "On the roadmap. User tables launch acceptance is still planned.",
    planned: true,
    native: "workbook",
  },
  {
    id: "form",
    name: "Forms and polls",
    line: "A form is a door to a table. A poll is a form with one question that shows totals.",
    status: "Planned. DG-590 Forms and polls.",
    planned: true,
    native: "form",
  },
  {
    id: "design-system",
    name: "Design systems",
    line: "A design system as an asset kind in folders, with the nearest design system for everything below.",
    status: "Planned. DG-611.",
    planned: true,
    native: "design",
  },
];
