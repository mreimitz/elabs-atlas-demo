/** Sample First Light workspace used by the Drawing Office homepage. Fictional data. */

export const temperatures = ["−15°C", "−5°C", "5°C", "15°C", "+25°C"] as const;
export const exposures = ["0.5", "1", "2", "4", "8", "12"] as const;

/** Usable frames out of 120. Last row is the +25°C test that arrives with the six new runs. */
export const thermalFrames = [
  [101, 109, 118, 118, 107, 98],
  [105, 112, 119, 119, 110, 97],
  [108, 113, 120, 117, 108, 95],
  [103, 110, 119, 111, 102, 93],
  [98, 104, 116, 104, 98, 90],
] as const;

export const passMark = 114;

export type SheetId = "thermal-runs" | "chart" | "report" | "story" | "diagram";

export const sheetMeta: Record<SheetId, { name: string; kind: string; file: string }> = {
  "thermal-runs": { name: "thermal-runs", kind: "table", file: "thermal-runs.yaml" },
  chart: { name: "thermal-qualification", kind: "chart", file: "thermal-qualification.yaml" },
  report: { name: "readiness-report", kind: "document", file: "readiness-report.md" },
  story: { name: "first-light-briefing", kind: "story", file: "first-light-briefing.story.md" },
  diagram: { name: "imaging-pipeline", kind: "diagram", file: "imaging-pipeline.yaml" },
};

export const yamlSource: Record<SheetId, string> = {
  "thermal-runs": `table: "1"
title: thermal-runs
columns:
  - id: run
    type: integer
  - id: temperature_c
    type: number
    unit: °C
  - id: exposure_s
    type: number
    unit: s
  - id: frames
    type: integer
rows: 24
pass_mark: 114
note: Six +25°C runs arrive in the next revision.`,
  chart: `chart: "1"
title: Thermal qualification
form: heatmap
source: thermal-runs
x: exposure_s
y: temperature_c
value: frames
pass_mark: 114
finding: 2 s meets the threshold
revision_note: Live views follow this source.`,
  report: `document: "1"
title: First Light readiness report
figures:
  - id: thermal
    asset: thermal-qualification
    pin: live
body: |
  Camera qualification uses the thermal-runs table.
  The report figure stays live-linked to the chart.
  Publish the source once; this page follows.`,
  story: `story: "1"
title: First Light briefing
scenes:
  - id: count
    kind: live
    asset: thermal-qualification
    figure: run-count
  - id: finding
    kind: live
    asset: readiness-report
notes: Live scenes follow published sources.`,
  diagram: `diagram: "1"
title: Imaging pipeline
direction: LR
nodes:
  - id: imaging
    title: Imaging
  - id: calibrate
    title: Calibrate
  - id: quality
    title: Quality gate
  - id: publish
    title: Publish
flows:
  - from: imaging
    to: calibrate
  - from: calibrate
    to: quality
  - from: quality
    to: publish`,
};

export const fileListing: Record<"Diagram" | "Chart" | "Document" | "Story", string[]> = {
  Diagram: ["imaging-pipeline.yaml", "imaging-pipeline.html", "imaging-pipeline.svg", "imaging-pipeline.png"],
  Chart: ["thermal-qualification.yaml", "thermal-qualification.html", "thermal-qualification.svg", "thermal-qualification.png"],
  Document: ["readiness-report.yaml", "readiness-report.html", "readiness-report.svg", "readiness-report.png"],
  Story: ["first-light-briefing.yaml", "first-light-briefing.html", "first-light-briefing.svg", "first-light-briefing.png"],
};

export const installCommands = `curl -fsSL -o compose.yaml https://raw.githubusercontent.com/mreimitz/elabs-atlas/f539e646c8a8eca2c88f426f3a18d3cafc3c2000/deploy/docker-desktop/compose.yaml
ATLAS_VERSION=0.1.0-rc.5 docker compose up -d`;

export const mcpCall = {
  tool: "chart",
  verb: "write",
  operation: "addRows",
} as const;
