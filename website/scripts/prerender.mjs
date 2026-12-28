import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { base, pages } from "../.prerender/prerender.js";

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

const origin = publicOrigin();
for (const page of pages) {
  const file = resolve(dist, page.file);
  const html = await readFile(file, "utf8");
  const root = '<div id="root"></div>';
  if (!html.includes(root)) throw new Error(`Prerender root not found in ${page.file}`);

  const image = origin ? new URL(page.image, origin).href : page.image;
  const metadata = [
    `<meta property="og:image" content="${escapeAttribute(image)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
  ];
  if (origin) {
    const url = new URL(page.route, origin).href;
    metadata.push(`<link rel="canonical" href="${escapeAttribute(url)}" />`);
    metadata.push(`<meta property="og:url" content="${escapeAttribute(url)}" />`);
  }
  const result = html
    .replace(/\s*<meta property="og:image"[^>]*>/, "")
    .replace("</head>", `${metadata.join("\n    ")}\n  </head>`)
    .replace(root, () => `<div id="root" data-prerendered="true">${page.markup}</div>`)
    .replace("</body>", `<noscript><p class="no-script-notice">The public website is readable without JavaScript. Interactive walkthroughs, filters and copy controls require JavaScript. <a href="https://github.com/mreimitz/elabs-atlas">Read the Atlas source and documentation.</a></p></noscript>
  </body>`);
  await writeFile(file, result);
}

const robots = ["User-agent: *", "Allow: /"];
if (origin) {
  robots.push(`Sitemap: ${new URL(`${base}sitemap.xml`, origin).href}`);
  const urls = pages.map(page => `  <url><loc>${escapeAttribute(new URL(page.route, origin).href)}</loc></url>`);
  await writeFile(resolve(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
}
await writeFile(resolve(dist, "robots.txt"), robots.join("\n") + "\n");
console.log(`Prerendered ${pages.length} public pages${origin ? " with canonical URLs and sitemap" : " (set ATLAS_PUBLIC_SITE_URL for canonical URLs and sitemap)"}.`);
