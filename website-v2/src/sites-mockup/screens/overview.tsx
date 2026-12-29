/**
 * Overview: the three Northline sites side by side, each built by a different assistant, and
 * the one design change that restyles all of them.
 */
import { ArrowRight, ChartColumn, Check, ExternalLink, Globe, PencilLine, RotateCcw, Shapes, Stamp, UserRoundCheck, Workflow } from "lucide-react";
import { BrandLogo } from "@elabs-ai/components-icons";
import { Badge, Button, StatusBadge, cn, toast } from "@elabs-ai/components-ui";
import { ASSISTANTS, PEOPLE, PROPOSAL, SITES, SITE_ORDER, SYSTEMS, VIEWER, type Brand, type SiteId } from "../data";
import { AssistantTag, ScreenHeader } from "../shell";
import { BrandScope } from "../site/frame";
import { embedNote } from "../site/blocks";
import { SitePreview } from "../site/preview";
import { awaitsAcceptance, href, liveSnapshot, systemBrand, useDispatch, useMock } from "../state";

export const CLAIM = "Any AI. Same assets, same components, same result. All yours.";
export const CLAIM_NOTE = "Same components, data and brand. Not identical pages.";

/** A design system at a glance: its logo, its type and its four main colours. */
export function BrandSwatch({ brand, className }: { brand: Brand; className?: string }) {
  const system = SYSTEMS[brand];
  return (
    <BrandScope brand={brand} className={cn("flex min-w-0 flex-1 flex-col justify-between gap-5 p-4", className)}>
      <BrandLogo variant="lockup" height={22} title={`Northline logo in ${system.name}`} />
      <div>
        <div className="nl-figure text-4xl leading-none">Aa</div>
        <div className="mt-3 flex gap-1.5" aria-hidden="true">
          {["bg-primary", "bg-foreground", "bg-accent", "bg-surface"].map((role) => (
            <span key={role} className={cn("size-4 rounded-full border border-border", role)} />
          ))}
        </div>
      </div>
      <div className="text-meta text-muted-foreground">
        <span className="font-medium text-foreground">{system.name}</span>
        <br />
        {system.scheme}, {system.face}
      </div>
    </BrandScope>
  );
}

function DesignChange() {
  const state = useMock();
  const dispatch = useDispatch();
  const waiting = SITE_ORDER.filter((id) => awaitsAcceptance(state, id));
  const proposer = PEOPLE[PROPOSAL.proposer];
  return (
    <section
      aria-labelledby="design-change-title"
      data-testid="design-change"
      className="overflow-hidden rounded-xl border border-border-strong bg-card shadow-card"
    >
      <div className="grid lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        <div className="relative flex min-h-44 items-stretch border-b border-border lg:border-b-0 lg:border-e">
          <BrandSwatch brand="day" />
          <BrandSwatch brand="night" className="ps-7" />
          <span
            className="absolute start-1/2 top-1/2 flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card text-card-foreground shadow-card rtl:translate-x-1/2"
            aria-hidden="true"
          >
            <ArrowRight className="size-4" />
          </span>
        </div>
        <div className="flex flex-col gap-3 p-5">
          <div className="flex flex-wrap items-center gap-2">
            {state.approved ? (
              <StatusBadge status={{ label: "Approved", tone: "success" }} />
            ) : (
              <StatusBadge status={{ label: "Waiting for your approval", tone: "warning" }} />
            )}
            <Badge variant="outline">Major change</Badge>
            <span className="text-caption text-muted-foreground">
              {PROPOSAL.id}, proposed by {proposer.name} with {PROPOSAL.assistant}
            </span>
          </div>
          <h2 id="design-change-title" className="text-title font-semibold text-foreground">
            {state.approved ? "Northline Corporate is now v4, “Night line”" : "Design change: Corporate v4, “Night line”"}
          </h2>
          {state.approved ? (
            <p className="max-w-[70ch] text-body text-muted-foreground">
              Approved by {PEOPLE[VIEWER].name}. Every site in the workspace follows the new design system.{" "}
              {waiting.length > 0
                ? "A major change reaches a site that is on the web only when it is accepted for that site:"
                : "Every site on the web has accepted it."}
            </p>
          ) : (
            <p className="max-w-[70ch] text-body text-muted-foreground">
              Light and sans-serif becomes dark and serif, with a new logo. One approval restyles every site that follows
              Northline Corporate: 3 sites, 11 pages. No site content changes.
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {state.approved ? (
              <>
                {waiting.map((id) => (
                  <Button
                    key={id}
                    size="sm"
                    onClick={() => {
                      dispatch({ type: "publish", site: id, note: "Accepted Corporate v4" });
                      toast.success(`${SITES[id].name} is on the web with Corporate v4.`);
                    }}
                  >
                    <Check aria-hidden="true" />
                    Accept for {SITES[id].name}
                  </Button>
                ))}
                <Button variant="outline" size="sm" asChild>
                  <a href={href("review")}>Open the review</a>
                </Button>
                <Button variant="ghost" size="sm" onClick={() => dispatch({ type: "revert" })}>
                  <RotateCcw aria-hidden="true" />
                  Undo, to replay
                </Button>
              </>
            ) : (
              <>
                <Button data-testid="approve-change" onClick={() => dispatch({ type: "approve" })}>
                  <Stamp aria-hidden="true" />
                  Approve change
                </Button>
                <Button variant="outline" asChild>
                  <a href={href("review")}>Review the proposal</a>
                </Button>
                <span className="flex items-center gap-1.5 text-caption text-muted-foreground">
                  <UserRoundCheck className="size-4" aria-hidden="true" />
                  Only a person can approve. Assistants cannot.
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function SiteCard({ id, index }: { id: SiteId; index: number }) {
  const state = useMock();
  const site = SITES[id];
  const assistant = ASSISTANTS[id];
  const live = liveSnapshot(state, id);
  const waiting = awaitsAcceptance(state, id);
  return (
    <article
      data-testid={`site-card-${id}`}
      data-brand={systemBrand(state)}
      className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-card"
    >
      <header className="flex items-start gap-3 px-4 pb-3 pt-4">
        <AssistantTag site={id} className="mt-0.5 size-6 text-caption" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-subtitle font-semibold text-foreground">
            <a href={href("sites", id)} className="rounded-sm focus-ring hover:underline">
              {site.name}
            </a>
          </h2>
          <p className="truncate text-caption text-muted-foreground">
            {site.purpose}, built with <span className="font-medium text-foreground">{assistant.client}</span>
          </p>
        </div>
      </header>
      <div
        className="mk-scroll h-80 border-y border-border bg-canvas lg:h-[27rem]"
        tabIndex={0}
        role="group"
        aria-label={`${site.name}, full page. Scroll to read it.`}
      >
        <SitePreview site={id} delay={index * 140} still />
      </div>
      <footer className="flex items-center gap-2 py-2 pe-2 ps-4">
        <span className="flex min-w-0 flex-1 items-center gap-1.5 text-caption text-muted-foreground">
          <Globe className="size-3.5 shrink-0" aria-hidden="true" />
          {live ? (
            <span className="truncate">
              {waiting ? "On the web: still v3" : `On the web, ${SYSTEMS[live.brand].name}`}
            </span>
          ) : (
            <span className="truncate">Not on the web yet</span>
          )}
        </span>
        <span className="flex shrink-0 items-center">
          <Button variant="ghost" size="sm" asChild>
            <a href={href("sites", id)}>
              <ExternalLink aria-hidden="true" />
              Open
            </a>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <a href={href("editor", id)}>
              <PencilLine aria-hidden="true" />
              Edit
            </a>
          </Button>
        </span>
      </footer>
    </article>
  );
}

function SharedAssets() {
  const state = useMock();
  const chartUse = SITE_ORDER.map((id) => {
    const block = state.blocks[id].find((entry) => entry.type === "ChartEmbed");
    const note = block ? embedNote(block) : null;
    return { id, text: note?.text ?? "", behind: note?.behind ?? false };
  });
  const rows = [
    {
      icon: ChartColumn,
      name: "Passengers by quarter",
      kind: "Chart",
      to: href("assets", "chart.passengers"),
      uses: chartUse,
    },
    {
      icon: Workflow,
      name: "Booking to boarding",
      kind: "Diagram",
      to: href("assets", "diagram.booking"),
      uses: SITE_ORDER.map((id) => ({ id, text: "Follows latest, v3", behind: false })),
    },
    {
      icon: Shapes,
      name: "Northline logo",
      kind: "Logo",
      to: href("assets", "logo.northline"),
      uses: SITE_ORDER.map((id) => ({ id, text: `From ${SYSTEMS[systemBrand(state)].name}`, behind: false })),
    },
  ];
  return (
    <section aria-labelledby="shared-title">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="shared-title" className="text-subtitle font-semibold text-foreground">
          One set of assets behind all three
        </h2>
        <a href={href("assets")} className="rounded-sm text-body text-link focus-ring hover:underline">
          Open the asset library
        </a>
      </div>
      <ul className="mt-3 divide-y divide-border rounded-xl border border-border bg-card">
        {rows.map((row) => (
          <li key={row.name}>
            <a href={row.to} className="grid items-center gap-x-4 gap-y-2 px-4 py-3 focus-ring hover:bg-table-row-hover lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
              <span className="flex min-w-0 items-center gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-accent text-accent-foreground">
                  <row.icon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-body font-medium text-foreground">{row.name}</span>
                  <span className="block text-meta text-muted-foreground">{row.kind}</span>
                </span>
              </span>
              <span className="grid gap-x-4 gap-y-1 sm:grid-cols-3">
                {row.uses.map((use) => (
                  <span key={use.id} className="flex min-w-0 items-center gap-2 text-caption text-muted-foreground">
                    <AssistantTag site={use.id} className="size-4 text-[0.625rem]" />
                    <span className={cn("truncate", use.behind && "text-warning-text")}>{use.text}</span>
                  </span>
                ))}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function OverviewScreen() {
  return (
    <div className="mk-screen mk-scroll h-full">
      <div className="mx-auto flex max-w-[104rem] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <ScreenHeader
          title={<span data-testid="claim">{CLAIM}</span>}
          description="Three Northline sites, each put together by a different assistant from the blocks and assets this workspace has approved."
          actions={
            <Button variant="outline" size="sm" asChild>
              <a href={href("connect")}>Connect an assistant</a>
            </Button>
          }
        />
        <DesignChange />
        <div className="grid gap-5 lg:grid-cols-3">
          {SITE_ORDER.map((id, index) => (
            <SiteCard key={id} id={id} index={index} />
          ))}
        </div>
        <p className="-mt-2 text-caption text-muted-foreground" data-testid="claim-note">
          {CLAIM_NOTE} Each assistant chose its own blocks and their order.
        </p>
        <SharedAssets />
      </div>
    </div>
  );
}
