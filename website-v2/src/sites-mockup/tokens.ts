/**
 * Reads design tokens out of the live stylesheets, so the review screen shows the values the
 * two Northline design systems really hold and measures contrast on them. Nothing here is a
 * copy of a token value.
 */
import { useEffect, useState } from "react";
import { SYSTEMS, type Brand } from "./data";

export type Rgb = [number, number, number];

let canvas: CanvasRenderingContext2D | null = null;

/** Any CSS colour as sRGB bytes, by letting the browser paint it. */
export function toRgb(color: string): Rgb | null {
  if (!canvas) {
    canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (canvas) {
      canvas.canvas.width = 1;
      canvas.canvas.height = 1;
    }
  }
  if (!canvas || !color) return null;
  canvas.clearRect(0, 0, 1, 1);
  canvas.fillStyle = "transparent";
  canvas.fillStyle = color;
  canvas.fillRect(0, 0, 1, 1);
  const [red = 0, green = 0, blue = 0, alpha = 0] = canvas.getImageData(0, 0, 1, 1).data;
  return alpha === 0 ? null : [red, green, blue];
}

export function toHex(rgb: Rgb | null): string {
  return rgb ? `#${rgb.map((part) => part.toString(16).padStart(2, "0")).join("")}` : "";
}

function luminance([red, green, blue]: Rgb): number {
  const channel = (value: number) => {
    const unit = value / 255;
    return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue);
}

/** The WCAG contrast ratio of two colours. */
export function contrast(ink: Rgb, ground: Rgb): number {
  const [light, dark] = [luminance(ink), luminance(ground)].sort((a, b) => b - a) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

export type TokenReader = (brand: Brand, name: string) => string;

/**
 * A reader for the tokens of both design systems. It is ready after the first paint, when the
 * two probes it reads from are in the page.
 */
export function useTokens(): TokenReader | null {
  const [reader, setReader] = useState<TokenReader | null>(null);
  useEffect(() => {
    const probes = {} as Record<Brand, HTMLElement>;
    for (const brand of ["day", "night"] as Brand[]) {
      const probe = document.createElement("div");
      probe.dataset.theme = SYSTEMS[brand].theme;
      probe.hidden = true;
      document.body.append(probe);
      probes[brand] = probe;
    }
    const styles = { day: getComputedStyle(probes.day), night: getComputedStyle(probes.night) };
    setReader(() => (brand: Brand, name: string) => styles[brand].getPropertyValue(name).trim());
    return () => {
      probes.day.remove();
      probes.night.remove();
    };
  }, []);
  return reader;
}
