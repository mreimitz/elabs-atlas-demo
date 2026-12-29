/**
 * What the mockup's charts share: how a chart learns the width its page gives it, and the two
 * settings every chart here uses. The chart library loads with this module, after the page.
 */
import { useEffect, useRef, useState } from "react";

/**
 * The width a page gives one of its parts, in the page's own pixels. A chart uses it to draw
 * slimmer columns and fewer labels on a phone. A site shown scaled down in the workspace keeps
 * its own width, so its charts stay as they are on a desktop.
 */
export function useWidth<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? 0));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Below this width a chart is on a phone. */
export const NARROW_CHART = 560;

/** Keep every category label and the legend when the frame is narrow; the library would drop them. */
export const FULL_DENSITY = { base: "md", narrow: "md" } as const;

/** One line of legend in every chart, also in a narrow one. The key is a key, not a control. */
export const LEGEND_ROW = { layout: "row", interactive: "none" } as const;
