/** Fictional First Light sample used by the instrument homepage. */

export const thermal = {
  cols: ["0.5", "1", "2", "4", "8", "12"],
  pass: 114,
  rows: [
    ["−15", [101, 109, 118, 118, 107, 98]],
    ["−5", [105, 112, 119, 119, 110, 97]],
    ["+5", [108, 113, 120, 117, 108, 95]],
    ["+15", [103, 110, 119, 111, 102, 93]],
    ["+25", [98, 104, 116, 104, 98, 90]],
  ] as [string, number[]][],
};

export function heatMap(opts: { cw?: number; ch?: number; g?: number; lab?: number; head?: number; fs?: number; labels?: boolean; vals?: boolean; outline?: boolean; dark?: boolean } = {}) {
  const { cw = 70, ch = 38, g = 6, lab = 46, head = 22, fs = 12, labels = true, vals = true, outline = true, dark = false } = opts;
  const id = `hx-${cw}-${ch}-${lab}-${dark ? "d" : "l"}-${vals ? "v" : "n"}`;
  const width = lab + 6 * cw + 5 * g;
  const height = head + 5 * ch + 4 * g;
  const lo = dark ? [30, 35, 41] : [236, 236, 231];
  const hi = dark ? [78, 92, 80] : [172, 184, 168];
  let svg = `<svg class="hm${dark ? " dk" : ""}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="Heat map of usable frames by temperature and exposure"><defs><pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line class="hatch" x1="0" y1="0" x2="0" y2="6"/></pattern></defs>`;
  if (labels) thermal.cols.forEach((col, i) => { svg += `<text class="hl${i === 2 ? " on" : ""}" x="${lab + i * (cw + g) + cw / 2}" y="${head - 9}" text-anchor="middle" font-size="${fs - 1.5}">${col} s</text>`; });
  thermal.rows.forEach(([temp, values], row) => {
    const y = head + row * (ch + g);
    if (labels) svg += `<text class="rl${row === 4 ? " r5l" : ""}" x="${lab - 10}" y="${y + ch / 2 + fs * 0.36}" text-anchor="end" font-size="${fs - 1}">${temp}°</text>`;
    values.forEach((value, col) => {
      const x = lab + col * (cw + g);
      const pass = value >= thermal.pass;
      const t = Math.max(0, Math.min(1, (value - 88) / 25));
      const color = `rgb(${lo.map((channel, k) => Math.round(channel + (hi[k] - channel) * t)).join(",")})`;
      svg += `<g class="c${row === 4 ? " r5" : ""}${pass ? " pass" : ""}" style="--i:${col}">${row === 4 ? `<rect class="pend" x="${x + 0.5}" y="${y + 0.5}" width="${cw - 1}" height="${ch - 1}" rx="3" fill="url(#${id})"/>` : ""}<rect class="fill" x="${x}" y="${y}" width="${cw}" height="${ch}" rx="3"${pass ? "" : ` style="fill:${color}"`}/>${vals ? `<text class="val" x="${x + cw / 2}" y="${y + ch / 2 + fs * 0.36}" text-anchor="middle" font-size="${fs}">${value}</text>` : ""}</g>`;
    });
  });
  if (outline) {
    const x = lab + 2 * (cw + g) - 3.5;
    svg += `<rect class="col only6" x="${x}" y="${head - 3.5}" width="${cw + 7}" height="${4 * ch + 3 * g + 7}" rx="6"/><rect class="col only7" x="${x}" y="${head - 3.5}" width="${cw + 7}" height="${5 * ch + 4 * g + 7}" rx="6"/>`;
  }
  return `${svg}</svg>`;
}

export const icons: Record<string, string> = {
  chart: '<svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><rect x="1" y="1" width="5" height="5" rx="1"/><rect x="8" y="1" width="5" height="5" rx="1" opacity=".45"/><rect x="1" y="8" width="5" height="5" rx="1" opacity=".45"/><rect x="8" y="8" width="5" height="5" rx="1"/></svg>',
  document: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 1.5h5.5L11 4v8.5H3z"/><path d="M5 7h4M5 9.5h4"/></svg>',
  story: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="1.2" y="2.5" width="11.6" height="7.5" rx="1"/><path d="M5 12.5h4"/></svg>',
  diagram: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="1" y="1.5" width="4.5" height="4" rx="1"/><rect x="8.5" y="8.5" width="4.5" height="4" rx="1"/><path d="M5.5 3.5h3a2 2 0 0 1 2 2v3"/></svg>',
  table: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="1.5" y="2" width="11" height="10" rx="1"/><path d="M1.5 5.5h11M5.5 5.5v6.5"/></svg>',
  linked: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="1" y="2" width="5" height="4" rx="1"/><rect x="8" y="8" width="5" height="4" rx="1"/><path d="M6 4.5h2.2A1.8 1.8 0 0 1 10 6.3V8"/></svg>',
  form: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2" y="1.5" width="10" height="11" rx="1"/><path d="M4.5 5h5M4.5 7.5h5M4.5 10h3"/></svg>',
  file: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 1.5h5.5L11 4v8.5H3z"/><path d="M8.5 1.5V4H11"/></svg>',
};

const rev = (a = "rev 6", b = "rev 7") => `<span class="rev"><i class="led"></i><span class="sw"><span class="s6">${a}</span><span class="s7">${b}</span></span></span>`;
const head = (icon: string, kind: string, name: string, revision = rev(), extra = "") => `<div class="sh-h">${icons[icon]}<span>${kind}</span><span class="nm">${name}</span>${extra}${revision}</div>`;

export const assetHtml = {
  chart: () => `<div class="a-chart"><div class="ac-top"><div><h3 class="sw b"><span class="s6">2 s passes all four completed tests.</span><span class="s7">A 2-second exposure passes at every temperature.</span></h3><p>Usable frames of 120 per run. Pass mark 114.</p></div><div class="ac-kpi"><b class="sw"><span class="s6">4/4</span><span class="s7">5/5</span></b><span>pass at 2 s</span></div></div>${heatMap()}<div class="ac-leg"><i class="ramp"></i><span>fewer frames</span><i class="key"></i><span>114 and above</span><span class="sw r"><span class="s6">24 runs, +25° pending</span><span class="s7">30 runs recorded</span></span></div></div>`,
  document: () => `<div class="a-doc"><div class="ad-k"><i></i>First Light / Results</div><h3 class="sw b"><span class="s6">One test remains.</span><span class="s7">The 2-second setting qualifies.</span></h3><div class="ad-stat"><b class="sw"><span class="s6">4/4</span><span class="s7">5/5</span></b><span class="sw b"><span class="s6">completed temperatures passed at 2 s</span><span class="s7">temperatures passed at 2 s</span></span></div><p class="sw b"><span class="s6">Keep the 2 s exposure provisional. The final +25 °C result is still pending.</span><span class="s7">Adopt the 2 s exposure for first light. All 30 runs are recorded and every temperature clears the pass mark.</span></p><figure>${heatMap({ cw: 36, ch: 19, g: 3, lab: 0, head: 0, labels: false, vals: false, outline: false })}<figcaption><i class="led"></i>Fig. 1, live from thermal-qualification</figcaption></figure></div>`,
  story: () => `<div class="a-story"><div class="as-k">First Light</div><div class="as-big">2<small>s</small></div><div class="as-h sw b"><span class="s6">The leading exposure candidate.</span><span class="s7">Ready across every test temperature.</span></div><div class="as-f"><span class="sw"><span class="s6">4/4 thermal tests passed, +25 °C pending</span><span class="s7">5/5 thermal tests passed</span></span><span class="pips"><i></i><i></i><i></i><i></i><i class="p5"></i></span></div></div>`,
  diagram: () => {
    const node = (x: number, w: number, label: string | string[], cls = "") => `<g class="n ${cls}"><rect x="${x}" y="72" width="${w}" height="40" rx="5"/>${typeof label === "string" ? `<text x="${x + w / 2}" y="96">${label}</text>` : label.map((text, i) => `<text class="only${6 + i}" x="${x + w / 2}" y="96">${text}</text>`).join("")}</g>`;
    const edge = (x: number) => `<path class="e" d="M${x} 92h16m-5-4 5 4-5 4"/><circle class="p" cx="${x + 1}" cy="92" r="2.2"/>`;
    return `<div class="a-dia"><svg viewBox="0 0 348 162" width="348" height="162" role="img" aria-label="Imaging pipeline: capture, calibrate, validate, publish"><text x="16" y="28" font-size="13.5" font-weight="650">Imaging pipeline</text><text x="16" y="45" font-size="10.5" fill="var(--graphite)" font-family="var(--mono)">process, 4 steps</text><rect class="grp" x="89" y="60" width="179" height="64" rx="8"/><text x="97" y="140" font-size="8.5" letter-spacing=".12em" fill="var(--graphite)" font-family="var(--mono)">PROCESS</text>${node(12, 62, "Capture")}${edge(74)}${node(96, 74, "Calibrate")}${edge(170)}${node(180, 82, ["Validate", "Quality gate"], "hot")}${edge(262)}${node(278, 58, "Publish")}</svg></div>`;
  },
  csv: () => `<div class="a-csv"><ol><li><span>°C, 0.5, 1, 2, 4, 8, 12</span></li><li><span>-15, 101, 109, 118, 118, 107, 98</span></li><li><span>-5, 105, 112, 119, 119, 110, 97</span></li><li><span>+5, 108, 113, 120, 117, 108, 95</span></li><li><span>+15, 103, 110, 119, 111, 102, 93</span></li><li class="l6"><span>+25, 98, 104, 116, 104, 98, 90</span></li></ol><div class="csv-f"><span class="sw"><span class="s6">24 runs</span><span class="s7">30 runs</span></span><span>editable source</span></div></div>`,
};

export const sheetSize = { chart: [540, 404], document: [340, 440], story: [440, 281], diagram: [348, 196] } as const;
export const sheetName = { chart: "thermal-qualification", document: "readiness-report", story: "mission-briefing", diagram: "imaging-pipeline" } as const;

export function sheetArt(kind: keyof typeof assetHtml) {
  return assetHtml[kind]();
}

export function sheetBody(kind: keyof typeof assetHtml) {
  const revision = kind === "diagram" ? rev("rev 3", "rev 4") : rev();
  const extra = kind === "diagram" ? '<span class="av m only7" title="Edited by Mara">M</span>' : "";
  const icon = kind === "csv" ? "file" : kind;
  return head(icon, kind === "csv" ? "source" : kind, kind === "csv" ? "thermal-tests.csv" : sheetName[kind as keyof typeof sheetName], revision, extra) + assetHtml[kind]();
}

export const fileSource: Record<string, string> = {
  diagram: "kind: process\ntitle: Imaging pipeline\nsteps:\n  - id: capture\n    label: Capture\n  - id: calibrate\n    label: Calibrate\n  - id: validate\n    label: Quality gate\n    emphasis: true\n  - id: publish\n    label: Publish",
  chart: "kind: chart\nform: heatmap\nsource: thermal-tests.csv\nrows: temperature_c\ncolumns: exposure_s\nvalue: usable_frames\npass_mark: 114\nfinding: A 2-second exposure passes at every temperature.",
  document: "kind: document\ntitle: Ready for first light?\nsections:\n  - heading: The 2-second setting qualifies.\n    figure:\n      ref: thermal-qualification\n  - heading: How a frame gets published\n    figure:\n      ref: imaging-pipeline",
  story: "kind: story\ntitle: First Light briefing\nscenes:\n  - title: Ready across every test temperature.\n    live: thermal-qualification\n  - title: From capture to publish\n    live: imaging-pipeline",
};
