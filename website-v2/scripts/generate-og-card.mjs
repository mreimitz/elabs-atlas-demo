/**
 * Draws the 1200 × 630 social card, public/assets/brand/og-card.png.
 *
 *   node scripts/generate-og-card.mjs
 *
 * Needs a Chromium for Playwright (`pnpm exec playwright install chromium`), or its path in
 * ATLAS_CHROMIUM. The PNG is checked in; the normal build only copies it.
 */
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const file = path => fileURLToPath(new URL(path, import.meta.url));
const font = await readFile(file("../node_modules/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2"), "base64");
const mark = await readFile(file("../../pack/atlas-demo/brand/mark.svg"), "utf8");
const blueprint = await readFile(file("../public/assets/brand/atlas-blueprint.svg"), "utf8");

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: "Inter Tight Variable"; src: url(data:font/woff2;base64,${font}) format("woff2"); font-weight: 100 900; }
* { box-sizing: border-box; margin: 0; }
body { --primary: oklch(0.875 0.148 116.5); --primary-foreground: oklch(0.24 0.015 285); --foreground: white; --brand-ink: white;
  width: 1200px; height: 630px; display: grid; grid-template-columns: 690px 510px; overflow: hidden;
  background: oklch(0.21 0.012 257); color: white; font-family: "Inter Tight Variable"; }
main { padding: 62px 40px 58px 66px; display: flex; flex-direction: column; }
.mark { height: 104px; color: white; } .mark svg { height: 104px; width: auto; }
h1 { margin-top: 46px; font-size: 104px; font-weight: 760; line-height: .95; letter-spacing: -.045em; }
h1 span { display: block; color: var(--primary); }
p { margin-top: auto; font-size: 31px; font-weight: 560; line-height: 1.25; letter-spacing: -.015em; }
aside { display: grid; place-items: center; padding: 26px; background-color: var(--primary);
  background-image: linear-gradient(90deg, #0000000f 1px, transparent 1px), linear-gradient(#0000000f 1px, transparent 1px); background-size: 30px 30px; }
aside svg { width: 100%; height: auto; }
</style><main><div class="mark">${mark.replace(/<\?xml[^>]*>/, "")}</div><h1>Atlas<span>by Elabs AI</span></h1><p>The open-source MCP workspace for<br>diagrams, charts, documents and stories</p></main><aside>${blueprint}</aside>`;

const browser = await chromium.launch({ executablePath: process.env.ATLAS_CHROMIUM || undefined });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: file("../public/assets/brand/og-card.png") });
} finally {
  await browser.close();
}
