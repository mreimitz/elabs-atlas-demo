import { inject, track } from "@vercel/analytics";

declare global {
  interface Window {
    __atlasEvents?: { name: string; data?: Record<string, string> }[];
  }
}

/** Cookieless Vercel Web Analytics. Custom events fire for calls to action and copy buttons. */
export function startAnalytics() {
  if (typeof window === "undefined") return;
  window.__atlasEvents = window.__atlasEvents ?? [];
  try {
    inject();
  } catch {
    /* Local preview has no Vercel insights endpoint. */
  }
  document.addEventListener("click", event => {
    const target = (event.target as Element | null)?.closest?.("[data-track]");
    if (!target) return;
    const name = target.getAttribute("data-track");
    if (!name) return;
    const data: Record<string, string> = {};
    const label = target.getAttribute("data-track-label");
    if (label) data.label = label;
    window.__atlasEvents!.push({ name, data });
    try {
      track(name, data);
    } catch {
      /* Analytics is optional until the Vercel project enables it. */
    }
  });
}
