/**
 * One Northline site at full length, at desktop, tablet or phone width, as the working copy or
 * as the snapshot that is on the web. The bare view is the same site with no workspace around
 * it, laid out by the real window.
 */
import { useState } from "react";
import { Blocks, ExternalLink, Globe, LockKeyhole, Monitor, Send, Smartphone, Tablet } from "lucide-react";
import { Badge, Button, cn } from "@elabs-ai/components-ui";
import { ASSISTANTS, PEOPLE, SITES, SYSTEMS, type SiteId } from "../data";
import { Segmented, SiteTabs } from "../shell";
import { SitePage } from "../site/blocks";
import { BrandLayers, BrandScope, DEVICES, type Device } from "../site/frame";
import { SitePreview } from "../site/preview";
import { awaitsAcceptance, href, liveSnapshot, systemBrand, useMock } from "../state";

const DEVICE_ICON = { desktop: Monitor, tablet: Tablet, phone: Smartphone } as const;

/** The switch between preview widths. */
export function DeviceSwitch({ value, onChange }: { value: Device; onChange: (device: Device) => void }) {
  return (
    <Segmented
      label="Preview width"
      value={value}
      onChange={onChange}
      options={(Object.keys(DEVICES) as Device[]).map((device) => {
        const Icon = DEVICE_ICON[device];
        return {
          value: device,
          name: `${DEVICES[device].label}, ${DEVICES[device].width} px`,
          className: "gap-1.5",
          label: (
            <>
              <Icon className="size-4" aria-hidden="true" />
              <span className="hidden xl:inline">{DEVICES[device].label}</span>
            </>
          ),
        };
      })}
    />
  );
}

/** The outline of the device a preview stands in. */
export function DeviceFrame({ device, address, children }: { device: Device; address: string; children: React.ReactNode }) {
  if (device === "phone") {
    return (
      <div className="mx-auto w-full max-w-[26rem] rounded-[2.25rem] border border-border-strong bg-card p-2 shadow-dialog">
        <div className="mk-scroll mk-no-scrollbar h-[46rem] max-h-[78dvh] overflow-x-hidden rounded-[1.75rem] border border-border">
          {children}
        </div>
      </div>
    );
  }
  return (
    <div className={cn("mx-auto w-full overflow-hidden rounded-lg border border-border-strong bg-card shadow-dialog", device === "tablet" ? "max-w-[51.25rem]" : "max-w-[80rem]")}>
      <div className="flex h-9 items-center gap-2 border-b border-border bg-surface-muted px-3 text-caption text-muted-foreground">
        <LockKeyhole className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">{address}</span>
      </div>
      {children}
    </div>
  );
}

export function SiteScreen({ site }: { site: SiteId }) {
  const state = useMock();
  const [device, setDevice] = useState<Device>("desktop");
  const [source, setSource] = useState<"draft" | "web">("draft");
  const info = SITES[site];
  const live = liveSnapshot(state, site);
  const fromWeb = source === "web" && live !== null;
  const brand = fromWeb ? live.brand : systemBrand(state);
  const blocks = fromWeb ? live.blocks : state.blocks[site];
  const waiting = awaitsAcceptance(state, site);
  return (
    <div className="mk-screen flex h-full flex-col">
      <div className="shrink-0 border-b border-border bg-background px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="sr-only">{info.name}</h1>
          <SiteTabs screen="sites" current={site} />
          <div className="ms-auto flex flex-wrap items-center gap-2">
            <Segmented<"draft" | "web">
              label="Which copy of the site"
              value={fromWeb ? "web" : "draft"}
              onChange={setSource}
              options={[
                { value: "draft", label: "Working copy" },
                { value: "web", label: "On the web", disabled: !live },
              ]}
            />
            <DeviceSwitch value={device} onChange={setDevice} />
            <Button variant="outline" size="sm" asChild>
              <a href={href("editor", site)}>
                <Blocks aria-hidden="true" />
                Edit
              </a>
            </Button>
            <Button size="sm" asChild>
              <a href={href("publish", site)}>
                <Send aria-hidden="true" />
                Publish
              </a>
            </Button>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-muted-foreground">
          <span>
            Built with {ASSISTANTS[site].client} for {PEOPLE[info.owner].name}
          </span>
          <span>{info.pages.length} pages</span>
          <span data-testid="site-system">
            {fromWeb ? `Snapshot ${live.number}, ${SYSTEMS[brand].name}` : `Follows Northline ${SYSTEMS[brand].name}`}
          </span>
          {waiting ? <Badge variant="warning">On the web: v4 not accepted yet</Badge> : null}
          {!live ? <Badge variant="outline">Not on the web yet</Badge> : null}
          <a href={href("view", site)} className="ms-auto inline-flex items-center gap-1.5 rounded-sm text-link focus-ring hover:underline">
            <ExternalLink className="size-3.5" aria-hidden="true" />
            Open without the workspace
          </a>
        </div>
      </div>
      <div className="mk-scroll mk-paper min-h-0 flex-1 p-3 sm:p-6" data-testid="site-stage">
        <DeviceFrame device={device} address={`https://${info.url}`}>
          <SitePreview site={site} brand={brand} blocks={blocks} width={DEVICES[device].width} marks={!fromWeb} />
        </DeviceFrame>
      </div>
    </div>
  );
}

/**
 * The site alone, at the width of the window. This is what a visitor gets at the site's
 * address: the newest snapshot if the site is on the web, the working copy if it is not.
 */
export function BareSite({ site }: { site: SiteId }) {
  const state = useMock();
  const live = liveSnapshot(state, site);
  const brand = live?.brand ?? systemBrand(state);
  return (
    <main className="mk-scroll min-h-0 flex-1" data-testid="bare-site">
      <div className="flex items-center gap-2 border-b border-border bg-surface-muted px-4 py-2 text-caption text-muted-foreground">
        <Globe className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">
          https://{SITES[site].url}
          {live ? `, snapshot ${live.number}` : ", working copy, not on the web yet"}
        </span>
      </div>
      <BrandLayers brand={brand}>
        {(layer) => (
          <BrandScope brand={layer}>
            <SitePage site={site} blocks={live?.blocks ?? state.blocks[site]} appearance={state.appearance} />
          </BrandScope>
        )}
      </BrandLayers>
    </main>
  );
}
