// The Atlas Sites design mockup (src/sites-mockup) may only be styled through design tokens,
// so that a theme switch restyles all of it. This check fails the build when a colour value is
// written out in the mockup's own code.
//
// Two places hold colour values on purpose and are not read here:
//   - src/sites-mockup/themes/   the two Northline design systems, which define the tokens;
//   - src/sites-mockup/data.ts   the content, including the request the server refuses in the
//                                editor ("background": "#DB261D").
import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../src/sites-mockup/", import.meta.url));
const page = fileURLToPath(new URL("../sites-mockup/index.html", import.meta.url));
const skipped = new Set(["themes", "data.ts"]);

const palette =
  "white|black|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const rules = [
  { what: "a hex colour", pattern: /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/ },
  { what: "a colour function", pattern: /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/ },
  {
    what: "a colour of the default palette",
    pattern: new RegExp(
      `(?<![\\w-])(?:bg|text|border|ring|fill|stroke|from|via|to|outline|decoration|shadow|divide|caret|placeholder)-(?:${palette})(?:-\\d{2,3})?(?![\\w-])`,
    ),
  },
  {
    what: "a named colour",
    pattern: /\b(?:color|background|background-color|backgroundColor|border-color|borderColor|fill|stroke)\s*:\s*["']?(?:white|black|red|green|blue|gray|grey|orange|yellow|purple|pink)\b/,
  },
];

async function* sources(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (dir === root && skipped.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* sources(path);
    else if (/\.(?:tsx?|css)$/.test(entry.name)) yield path;
  }
}

const problems = [];
let files = 0;
for await (const path of sources(root)) {
  files += 1;
  const lines = (await readFile(path, "utf8")).split("\n");
  lines.forEach((line, index) => {
    for (const rule of rules) {
      const found = rule.pattern.exec(line);
      if (found) problems.push(`${relative(root, path)}:${index + 1}: ${rule.what} (${found[0]}). Use a design token.`);
    }
  });
}

const html = await readFile(page, "utf8");
if (!html.includes('<meta name="robots" content="noindex, nofollow" />')) {
  problems.push("sites-mockup/index.html: the page must stay noindex, nofollow.");
}
if (!html.includes("Design mockup - not a live product")) {
  problems.push('sites-mockup/index.html: the title must say "Design mockup - not a live product".');
}

if (problems.length > 0) {
  console.error(`sites-mockup: ${problems.length} problem${problems.length === 1 ? "" : "s"}`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
console.log(`sites-mockup: ${files} files styled through design tokens only`);
