/**
 * The site editor: the block tree, the live preview, the properties of the selected block and
 * the log of what the assistant asked the server to do, including the call the server refused.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Ban,
  ChartColumn,
  FileText,
  GalleryVerticalEnd,
  LayoutPanelTop,
  ListChecks,
  Megaphone,
  PanelBottom,
  PanelTop,
  Pin,
  Play,
  RefreshCw,
  Square,
  SwatchBook,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { Badge, Button, Input, SegmentedField, StatusBadge, Switch, Textarea, Tree, cn, type TreeNode } from "@elabs-ai/components-ui";
import {
  ASSET_BY_ID,
  ASSISTANTS,
  BLOCK_LABEL,
  CHART_LATEST,
  PEOPLE,
  SITES,
  SYSTEMS,
  TONES,
  sessionLog,
  type Block,
  type BlockType,
  type LogEntry,
  type SiteId,
  type Tone,
} from "../data";
import { AssistantTag, SiteTabs } from "../shell";
import { BrandScope, DEVICES, type Device } from "../site/frame";
import { SitePreview } from "../site/preview";
import { href, systemBrand, useDispatch, useMock } from "../state";
import { DeviceSwitch } from "./site-view";

const BLOCK_ICON: Record<BlockType, LucideIcon> = {
  SiteNav: PanelTop,
  Hero: LayoutPanelTop,
  FeatureGrid: GalleryVerticalEnd,
  StatsBand: ListChecks,
  ChartEmbed: ChartColumn,
  DiagramEmbed: Workflow,
  DocumentList: FileText,
  CTASection: Megaphone,
  SiteFooter: PanelBottom,
};

const BLOCK_SOURCE: Record<BlockType, string> = {
  SiteNav: "Elabs site block",
  Hero: "Elabs marketing block",
  FeatureGrid: "Elabs marketing block",
  StatsBand: "Elabs marketing block",
  ChartEmbed: "Asset embed",
  DiagramEmbed: "Asset embed",
  DocumentList: "Asset embed",
  CTASection: "Elabs marketing block",
  SiteFooter: "Elabs site block",
};

/* ── Block tree ────────────────────────────────────────────────────────────── */

function childrenOf(block: Block): TreeNode[] {
  switch (block.type) {
    case "SiteNav":
      return block.props.links.map((link, index) => ({ id: `${block.id}/${index}`, label: link.label }));
    case "FeatureGrid":
      return block.props.features.map((feature, index) => ({ id: `${block.id}/${index}`, label: feature.title }));
    case "StatsBand":
      return block.props.stats.map((stat, index) => ({ id: `${block.id}/${index}`, label: `${stat.value} ${stat.label}` }));
    case "ChartEmbed":
    case "DiagramEmbed":
      return [
        {
          id: `${block.id}/asset`,
          label: ASSET_BY_ID[block.props.asset].name,
          icon: block.props.pin === "pinned" ? <Pin className="size-3.5" aria-hidden="true" /> : <RefreshCw className="size-3.5" aria-hidden="true" />,
        },
      ];
    case "DocumentList":
      return block.props.documents.map((id) => ({ id: `${block.id}/${id}`, label: ASSET_BY_ID[id].name }));
    case "SiteFooter":
      return block.props.columns.map((column, index) => ({ id: `${block.id}/${index}`, label: column.title }));
    default:
      return [];
  }
}

function treeOf(blocks: Block[]): TreeNode[] {
  return blocks.map((block) => {
    const Icon = BLOCK_ICON[block.type];
    const children = childrenOf(block);
    return {
      id: block.id,
      label: BLOCK_LABEL[block.type],
      icon: <Icon className="size-4" aria-hidden="true" />,
      children: children.length > 0 ? children : undefined,
    };
  });
}

/* ── Properties ────────────────────────────────────────────────────────────── */

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-caption font-medium text-foreground">{label}</span>
      {children}
      {hint ? <span className="text-meta text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <SegmentedField
      label={label}
      options={options}
      value={value}
      onValueChange={(next) => onChange(next as T)}
    />
  );
}

const TONE_SWATCH: Record<Tone, string> = { primary: "bg-primary", surface: "bg-surface", accent: "bg-accent" };

function Properties({ site, block }: { site: SiteId; block: Block }) {
  const state = useMock();
  const dispatch = useDispatch();
  const set = (props: Record<string, unknown>) => dispatch({ type: "block", site, block: block.id, props });
  const text = (key: string, label: string, value: string, long = false) => (
    <Field label={label} key={key}>
      {long ? (
        <Textarea rows={3} value={value} onChange={(event) => set({ [key]: event.target.value })} />
      ) : (
        <Input value={value} onChange={(event) => set({ [key]: event.target.value })} />
      )}
    </Field>
  );
  const fields: ReactNode[] = [];
  switch (block.type) {
    case "SiteNav":
      fields.push(text("cta", "Action label", block.props.cta));
      break;
    case "Hero":
      fields.push(
        text("eyebrow", "Eyebrow", block.props.eyebrow),
        text("title", "Title", block.props.title, true),
        text("description", "Description", block.props.description, true),
        text("primary", "Primary action", block.props.primary),
        text("secondary", "Secondary action", block.props.secondary),
        <Choice
          key="media"
          label="Media"
          value={block.props.media ?? "none"}
          options={[
            { value: "none", label: "None" },
            { value: "illustration.aurora-route", label: "Route" },
            { value: "illustration.partner-ticket", label: "Ticket" },
          ]}
          onChange={(value) => set({ media: value === "none" ? null : value })}
        />,
      );
      break;
    case "FeatureGrid":
      fields.push(
        text("heading", "Heading", block.props.heading),
        text("lede", "Lede", block.props.lede, true),
        <Choice
          key="columns"
          label="Columns"
          value={String(block.props.columns) as "2" | "3" | "4"}
          options={[
            { value: "2", label: "2" },
            { value: "3", label: "3" },
            { value: "4", label: "4" },
          ]}
          onChange={(value) => set({ columns: Number(value) })}
        />,
        <label key="ruled" className="flex items-center justify-between gap-3">
          <span className="text-caption font-medium text-foreground">Ruled grid</span>
          <Switch checked={block.props.ruled} onCheckedChange={(value) => set({ ruled: value })} />
        </label>,
      );
      break;
    case "StatsBand":
      block.props.stats.forEach((stat, index) => {
        fields.push(
          <div key={index} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-2">
            <Input
              aria-label={`Figure ${index + 1}`}
              value={stat.value}
              onChange={(event) =>
                set({ stats: block.props.stats.map((entry, at) => (at === index ? { ...entry, value: event.target.value } : entry)) })
              }
            />
            <Input
              aria-label={`Label ${index + 1}`}
              value={stat.label}
              onChange={(event) =>
                set({ stats: block.props.stats.map((entry, at) => (at === index ? { ...entry, label: event.target.value } : entry)) })
              }
            />
          </div>,
        );
      });
      break;
    case "ChartEmbed":
    case "DiagramEmbed": {
      const asset = ASSET_BY_ID[block.props.asset];
      fields.push(
        text("heading", "Heading", block.props.heading),
        text("lede", "Lede", block.props.lede, true),
        <div key="asset" className="flex flex-col gap-1.5">
          <span className="text-caption font-medium text-foreground">Asset</span>
          <a
            href={href("assets", asset.id)}
            className="flex items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2 text-body text-foreground focus-ring hover:bg-accent"
          >
            <span className="truncate">{asset.name}</span>
            <span className="shrink-0 text-caption text-muted-foreground">v{asset.version}</span>
          </a>
        </div>,
        <Choice
          key="pin"
          label="Version"
          value={block.props.pin}
          options={[
            { value: "pinned", label: "Pinned" },
            { value: "latest", label: "Follow latest" },
          ]}
          onChange={(value) =>
            set({ pin: value, version: block.type === "ChartEmbed" && value === "latest" ? CHART_LATEST : block.props.version })
          }
        />,
      );
      if (block.type === "ChartEmbed" && block.props.pin === "pinned") {
        fields.push(
          <Choice
            key="version"
            label="Pinned to"
            value={String(block.props.version) as "6" | "7"}
            options={[
              { value: "6", label: "v6" },
              { value: "7", label: "v7, latest" },
            ]}
            onChange={(value) => set({ version: Number(value) })}
          />,
        );
      }
      if (block.type === "ChartEmbed") {
        fields.push(
          <Choice
            key="layout"
            label="Layout"
            value={block.props.layout ?? "stack"}
            options={[
              { value: "stack", label: "Stacked" },
              { value: "side", label: "Text beside" },
            ]}
            onChange={(value) => set({ layout: value })}
          />,
        );
      }
      break;
    }
    case "DocumentList":
      fields.push(text("heading", "Heading", block.props.heading));
      break;
    case "CTASection":
      fields.push(
        text("title", "Title", block.props.title, true),
        text("description", "Description", block.props.description, true),
        text("primary", "Primary action", block.props.primary),
        text("secondary", "Secondary action", block.props.secondary),
        <div key="tone" className="flex flex-col gap-1.5">
          <span className="text-caption font-medium text-foreground">Tone</span>
          <BrandScope brand={systemBrand(state)} className="grid grid-cols-3 gap-2 bg-transparent" role="radiogroup" aria-label="Tone">
            {TONES.map((tone) => (
              <button
                key={tone}
                type="button"
                role="radio"
                aria-checked={block.props.tone === tone}
                data-theme={state.appearance}
                onClick={() => set({ tone })}
                className={cn(
                  "flex flex-col items-stretch gap-1.5 rounded-md border border-border bg-card p-1.5 text-start text-caption text-foreground focus-ring",
                  block.props.tone === tone && "border-foreground ring-1 ring-foreground",
                )}
              >
                <span data-theme={SYSTEMS[systemBrand(state)].theme} className={cn("h-7 rounded-sm border border-border", TONE_SWATCH[tone])} />
                <span className="px-0.5 capitalize">{tone}</span>
              </button>
            ))}
          </BrandScope>
          <span className="text-meta text-muted-foreground">A block takes a colour role. It has no field for a colour value.</span>
        </div>,
      );
      break;
    case "SiteFooter":
      fields.push(text("note", "Legal line", block.props.note));
      break;
  }
  const Icon = BLOCK_ICON[block.type];
  return (
    <div className="flex flex-col gap-4" data-testid="properties">
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-md bg-accent text-accent-foreground">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="truncate text-subtitle font-semibold text-foreground">{BLOCK_LABEL[block.type]}</h2>
          <p className="truncate text-meta text-muted-foreground">{BLOCK_SOURCE[block.type]}</p>
        </div>
      </div>
      {fields}
      <div className="flex items-start gap-2.5 rounded-lg border border-border bg-surface p-3">
        <SwatchBook className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <p className="text-caption text-muted-foreground">
          Colour, type, corner radius and spacing come from Northline {SYSTEMS[systemBrand(state)].name}.{" "}
          <a href={href("review")} className="rounded-sm text-link underline underline-offset-2 focus-ring">
            See the design change
          </a>
        </p>
      </div>
    </div>
  );
}

/* ── Assistant activity ────────────────────────────────────────────────────── */

function tint(json: string, refused: boolean): ReactNode[] {
  const parts: ReactNode[] = [];
  const pattern = /("(?:\\.|[^"\\])*")(\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d+)?/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(json))) {
    if (match.index > last) parts.push(json.slice(last, match.index));
    const [whole, string, colon] = match;
    if (string) {
      const literal = refused && !colon && (/^"#[0-9A-Fa-f]{6}"$/.test(string) || string.startsWith('"<div'));
      parts.push(
        <span key={match.index} className={colon ? "k" : literal ? "e" : "s"}>
          {string}
        </span>,
      );
      if (colon) parts.push(colon);
    } else {
      parts.push(
        <span key={match.index} className="n">
          {whole}
        </span>,
      );
    }
    last = pattern.lastIndex;
  }
  parts.push(json.slice(last));
  return parts;
}

function CallDetail({ entry }: { entry: LogEntry }) {
  const refused = entry.status === "refused";
  const response = entry.response as { error?: string; hint?: string };
  return (
    <div className="flex min-w-0 flex-col gap-3 p-4" data-testid="call-detail">
      <div className="flex flex-wrap items-center gap-2">
        <code className="mk-code font-medium text-foreground">
          {entry.tool}.{entry.verb}
        </code>
        {refused ? (
          <StatusBadge status={{ label: "Refused by the server", tone: "destructive", icon: Ban }} size="sm" />
        ) : (
          <StatusBadge status={{ label: "Done", tone: "success" }} size="sm" />
        )}
        <span className="text-meta tabular-nums text-muted-foreground">
          {entry.time}, {entry.ms} ms
        </span>
      </div>
      {refused ? (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3" data-testid="refusal">
          <p className="text-body font-medium text-foreground">{response.error}</p>
          <p className="mt-1 text-body text-muted-foreground">{response.hint}</p>
        </div>
      ) : null}
      <div className="grid gap-3 xl:grid-cols-2">
        <figure className="min-w-0">
          <figcaption className="pb-1 text-meta font-medium text-muted-foreground">The assistant sent</figcaption>
          <pre
            tabIndex={0}
            aria-label="What the assistant sent"
            className="mk-code mk-scroll max-h-64 rounded-md border border-border bg-code-background p-3 text-code-foreground focus-ring"
          >
            {tint(JSON.stringify(entry.request, null, 2), refused)}
          </pre>
        </figure>
        <figure className="min-w-0">
          <figcaption className="pb-1 text-meta font-medium text-muted-foreground">The server answered</figcaption>
          <pre
            tabIndex={0}
            aria-label="What the server answered"
            className="mk-code mk-scroll max-h-64 rounded-md border border-border bg-code-background p-3 text-code-foreground focus-ring"
          >
            {tint(JSON.stringify(entry.response, null, 2), false)}
          </pre>
        </figure>
      </div>
    </div>
  );
}

/* ── The screen ────────────────────────────────────────────────────────────── */

export default function EditorScreen({ site }: { site: SiteId }) {
  const state = useMock();
  const blocks = state.blocks[site];
  const assistant = ASSISTANTS[site];
  const log = useMemo(() => sessionLog(SITES[site]), [site]);
  const firstRefusal = log.find((entry) => entry.status === "refused");
  const [device, setDevice] = useState<Device>("desktop");
  const [selected, setSelected] = useState("hero");
  const [call, setCall] = useState(firstRefusal?.id ?? log[log.length - 1]!.id);
  const [step, setStep] = useState<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const rows = useRef<HTMLOListElement>(null);

  // A new site starts with its own log and its first refusal in view.
  const [shownSite, setShownSite] = useState(site);
  if (shownSite !== site) {
    setShownSite(site);
    setSelected("hero");
    setCall(firstRefusal?.id ?? log[log.length - 1]!.id);
    setStep(null);
  }

  // Replay: one call at a time, with a longer stop on a refusal.
  useEffect(() => {
    if (step === null) return;
    const entry = log[step];
    if (!entry) {
      setStep(null);
      return;
    }
    setCall(entry.id);
    if (entry.adds) setSelected(entry.adds);
    const timer = window.setTimeout(() => setStep(step + 1), entry.status === "refused" ? 2600 : 620);
    return () => window.clearTimeout(timer);
  }, [step, log]);

  useEffect(() => {
    stage.current?.querySelector(`[data-block="${selected}"]`)?.scrollIntoView({ block: "nearest" });
  }, [selected]);
  useEffect(() => {
    rows.current?.querySelector(`[data-call="${call}"]`)?.scrollIntoView({ block: "nearest" });
  }, [call]);

  const replaying = step !== null;
  const placed = replaying ? new Set(log.slice(0, step + 1).flatMap((entry) => (entry.adds ? [entry.adds] : []))) : null;
  const entering = replaying ? (log[step]?.adds ?? null) : null;
  const visible = placed ? blocks.filter((block) => placed.has(block.id)) : blocks;
  const block = blocks.find((entry) => entry.id === selected) ?? blocks[0]!;
  const current = log.find((entry) => entry.id === call) ?? log[0]!;
  const refusals = log.filter((entry) => entry.status === "refused").length;

  return (
    <div className="mk-screen flex h-full flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-border px-4 py-2.5 sm:px-6">
        <h1 className="sr-only">Site editor, {SITES[site].name}</h1>
        <SiteTabs screen="editor" current={site} />
        <div className="ms-auto flex flex-wrap items-center gap-2">
          <DeviceSwitch value={device} onChange={setDevice} />
          <Button variant="outline" size="sm" data-testid="replay" onClick={() => setStep(replaying ? null : 0)}>
            {replaying ? <Square aria-hidden="true" /> : <Play aria-hidden="true" />}
            {replaying ? "Stop replay" : "Replay session"}
          </Button>
          <Button size="sm" asChild>
            <a href={href("publish", site)}>Publish</a>
          </Button>
        </div>
      </div>

      <div className="mk-scroll grid min-h-0 flex-1 lg:grid-cols-[15rem_minmax(0,1fr)_19rem] lg:grid-rows-[minmax(0,1fr)_minmax(0,19rem)] lg:overflow-hidden">
        {/* Block tree */}
        <section aria-labelledby="tree-title" className="flex min-h-0 flex-col border-b border-border lg:row-span-2 lg:border-b-0 lg:border-e">
          <div className="flex items-baseline justify-between gap-2 px-4 pb-2 pt-4">
            <h2 id="tree-title" className="text-caption font-semibold text-foreground">
              Blocks
            </h2>
            <span className="text-meta text-muted-foreground">
              {SITES[site].pages[0]}, page 1 of {SITES[site].pages.length}
            </span>
          </div>
          <div className="mk-scroll max-h-64 min-h-0 flex-1 px-2 pb-3 lg:max-h-none" data-testid="block-tree">
            <Tree
              aria-label="Blocks of this page"
              nodes={treeOf(visible)}
              selectionMode="single"
              selectedIds={[selected]}
              expandOn="chevron"
              onSelectionChange={(ids) => {
                const id = ids[0];
                if (id) setSelected(id.split("/")[0]!);
              }}
            />
          </div>
          <div className="border-t border-border px-4 py-3 text-meta text-muted-foreground">
            A page is built from approved blocks and asset embeds. It takes no HTML, CSS or script.
          </div>
        </section>

        {/* Preview */}
        <section aria-label="Live preview" ref={stage} className="mk-scroll mk-paper min-h-96 border-b border-border p-3 sm:p-5 lg:min-h-0" data-testid="editor-stage">
          <div className={cn("mx-auto overflow-hidden rounded-lg border border-border-strong bg-card shadow-card", device === "phone" && "max-w-[24.375rem]", device === "tablet" && "max-w-[51.25rem]")}>
            <SitePreview
              site={site}
              width={DEVICES[device].width}
              selected={selected}
              onSelect={setSelected}
              only={placed}
              entering={entering}
              marks
            />
          </div>
        </section>

        {/* Properties */}
        <section aria-label="Properties" className="mk-scroll min-h-0 border-b border-border p-4 lg:border-s">
          <Properties site={site} block={block} />
        </section>

        {/* Assistant activity */}
        <section aria-labelledby="activity-title" className="flex min-h-0 flex-col lg:col-span-2" data-testid="activity">
          <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-border px-4 py-2">
            <h2 id="activity-title" className="text-caption font-semibold text-foreground">
              Assistant activity
            </h2>
            <span className="flex items-center gap-1.5 text-caption text-muted-foreground">
              <AssistantTag site={site} className="size-4 text-[0.625rem]" />
              {assistant.client}, an agent for {PEOPLE[assistant.agentFor].name}
            </span>
            <span className="ms-auto flex items-center gap-2 text-meta text-muted-foreground">
              {log.length} calls
              {refusals > 0 ? <Badge variant="destructive">{refusals} refused</Badge> : <Badge variant="outline">None refused</Badge>}
            </span>
          </div>
          <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
            <ol ref={rows} className="mk-scroll max-h-72 min-h-0 border-b border-border lg:max-h-none lg:border-b-0 lg:border-e" aria-label="Calls, oldest first">
              {log.map((entry, index) => {
                const future = replaying && index > step;
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      data-call={entry.id}
                      data-status={entry.status}
                      data-current={entry.id === call ? "true" : undefined}
                      aria-current={entry.id === call ? "true" : undefined}
                      onClick={() => {
                        setCall(entry.id);
                        if (entry.adds) setSelected(entry.adds);
                      }}
                      className={cn(
                        "mk-log-row grid w-full grid-cols-[4.25rem_minmax(0,1fr)_auto] items-baseline gap-2 px-4 py-1.5 text-start focus-ring hover:bg-table-row-hover",
                        future && "opacity-40",
                      )}
                    >
                      <span className="text-meta tabular-nums text-muted-foreground">{entry.time}</span>
                      <span className="min-w-0 truncate text-caption text-foreground">
                        <code className="mk-code font-medium">
                          {entry.tool}.{entry.verb}
                        </code>{" "}
                        <span className="text-muted-foreground">{entry.summary}</span>
                      </span>
                      {entry.status === "refused" ? (
                        <span className="inline-flex items-center gap-1 text-meta font-medium text-destructive-text">
                          <Ban className="size-3.5" aria-hidden="true" />
                          Refused
                        </span>
                      ) : (
                        <span className="text-meta tabular-nums text-muted-foreground">{entry.ms} ms</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>
            <div className="mk-scroll min-h-0">
              <CallDetail entry={current} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
