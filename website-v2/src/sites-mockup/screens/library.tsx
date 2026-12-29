/**
 * The asset library: every approved asset of the workspace, the sites and pages that use it,
 * which of those uses are pinned to a version, and the action that moves the pins.
 */
import { lazy, Suspense, useState } from "react";
import { ChartColumn, CircleCheck, FileText, Image, Pin, RefreshCw, Shapes, TriangleAlert, Workflow, type LucideIcon } from "lucide-react";
import { Badge, Button, Checkbox, StatusBadge, cn, toast } from "@elabs-ai/components-ui";
import {
  ASSETS,
  ASSET_BY_ID,
  BLOCK_LABEL,
  CHART_LATEST,
  CHART_VERSIONS,
  DOCUMENT_META,
  KIND_LABEL,
  KIND_PLURAL,
  PEOPLE,
  SITES,
  SITE_ORDER,
  SYSTEMS,
  type Asset,
  type AssetId,
  type AssetKind,
  type Brand,
  type SiteId,
} from "../data";
import { AssistantTag, ScreenHeader, Segmented } from "../shell";
import { AuroraRoute, BookingDiagram, DocumentCover, LogoSheet, PartnerTicket } from "../site/art";
import { ChartFallback } from "../site/blocks";
import { BrandLayers, BrandScope } from "../site/frame";
import { href, systemBrand, useDispatch, useMock, type MockState } from "../state";

const PassengersChart = lazy(() => import("../site/chart"));

const KIND_ICON: Record<AssetKind, LucideIcon> = {
  chart: ChartColumn,
  diagram: Workflow,
  logo: Shapes,
  illustration: Image,
  document: FileText,
};
const KINDS: AssetKind[] = ["chart", "diagram", "logo", "illustration", "document"];

export interface AssetUse {
  key: string;
  site: SiteId | null;
  where: string;
  detail: string;
  pin: "pinned" | "latest" | "system";
  version: number;
  behind: boolean;
}

/** Every place an asset is used: blocks of the three sites first, then documents. */
export function usesOf(asset: Asset, state: MockState): AssetUse[] {
  const uses: AssetUse[] = [];
  for (const site of SITE_ORDER) {
    const page = SITES[site].pages[0] ?? "Home";
    if (asset.kind === "logo") {
      uses.push({
        key: `${site}-logo`,
        site,
        where: SITES[site].name,
        detail: `Site nav and footer, all ${SITES[site].pages.length} pages`,
        pin: "system",
        version: asset.version,
        behind: false,
      });
      continue;
    }
    for (const block of state.blocks[site]) {
      if ((block.type === "ChartEmbed" || block.type === "DiagramEmbed") && block.props.asset === asset.id) {
        const pinned = block.props.pin === "pinned";
        const version = pinned ? block.props.version : asset.version;
        uses.push({
          key: `${site}-${block.id}`,
          site,
          where: SITES[site].name,
          detail: `${page}, ${BLOCK_LABEL[block.type].toLowerCase()} block`,
          pin: block.props.pin,
          version,
          behind: pinned && version < asset.version,
        });
      }
      if (block.type === "Hero" && block.props.media === asset.id) {
        uses.push({ key: `${site}-${block.id}`, site, where: SITES[site].name, detail: `${page}, hero`, pin: "latest", version: asset.version, behind: false });
      }
      if (block.type === "DocumentList" && block.props.documents.includes(asset.id)) {
        uses.push({ key: `${site}-${block.id}`, site, where: SITES[site].name, detail: `${page}, documents block`, pin: "latest", version: asset.version, behind: false });
      }
    }
  }
  asset.elsewhere.forEach((use, index) => {
    uses.push({ key: `else-${index}`, site: null, where: use.where, detail: use.detail, pin: use.pin, version: use.version, behind: false });
  });
  return uses;
}

function PinBadge({ use }: { use: AssetUse }) {
  if (use.pin === "system") {
    return (
      <span className="inline-flex items-center gap-1 text-caption text-muted-foreground">
        <RefreshCw className="size-3.5" aria-hidden="true" />
        From the design system
      </span>
    );
  }
  if (use.pin === "latest") {
    return (
      <span className="inline-flex items-center gap-1 text-caption text-muted-foreground" data-pin="latest">
        <RefreshCw className="size-3.5" aria-hidden="true" />
        Follows latest, v{use.version}
      </span>
    );
  }
  return (
    <span
      className={cn("inline-flex items-center gap-1 text-caption font-medium", use.behind ? "text-warning-text" : "text-foreground")}
      data-pin={use.behind ? "behind" : "pinned"}
    >
      <Pin className="size-3.5" aria-hidden="true" />
      Pinned to v{use.version}
    </span>
  );
}

function UsedIn({ asset }: { asset: Asset }) {
  const state = useMock();
  const dispatch = useDispatch();
  const uses = usesOf(asset, state);
  const behind = uses.filter((use) => use.behind && use.site);
  const [chosen, setChosen] = useState<Record<string, boolean>>({});
  const picked = behind.filter((use) => chosen[use.key] !== false);
  const latest = asset.kind === "chart" ? CHART_VERSIONS[CHART_LATEST] : null;
  const sites = uses.filter((use) => use.site).length;
  return (
    <aside aria-labelledby="used-in-title" className="flex min-w-0 flex-col gap-4" data-testid="used-in">
      <div>
        <h2 id="used-in-title" className="text-subtitle font-semibold text-foreground">
          Used in
        </h2>
        <p className="mt-0.5 text-caption text-muted-foreground">
          {uses.length} {uses.length === 1 ? "place" : "places"}, {sites} on sites. An embed holds a reference to the asset, never a copy.
        </p>
      </div>

      <ul className="divide-y divide-border rounded-lg border border-border bg-card">
        {uses.map((use) => (
          <li key={use.key} className="flex items-start gap-3 px-3 py-2.5">
            {use.site ? (
              <AssistantTag site={use.site} className="mt-0.5" />
            ) : (
              <FileText className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
            )}
            <div className="min-w-0 flex-1">
              {use.site ? (
                <a href={href("sites", use.site)} className="block truncate rounded-sm text-body font-medium text-foreground focus-ring hover:underline">
                  {use.where}
                </a>
              ) : (
                <span className="block truncate text-body font-medium text-foreground">{use.where}</span>
              )}
              <span className="block truncate text-caption text-muted-foreground">{use.detail}</span>
              <span className="mt-1 block">
                <PinBadge use={use} />
              </span>
            </div>
          </li>
        ))}
      </ul>

      {behind.length > 0 && latest ? (
        <div className="rounded-lg border border-warning/40 bg-warning/10 p-3" data-testid="pins-behind">
          <div className="flex items-start gap-2">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning-text" aria-hidden="true" />
            <div className="min-w-0">
              <h3 className="text-body font-semibold text-foreground">
                {behind.length} {behind.length === 1 ? "embed is" : "embeds are"} pinned to an older version
              </h3>
              <p className="mt-0.5 text-caption text-muted-foreground">
                v{latest.version} was approved on {latest.approved}. {latest.note} A pinned embed keeps its version until someone moves the pin.
              </p>
            </div>
          </div>
          <ul className="mt-3 flex flex-col gap-2">
            {behind.map((use) => (
              <li key={use.key}>
                <label className="flex cursor-pointer items-center gap-2.5 text-body text-foreground">
                  <Checkbox
                    checked={chosen[use.key] !== false}
                    onCheckedChange={(value) => setChosen((previous) => ({ ...previous, [use.key]: value === true }))}
                  />
                  <span className="min-w-0 truncate">
                    {use.where}, v{use.version} to v{latest.version}
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <Button
            className="mt-3 w-full"
            size="sm"
            disabled={picked.length === 0}
            data-testid="update-pins"
            onClick={() => {
              dispatch({ type: "pins", sites: picked.map((use) => use.site as SiteId) });
              toast.success(`${picked.length} ${picked.length === 1 ? "pin" : "pins"} moved to v${latest.version}.`, {
                description: "A site on the web shows the new version after its next publish.",
              });
            }}
          >
            <Pin aria-hidden="true" />
            Update pins
          </Button>
        </div>
      ) : null}

      {behind.length === 0 && uses.some((use) => use.pin === "pinned") ? (
        <p className="flex items-start gap-2 rounded-lg border border-border bg-surface px-3 py-2.5 text-caption text-muted-foreground" data-testid="pins-current">
          <CircleCheck className="mt-px size-4 shrink-0 text-success-text" aria-hidden="true" />
          Every pinned embed shows the newest approved version.
        </p>
      ) : null}
    </aside>
  );
}

function Stage({ asset, brand, version }: { asset: Asset; brand: Brand; version: number }) {
  const meta = DOCUMENT_META[asset.id];
  return (
    <BrandLayers brand={brand} className="overflow-hidden rounded-lg border border-border-strong shadow-card">
      {(layer) => (
        <BrandScope brand={layer} className="nl-frame p-4 sm:p-8">
          {asset.kind === "chart" ? (
            <Suspense fallback={<ChartFallback />}>
              <PassengersChart version={version} plotHeight={280} />
            </Suspense>
          ) : null}
          {asset.kind === "diagram" ? <BookingDiagram /> : null}
          {asset.kind === "logo" ? <LogoSheet /> : null}
          {asset.id === "illustration.aurora-route" ? <AuroraRoute className="mx-auto max-w-xl" /> : null}
          {asset.id === "illustration.partner-ticket" ? <PartnerTicket className="mx-auto max-w-xl" /> : null}
          {asset.kind === "document" && meta ? (
            <div className="grid items-start gap-8 sm:grid-cols-[13rem_minmax(0,1fr)]">
              <DocumentCover id={asset.id} className="mx-auto w-52" />
              <div className="min-w-0">
                <p className="nl-kicker text-meta uppercase text-muted-foreground">{meta.kicker}</p>
                <h3 className="mt-1 text-2xl text-foreground">{asset.name}</h3>
                <ol className="mt-5 divide-y divide-border border-y border-border">
                  {meta.lines.map((line, index) => (
                    <li key={line} className="flex items-baseline justify-between gap-4 py-2.5 text-body text-foreground">
                      <span>{line}</span>
                      <span className="shrink-0 tabular-nums text-muted-foreground">p. {index * Math.max(1, Math.floor(meta.pages / 4)) + 1}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-3 text-caption text-muted-foreground">PDF, {meta.pages} pages.</p>
              </div>
            </div>
          ) : null}
        </BrandScope>
      )}
    </BrandLayers>
  );
}

export default function LibraryScreen({ asset: assetId }: { asset: AssetId }) {
  const state = useMock();
  const asset = ASSET_BY_ID[assetId];
  const [kind, setKind] = useState<AssetKind | "all">("all");
  const [brandChoice, setBrandChoice] = useState<Brand | null>(null);
  const [versionChoice, setVersionChoice] = useState<number | null>(null);
  const brand = brandChoice ?? systemBrand(state);
  const version = asset.kind === "chart" ? (versionChoice ?? asset.version) : asset.version;
  const shown = ASSETS.filter((entry) => kind === "all" || entry.kind === kind);
  const behindCount = (entry: Asset) => usesOf(entry, state).filter((use) => use.behind).length;
  const owner = PEOPLE[asset.owner];
  return (
    <div className="mk-screen flex h-full flex-col lg:flex-row">
      {/* The list */}
      <div className="flex shrink-0 flex-col border-b border-border lg:w-72 lg:border-b-0 lg:border-e">
        <div className="px-4 pb-3 pt-5">
          <ScreenHeader title="Asset library" description={`${ASSETS.length} approved assets.`} />
          <div className="mk-no-scrollbar -mx-1 mt-3 flex gap-1 overflow-x-auto px-1 pb-1">
            {(["all", ...KINDS] as const).map((entry) => (
              <button
                key={entry}
                type="button"
                aria-pressed={kind === entry}
                onClick={() => setKind(entry)}
                className={cn(
                  "inline-flex h-7 shrink-0 items-center rounded-full border border-border px-2.5 text-caption text-muted-foreground focus-ring hover:bg-accent hover:text-accent-foreground",
                  kind === entry && "border-foreground bg-foreground text-background hover:bg-foreground hover:text-background",
                )}
              >
                {entry === "all" ? "All" : KIND_PLURAL[entry]}
              </button>
            ))}
          </div>
        </div>
        <nav aria-label="Assets" className="mk-scroll max-h-56 flex-1 px-2 pb-3 lg:max-h-none">
          <ul className="flex flex-col gap-0.5">
            {shown.map((entry) => {
              const Icon = KIND_ICON[entry.kind];
              const behind = behindCount(entry);
              const current = entry.id === asset.id;
              return (
                <li key={entry.id}>
                  <a
                    href={href("assets", entry.id)}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-2 py-2 focus-ring hover:bg-accent",
                      current && "bg-accent",
                    )}
                  >
                    <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-card text-muted-foreground", current && "border-border-strong text-foreground")}>
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-body font-medium text-foreground">{entry.name}</span>
                      <span className="block truncate text-meta text-muted-foreground">
                        {KIND_LABEL[entry.kind]}, v{entry.version}
                      </span>
                    </span>
                    {behind > 0 ? (
                      <span className="inline-flex items-center gap-1 text-meta font-medium text-warning-text" title={`${behind} pinned embeds are behind`}>
                        <Pin className="size-3.5" aria-hidden="true" />
                        {behind}
                        <span className="sr-only"> pinned embeds are behind</span>
                      </span>
                    ) : null}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* The asset */}
      <div className="mk-scroll min-h-0 min-w-0 flex-1">
        <div className="grid gap-6 px-4 py-5 sm:px-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
          <section aria-labelledby="asset-title" className="min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 id="asset-title" className="text-title font-semibold text-foreground">
                    {asset.name}
                  </h2>
                  <StatusBadge status={{ label: asset.status, tone: asset.kind === "logo" ? "info" : "success" }} size="sm" />
                </div>
                <p className="mt-1 max-w-[68ch] text-body text-muted-foreground">{asset.summary}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              {asset.kind === "chart" ? (
                <Segmented
                  label="Version"
                  value={String(version)}
                  onChange={(next) => setVersionChoice(Number(next))}
                  options={[CHART_LATEST, CHART_LATEST - 1].map((entry) => ({
                    value: String(entry),
                    label: `v${entry}${entry === CHART_LATEST ? ", latest" : ""}`,
                  }))}
                />
              ) : (
                <Badge variant="outline">v{asset.version}</Badge>
              )}
              <Segmented
                label="Design system for this preview"
                value={brand}
                onChange={setBrandChoice}
                options={(["day", "night"] as Brand[]).map((entry) => ({ value: entry, label: SYSTEMS[entry].name }))}
              />
              <span className="text-caption text-muted-foreground">
                Owner {owner.name}. Updated {asset.updated}.
              </span>
            </div>
            <div className="mt-4">
              <Stage asset={asset} brand={brand} version={version} />
            </div>
            <p className="mt-3 max-w-[68ch] text-caption text-muted-foreground">
              {asset.kind === "logo"
                ? "The logo is part of the design system. A design change that carries a new logo replaces it on every site at once."
                : "The asset is drawn with design-system roles only, so it has no second version for the dark design system. Switch the preview to see it follow."}
            </p>
          </section>
          <UsedIn key={asset.id} asset={asset} />
        </div>
      </div>
    </div>
  );
}
