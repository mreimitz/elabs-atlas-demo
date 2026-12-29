import heatGrid from "./asset-source/heat-grid.yaml?raw";
import coldChain from "./asset-source/cold-chain.yaml?raw";
import whitepaper from "./asset-source/whitepaper.md?raw";
import demoStory from "./asset-source/demo-story.story.md?raw";
import ordersTable from "./asset-source/orders-table.yaml?raw";
import linkedOrders from "./asset-source/linked-orders.yaml?raw";
import openPointForm from "./asset-source/open-point-form.yaml?raw";
import { BASE } from "./base";

export type AssetKind = "chart" | "document" | "story" | "diagram" | "table" | "linked" | "form";

export const assetKindLabel: Record<AssetKind, string> = {
  chart: "Chart",
  document: "Document",
  story: "Story",
  diagram: "Diagram",
  table: "Table",
  linked: "Linked table",
  form: "Form",
};

export type AssetExample = {
  kind: AssetKind;
  file: string;
  source: string;
  preview: string;
  previewAlt: string;
  origin: string;
};

/** Real source shipped with this website or this edition's pack. Copied unchanged. */
export const assetExamples: Record<AssetKind, AssetExample> = {
  chart: {
    kind: "chart",
    file: "heat-grid.yaml",
    source: heatGrid,
    preview: `${BASE}assets/gallery/charts/heat-grid.webp`,
    previewAlt: "Atlas heat-grid chart of fictional facilities electricity load by weekday and hour.",
    origin: "Gallery chart example, native Atlas viewer output.",
  },
  document: {
    kind: "document",
    file: "whitepaper.md",
    source: whitepaper,
    preview: `${BASE}assets/examples/readme-document.png`,
    previewAlt: "Atlas document editor with Markdown source and a formatted page preview.",
    origin: "Document template from this edition's organization pack.",
  },
  story: {
    kind: "story",
    file: "demo-story.story.md",
    source: demoStory,
    preview: `${BASE}assets/examples/readme-story-layouts.png`,
    previewAlt: "Atlas story scenes in several layouts, including a cover, key figures and a diagram.",
    origin: "Story template from this edition's organization pack.",
  },
  diagram: {
    kind: "diagram",
    file: "cold-chain.yaml",
    source: coldChain,
    preview: `${BASE}assets/gallery/diagrams/cold-chain.webp`,
    previewAlt: "Atlas architecture diagram of a fictional cold-chain process from sensor to release decision.",
    origin: "Gallery diagram example, native Atlas viewer output.",
  },
  table: {
    kind: "table",
    file: "orders-table.yaml",
    source: ordersTable,
    preview: "",
    previewAlt: "Native preview of the documented table format.",
    origin: "Planned user table. Format example only. Not available in 0.1.0-rc.5.",
  },
  linked: {
    kind: "linked",
    file: "linked-orders.yaml",
    source: linkedOrders,
    preview: "",
    previewAlt: "Native preview of a documented link column.",
    origin: "Planned linked table. Format example of a link column. Not available in 0.1.0-rc.5.",
  },
  form: {
    kind: "form",
    file: "open-point-form.yaml",
    source: openPointForm,
    preview: "",
    previewAlt: "Native preview of the documented form format.",
    origin: "Planned form. A poll is a form with one question that shows totals. Not available in this release.",
  },
};
