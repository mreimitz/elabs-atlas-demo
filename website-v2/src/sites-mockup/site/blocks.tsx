/**
 * The block renderer. A Northline site is a list of blocks, and this file is the only place
 * that turns a block into markup. The overview, the site view, the editor and the asset
 * library all draw sites through it, which is why they can never disagree.
 *
 * Hero, FeatureGrid, StatsBand and CTASection are the Elabs marketing blocks as published.
 * SiteNav and SiteFooter are not published as a package, so they are composed here from the
 * same parts their originals use (TopNav, Button, BrandLogo).
 */
import { lazy, Suspense, useState, type MouseEvent, type ReactNode } from "react";
import {
  BedDouble,
  Bike,
  Clock,
  FileSignature,
  FlaskConical,
  Handshake,
  KeyRound,
  Leaf,
  MapPin,
  Menu,
  Pin,
  RefreshCw,
  Rocket,
  Ticket,
  TrainFront,
  UtensilsCrossed,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { BrandLogo } from "@elabs-ai/components-icons";
import { CTASection, FeatureGrid, Hero, StatsBand } from "@elabs-ai/components-marketing";
import { Button, TopNav, cn } from "@elabs-ai/components-ui";
import {
  ASSET_BY_ID,
  BLOCK_LABEL,
  CHART_LATEST,
  DOCUMENT_META,
  type AssetId,
  type Block,
  type IconName,
  type SiteId,
  type Tone,
} from "../data";
import { AuroraRoute, BookingDiagram, DocumentCover, PartnerTicket } from "./art";

const PassengersChart = lazy(() => import("./chart"));

const ICONS: Record<IconName, LucideIcon> = {
  bed: BedDouble,
  dinner: UtensilsCrossed,
  pin: MapPin,
  bike: Bike,
  zap: Zap,
  ticket: Ticket,
  train: TrainFront,
  handshake: Handshake,
  clock: Clock,
  leaf: Leaf,
  sign: FileSignature,
  key: KeyRound,
  flask: FlaskConical,
  rocket: Rocket,
};

export const GUTTER = "mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10";

/** Links inside a previewed site move within the preview; they never leave the mockup. */
function toBlock(event: MouseEvent<HTMLElement>, id: string) {
  event.preventDefault();
  const page = event.currentTarget.closest("[data-site-page]");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  page?.querySelector(`[data-block="${id}"]`)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}
const stay = (event: MouseEvent<HTMLElement>) => event.preventDefault();
const here = () => window.location.hash || "#/overview";

export function ChartFallback({ className }: { className?: string }) {
  return (
    <div className={cn("flex min-h-96 items-end gap-3 rounded-xl border border-border bg-card p-6", className)} aria-hidden="true">
      {[52, 48, 58, 64, 60, 59, 70, 76].map((height, index) => (
        <span key={index} className="mk-running flex-1 rounded-t-sm bg-muted" style={{ height: `${height}%` }} />
      ))}
    </div>
  );
}

function AssetArt({ id }: { id: AssetId }) {
  if (id === "illustration.aurora-route") return <AuroraRoute />;
  if (id === "illustration.partner-ticket") return <PartnerTicket />;
  return null;
}

function SectionHead({ heading, lede, className }: { heading: string; lede?: string; className?: string }) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <h2 className="text-balance text-3xl text-foreground">{heading}</h2>
      {lede ? <p className="mt-3 text-pretty text-lg text-muted-foreground">{lede}</p> : null}
    </div>
  );
}

const TONE_CLASS: Record<Tone, string> = {
  primary: "",
  surface: "border border-border bg-surface text-foreground",
  accent: "bg-accent text-accent-foreground",
};

function renderBlock(block: Block, site: SiteId): ReactNode {
  switch (block.type) {
    case "SiteNav":
      return <NorthlineNav links={block.props.links} cta={block.props.cta} />;
    case "Hero": {
      const first = block.props.media ? "features" : "stats";
      return (
        <Hero
          animate={false}
          className="px-5 py-14 sm:px-8 sm:py-20 lg:px-10"
          eyebrow={block.props.eyebrow}
          title={block.props.title}
          description={block.props.description}
          actions={
            <>
              <Button size="lg" onClick={(event) => toBlock(event, "cta")}>
                {block.props.primary}
              </Button>
              <Button size="lg" variant="outline" onClick={(event) => toBlock(event, first)}>
                {block.props.secondary}
              </Button>
            </>
          }
          media={block.props.media ? <AssetArt id={block.props.media} /> : undefined}
        />
      );
    }
    case "FeatureGrid":
      return (
        <div className={cn(GUTTER, "py-12 sm:py-16")}>
          <SectionHead heading={block.props.heading} lede={block.props.lede} />
          <FeatureGrid
            animate={false}
            className={block.props.ruled ? "mt-10 border-b border-e border-dashed border-rule-strong" : "mt-10 gap-x-8 gap-y-10"}
            columns={block.props.columns}
            ruled={block.props.ruled}
            features={block.props.features.map((feature) => {
              const Icon = ICONS[feature.icon];
              return { title: feature.title, description: feature.description, icon: <Icon aria-hidden="true" /> };
            })}
          />
        </div>
      );
    case "StatsBand":
      return (
        <div className={cn(GUTTER, "nl-stats py-8 sm:py-10")}>
          <StatsBand animate={false} stats={block.props.stats} />
        </div>
      );
    case "ChartEmbed": {
      const side = block.props.layout === "side";
      return (
        <div className={cn(GUTTER, "py-14 sm:py-20", side && "grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]")}>
          <SectionHead heading={block.props.heading} lede={block.props.lede} className={side ? "lg:pt-6" : undefined} />
          <div className={side ? "min-w-0" : "mt-10"}>
            <Suspense fallback={<ChartFallback />}>
              <PassengersChart version={block.props.version} />
            </Suspense>
          </div>
        </div>
      );
    }
    case "DiagramEmbed":
      return (
        <div className={cn(GUTTER, "py-14 sm:py-20")}>
          <SectionHead heading={block.props.heading} lede={block.props.lede} />
          <BookingDiagram className="mt-10" />
        </div>
      );
    case "DocumentList":
      return (
        <div className={cn(GUTTER, "py-14 sm:py-20")}>
          <SectionHead heading={block.props.heading} />
          <ul className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {block.props.documents.map((id) => {
              const asset = ASSET_BY_ID[id];
              const meta = DOCUMENT_META[id];
              return (
                <li key={id} className="flex min-w-0 items-center gap-4 rounded-xl border border-border bg-card p-4">
                  <DocumentCover id={id} thumb />
                  <div className="min-w-0 flex-1">
                    <div className="line-clamp-2 font-medium text-foreground">{asset.name}</div>
                    <div className="text-caption text-muted-foreground">
                      PDF, {meta?.pages} pages. Updated {asset.updated}.
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={stay}>
                    Download
                  </Button>
                </li>
              );
            })}
          </ul>
        </div>
      );
    case "CTASection":
      return (
        <div className={cn(GUTTER, "py-14 sm:py-20")}>
          <CTASection
            animate={false}
            className={TONE_CLASS[block.props.tone]}
            title={block.props.title}
            description={block.props.description}
            actions={
              <>
                <Button size="lg" variant={block.props.tone === "primary" ? "secondary" : "default"} onClick={stay}>
                  {block.props.primary}
                </Button>
                <Button
                  size="lg"
                  variant="link"
                  className={block.props.tone === "primary" ? "text-primary-foreground" : undefined}
                  onClick={stay}
                >
                  {block.props.secondary}
                </Button>
              </>
            }
          />
        </div>
      );
    case "SiteFooter":
      return (
        <footer className="mt-6 border-t border-border bg-surface">
          <div className={cn(GUTTER, "py-12")}>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_repeat(4,minmax(0,1fr))]">
              <div className="sm:col-span-2 lg:col-span-1">
                <BrandLogo variant="lockup" height={26} title="Northline" />
                <p className="mt-3 max-w-xs text-caption text-muted-foreground">
                  Electric trains across northern Europe, by day and by night.
                </p>
              </div>
              {block.props.columns.map((column) => (
                <div key={column.title} className="flex flex-col gap-2">
                  <h2 className="text-caption text-muted-foreground">{column.title}</h2>
                  <ul className="flex flex-col gap-1.5">
                    {column.links.map((link) => (
                      <li key={link}>
                        <a href={here()} onClick={stay} className="rounded-sm text-body text-muted-foreground hover:text-foreground focus-ring">
                          {link}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-6 text-caption text-muted-foreground">
              <span>{block.props.note}</span>
              <span>{site === "results" ? "Investor relations: ir@northline.example" : "Customer service: +46 40 555 01 00"}</span>
            </div>
          </div>
        </footer>
      );
  }
}

function NorthlineNav({ links, cta }: { links: { label: string; to: string }[]; cta: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <TopNav
        data-slot="site-nav"
        className="static h-16 gap-6 px-5 sm:px-8 lg:px-10"
        start={
          <a href={here()} onClick={stay} className="flex items-center rounded-md focus-ring">
            <BrandLogo variant="lockup" height={26} title="Northline" />
          </a>
        }
        end={
          <>
            <Button size="sm" className="hidden sm:inline-flex" onClick={(event) => toBlock(event, "cta")}>
              {cta}
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="md:hidden"
              aria-expanded={open}
              aria-label={open ? "Close the menu" : "Open the menu"}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </Button>
          </>
        }
      >
        <nav aria-label="Northline" className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <a
              key={link.label}
              href={here()}
              onClick={(event) => toBlock(event, link.to)}
              className="rounded-md px-3 py-2 text-body text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-ring"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </TopNav>
      {open ? (
        <nav aria-label="Northline menu" className="flex flex-col gap-1 border-b border-border bg-surface-elevated px-5 py-3 md:hidden">
          {links.map((link) => (
            <a
              key={link.label}
              href={here()}
              onClick={(event) => {
                setOpen(false);
                toBlock(event, link.to);
              }}
              className="rounded-md px-3 py-2.5 text-body text-foreground hover:bg-accent hover:text-accent-foreground focus-ring"
            >
              {link.label}
            </a>
          ))}
          <Button
            className="mt-2 sm:hidden"
            onClick={(event) => {
              setOpen(false);
              toBlock(event, "cta");
            }}
          >
            {cta}
          </Button>
        </nav>
      ) : null}
    </div>
  );
}

/** What an embed shows, for the workspace marks on a preview. */
export function embedNote(block: Block): { text: string; behind: boolean } | null {
  if (block.type !== "ChartEmbed" && block.type !== "DiagramEmbed") return null;
  const latest = block.type === "ChartEmbed" ? CHART_LATEST : block.props.version;
  if (block.props.pin === "latest") return { text: `Follows latest, v${latest}`, behind: false };
  const behind = block.props.version < latest;
  return { text: behind ? `Pinned v${block.props.version}, v${latest} is approved` : `Pinned v${block.props.version}`, behind };
}

export interface SitePageProps {
  site: SiteId;
  blocks: Block[];
  /** The editor: the selected block, and what a click on a block does. */
  selected?: string | null;
  onSelect?: (id: string) => void;
  /** Replay of an assistant session: only these blocks are on the page yet. */
  only?: ReadonlySet<string> | null;
  entering?: string | null;
  /** Workspace marks: show on each embed which version it shows. */
  marks?: boolean;
  /** The workspace's own appearance, for the marks drawn over the site. */
  appearance?: "light" | "dark";
  className?: string;
}

export function SitePage({ site, blocks, selected, onSelect, only, entering, marks, appearance = "light", className }: SitePageProps) {
  const shown = only ? blocks.filter((block) => only.has(block.id)) : blocks;
  return (
    <div data-site-page={site} className={cn("min-h-40 bg-background", onSelect && "mk-editing", className)}>
      {shown.map((block) => {
        const note = marks ? embedNote(block) : null;
        return (
          <section
            key={block.id}
            className={cn("nl-block scroll-mt-16", block.type === "SiteNav" && "sticky top-0 z-20")}
            data-block={block.id}
            data-block-type={block.type}
            data-selected={selected === block.id ? "true" : undefined}
            data-entering={entering === block.id ? "true" : undefined}
            onClickCapture={
              onSelect
                ? (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    onSelect(block.id);
                  }
                : undefined
            }
          >
            {renderBlock(block, site)}
            {selected === block.id ? (
              <span data-theme={appearance} className="nl-block-tag px-2 py-0.5 text-meta font-medium">
                {BLOCK_LABEL[block.type]}
              </span>
            ) : null}
            {note ? (
              <span
                data-theme={appearance}
                data-embed-note={note.behind ? "behind" : "current"}
                className="absolute end-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 text-meta font-medium text-card-foreground shadow-card"
              >
                {block.type !== "SiteNav" && "pin" in block.props && block.props.pin === "pinned" ? (
                  <Pin className="size-3" aria-hidden="true" />
                ) : (
                  <RefreshCw className="size-3" aria-hidden="true" />
                )}
                {note.text}
              </span>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
