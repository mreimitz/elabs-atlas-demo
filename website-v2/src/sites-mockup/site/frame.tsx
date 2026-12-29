/**
 * How a Northline site is put on the screen: under one of the two design systems, at a logical
 * width of its own (so a phone and a desktop preview can sit side by side), and with the wipe
 * that plays when the design system changes.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@elabs-ai/components-ui";
import { SYSTEMS, type Brand } from "../data";

/** One Northline design system, applied to everything inside. */
export function BrandScope({
  brand,
  className,
  children,
  ...rest
}: { brand: Brand } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-theme={SYSTEMS[brand].theme}
      data-brand={brand}
      className={cn("nl-site bg-background font-sans text-foreground", className)}
      {...rest}
    >
      {children}
    </div>
  );
}

/**
 * Draws its content under `brand`. When `brand` changes, the new design system is laid over the
 * old one and uncovered from the left; the old layer leaves when the wipe has passed.
 */
export function BrandLayers({
  brand,
  delay = 0,
  className,
  children,
}: {
  brand: Brand;
  /** Milliseconds this preview waits, so neighbouring previews wipe one after another. */
  delay?: number;
  className?: string;
  children: (brand: Brand) => ReactNode;
}) {
  const [shown, setShown] = useState(brand);
  const [leaving, setLeaving] = useState<Brand | null>(null);
  if (brand !== shown) {
    setLeaving(shown);
    setShown(brand);
  }
  useEffect(() => {
    if (!leaving) return;
    // The animation end clears the old layer; this is the net for a browser that skips it.
    const timer = window.setTimeout(() => setLeaving(null), 4000);
    return () => window.clearTimeout(timer);
  }, [leaving]);
  const wipe = { "--nl-wipe-delay": `${delay}ms` } as CSSProperties;
  return (
    <div className={cn("nl-layers", className)} data-wiping={leaving ? "true" : undefined}>
      {leaving ? (
        <div className="nl-layer" key={leaving} aria-hidden="true" inert>
          {children(leaving)}
        </div>
      ) : null}
      <div
        className="nl-layer"
        key={shown}
        data-wipe={leaving ? "in" : undefined}
        style={wipe}
        onAnimationEnd={(event) => {
          if (event.animationName === "nl-wipe-in") setLeaving(null);
        }}
      >
        {children(shown)}
      </div>
      {leaving ? <span className="nl-wipe-edge" data-theme={SYSTEMS[shown].theme} style={wipe} aria-hidden="true" /> : null}
    </div>
  );
}

/**
 * A frame with a logical width. The content is laid out at `width` and scaled down to the room
 * there is, so a 1280 px page fits a 380 px card and still has its desktop layout. The frame is
 * the container the blocks' breakpoints answer to.
 */
export function ScaledFrame({
  width,
  className,
  children,
}: {
  width: number;
  className?: string;
  children: ReactNode;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ scale: 1, height: 0 });
  useLayoutEffect(() => {
    const host = outer.current;
    const page = inner.current;
    if (!host || !page) return;
    const measure = () => {
      const scale = Math.min(1, host.clientWidth / width);
      const height = page.offsetHeight;
      setBox((previous) => (previous.scale === scale && previous.height === height ? previous : { scale, height }));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    observer.observe(page);
    measure();
    return () => observer.disconnect();
  }, [width]);
  return (
    <div ref={outer} className={cn("overflow-hidden", className)} style={{ height: box.height * box.scale }}>
      <div
        ref={inner}
        className="nl-frame origin-top-left"
        style={{ width, transform: box.scale === 1 ? undefined : `scale(${box.scale})` }}
      >
        {children}
      </div>
    </div>
  );
}

/** The widths the previews offer. */
export const DEVICES = {
  desktop: { label: "Desktop", width: 1280 },
  tablet: { label: "Tablet", width: 820 },
  phone: { label: "Phone", width: 390 },
} as const;
export type Device = keyof typeof DEVICES;
