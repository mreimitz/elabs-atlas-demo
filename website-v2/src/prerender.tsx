import { renderToString } from "react-dom/server";
import { App } from "./App";
import { ExamplesPage } from "./ExamplesPage";
import { GetStartedPage } from "./GetStartedPage";
import { SiteRoot } from "./site-root";
import { BASE } from "./base";
import { atlasRelease } from "./content";

export { structuredData } from "./structured-data";

export const pages = [
  { route: BASE, file: "index.html", element: <App /> },
  { route: `${BASE}examples/`, file: "examples/index.html", element: <ExamplesPage /> },
  { route: `${BASE}get-started/`, file: "get-started/index.html", element: <GetStartedPage /> },
].map(page => ({
  route: page.route,
  file: page.file,
  markup: renderToString(<SiteRoot>{page.element}</SiteRoot>),
}));

/** The site's base path, for the sitemap and robots.txt written by scripts/prerender.mjs. */
export const base = BASE;

/** The 1200 × 630 card every public page shares (scripts/generate-og-card.mjs). */
export const socialCard = `${BASE}assets/brand/og-card.png`;

/** The release named on the pages; public/llms.txt must name the same one. */
export const releaseVersion = atlasRelease.version;
