import { createRoot, hydrateRoot } from "react-dom/client";
import type { ReactNode } from "react";
import { SiteRoot } from "./site-root";
import { startAnalytics } from "./analytics";

export function mountWebsite(content: ReactNode) {
  const root = document.getElementById("root");
  if (!root) throw new Error("The Atlas website root is missing.");
  const page = <SiteRoot>{content}</SiteRoot>;
  startAnalytics();

  // The prerender represents the default route. A query can select a specific
  // recipe, filter or asset, so those URLs use a client render of their state.
  if (root.dataset.prerendered === "true" && !window.location.search) {
    hydrateRoot(root, page);
  } else {
    createRoot(root).render(page);
  }
}
