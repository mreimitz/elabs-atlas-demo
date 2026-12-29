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
    line: "A table keeps one kind of record, with the same columns on every row, so the numbers stay reusable.",
    status: "On the roadmap.",
    planned: true,
    native: "table",
  },
  {
    id: "linked-table",
    name: "Linked tables",
    line: "A linked table points at a row in another table, so one order stays tied to its supplier.",
    status: "On the roadmap.",
    planned: true,
    native: "linked",
  },
  {
    id: "workbook",
    name: "Workbooks",
    line: "A workbook keeps related tables together, with shared choices and a template to start from.",
    status: "On the roadmap.",
    planned: true,
    native: "workbook",
  },
  {
    id: "form",
    name: "Forms",
    line: "A form lets people add a row to a table. A poll is a form with one question that shows totals.",
    status: "On the roadmap.",
    planned: true,
    native: "form",
  },
  {
    id: "design-system",
    name: "Design systems",
    line: "A design system can live with the work it styles, so a folder keeps the look chosen for everything below it.",
    status: "On the roadmap.",
    planned: true,
    native: "design",
  },
];
