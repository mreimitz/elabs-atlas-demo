import { renderToString } from "react-dom/server";
import { App } from "./App";
import { ExamplesPage } from "./ExamplesPage";
import { GetStartedPage } from "./GetStartedPage";
import { SiteRoot } from "./site-root";

export const pages = [
  { route: "/", file: "index.html", image: "/assets/examples/readme-whiteboard.png", element: <App /> },
  { route: "/examples/", file: "examples/index.html", image: "/assets/examples/story-cover.jpg", element: <ExamplesPage /> },
  { route: "/get-started/", file: "get-started/index.html", image: "/assets/examples/readme-yaml-and-canvas.png", element: <GetStartedPage /> },
].map(page => ({
  route: page.route,
  file: page.file,
  image: page.image,
  markup: renderToString(<SiteRoot>{page.element}</SiteRoot>),
}));
