/**
 * One Northline site as a preview: the block renderer, under the design system the workspace
 * follows (or the one asked for), in a frame with a logical width.
 */
import type { Block, Brand, SiteId } from "../data";
import { systemBrand, useMock } from "../state";
import { SitePage, type SitePageProps } from "./blocks";
import { BrandLayers, BrandScope, ScaledFrame } from "./frame";

export interface SitePreviewProps extends Omit<SitePageProps, "site" | "blocks" | "appearance"> {
  site: SiteId;
  /** Defaults to the design system the workspace follows. */
  brand?: Brand;
  /** Defaults to the working copy. */
  blocks?: Block[];
  width?: number;
  /** Milliseconds to wait before the wipe, when the design system changes. */
  delay?: number;
  /** A thumbnail: the site can be looked at and scrolled, not operated. */
  still?: boolean;
  frameClassName?: string;
}

export function SitePreview({ site, brand, blocks, width = 1280, delay, still, frameClassName, ...page }: SitePreviewProps) {
  const state = useMock();
  return (
    <ScaledFrame width={width} className={frameClassName}>
      <BrandLayers brand={brand ?? systemBrand(state)} delay={delay}>
        {(layer) => (
          <BrandScope brand={layer} inert={still}>
            <SitePage site={site} blocks={blocks ?? state.blocks[site]} appearance={state.appearance} {...page} />
          </BrandScope>
        )}
      </BrandLayers>
    </ScaledFrame>
  );
}
