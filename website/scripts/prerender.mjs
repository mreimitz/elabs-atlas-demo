import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { base, pages, releaseVersion, socialCard, structuredData } from "../.prerender/prerender.js";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));

function publicOrigin() {
  const configured = process.env.ATLAS_PUBLIC_SITE_URL?.trim();
  if (!configured) return undefined;
  const url = new URL(configured);
  if (url.protocol !== "https:" || url.pathname !== "/" || url.search || url.hash || url.username || url.password) {
    throw new Error("ATLAS_PUBLIC_SITE_URL must be an HTTPS origin, such as https://your-public-domain.example.");
  }
  return url.origin;
}

function escapeAttribute(value) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function unescapeHtml(value) {
  return value.replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
}

/** The page's own title and description, so the structured data repeats them exactly. */
function pageMetadata(html, file) {
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  if (!title || !description) throw new Error(`${file} needs a <title> and a meta description.`);
  return { title: unescapeHtml(title), description: unescapeHtml(description) };
}

const origin = publicOrigin();
for (const page of pages) {
  const file = resolve(dist, page.file);
  const html = await readFile(file, "utf8");
  const root = '<div id="root"></div>';
  if (!html.includes(root)) throw new Error(`Prerender root not found in ${page.file}`);

  const image = origin ? new URL(socialCard, origin).href : socialCard;
  // "<" is escaped so that no text can close the script element.
  const graph = JSON.stringify(structuredData({ ...pageMetadata(html, page.file), route: page.route, origin })).replaceAll("<", "\\u003c");
  const metadata = [
    `<meta property="og:image" content="${escapeAttribute(image)}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta property="og:image:alt" content="Atlas by Elabs AI, the open-source MCP workspace" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<script type="application/ld+json">${graph}</script>`,
  ];
  if (origin) {
    const url = new URL(page.route, origin).href;
    metadata.push(`<link rel="canonical" href="${escapeAttribute(url)}" />`);
    metadata.push(`<meta property="og:url" content="${escapeAttribute(url)}" />`);
  }
  const result = html
    .replace("</head>", () => `${metadata.join("\n    ")}\n  </head>`)
    .replace(root, () => `<div id="root" data-prerendered="true">${page.markup}</div>`)
    .replace("</body>", `<noscript><p class="no-script-notice">The public website is readable without JavaScript. Interactive walkthroughs, filters and copy controls require JavaScript. <a href="https://github.com/mreimitz/elabs-atlas">Read the Atlas source and documentation.</a></p></noscript>
  </body>`);
  await writeFile(file, result);
}

const llms = await readFile(resolve(dist, "llms.txt"), "utf8");
if (!llms.includes(`Release baseline: ${releaseVersion}.`)) throw new Error(`public/llms.txt must name release ${releaseVersion} (src/content.ts).`);

const robots = ["User-agent: *", "Allow: /"];
if (origin) {
  robots.push(`Sitemap: ${new URL(`${base}sitemap.xml`, origin).href}`);
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = pages.map(page => `  <url>\n    <loc>${escapeAttribute(new URL(page.route, origin).href)}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`);
  await writeFile(resolve(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
}
await writeFile(resolve(dist, "robots.txt"), robots.join("\n") + "\n");
console.log(`Prerendered ${pages.length} public pages${origin ? " with canonical URLs and sitemap" : " (set ATLAS_PUBLIC_SITE_URL for canonical URLs and sitemap)"}.`);
