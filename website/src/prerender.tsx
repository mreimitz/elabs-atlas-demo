import { renderToString } from "react-dom/server";
import { App } from "./App";
import { ExamplesPage } from "./ExamplesPage";
import { GetStartedPage } from "./GetStartedPage";
import { SiteRoot } from "./site-root";
import { BASE } from "./base";

export const pages = [
  { route: BASE, file: "index.html", image: `${BASE}assets/examples/readme-whiteboard.png`, element: <App /> },
  { route: `${BASE}examples/`, file: "examples/index.html", image: `${BASE}assets/examples/story-cover.jpg`, element: <ExamplesPage /> },
  { route: `${BASE}get-started/`, file: "get-started/index.html", image: `${BASE}assets/examples/readme-yaml-and-canvas.png`, element: <GetStartedPage /> },
].map(page => ({
  route: page.route,
  file: page.file,
  image: page.image,
  markup: renderToString(<SiteRoot>{page.element}</SiteRoot>),
}));

/** The site's base path, for the sitemap and robots.txt written by scripts/prerender.mjs. */
export const base = BASE;
