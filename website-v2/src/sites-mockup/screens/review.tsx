/**
 * Design change review: what the proposal changes, what it touches, whether it still reads,
 * and the decision, which only a person can take.
 */
import { useEffect, useState, type CSSProperties } from "react";
import { ArrowRight, Ban, Bot, Check, ChevronDown, CircleCheck, Globe, LoaderCircle, RotateCcw, Stamp, UserRoundCheck } from "lucide-react";
import { BrandLogo } from "@elabs-ai/components-icons";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Slider,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
  toast,
} from "@elabs-ai/components-ui";
import {
  ASSISTANTS,
  CONTRAST_PAIRS,
  PEOPLE,
  PROPOSAL,
  SITES,
  SITE_ORDER,
  SYSTEMS,
  TOKEN_GROUPS,
  VIEWER,
  type Brand,
  type SiteId,
} from "../data";
import { AssistantTag, Segmented } from "../shell";
import { SitePage } from "../site/blocks";
import { BrandScope, ScaledFrame } from "../site/frame";
import { awaitsAcceptance, href, liveSnapshot, useDispatch, useMock } from "../state";
import { contrast, toHex, toRgb, useTokens, type TokenReader } from "../tokens";

/* ── Before and after ──────────────────────────────────────────────────────── */

function Compare() {
  const state = useMock();
  const [site, setSite] = useState<SiteId>("launch");
  const [split, setSplit] = useState(50);
  const divider = { "--nl-compare": `${split}%` } as CSSProperties;
  return (
    <section aria-labelledby="compare-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="compare-title" className="text-subtitle font-semibold text-foreground">
          Before and after
        </h2>
        <Segmented
          label="Site to compare"
          value={site}
          onChange={setSite}
          options={SITE_ORDER.map((id) => ({
            value: id,
            name: SITES[id].name,
            className: "gap-1.5",
            label: (
              <>
                <AssistantTag site={id} className="size-4 text-[0.625rem]" />
                <span className="hidden sm:inline">{SITES[id].name}</span>
              </>
            ),
          }))}
        />
      </div>
      <div className="relative mt-3 overflow-hidden rounded-lg border border-border-strong shadow-card" data-testid="compare">
        <div className="mk-scroll h-[26rem]" tabIndex={0} role="group" aria-label={`${SITES[site].name} in Corporate v3 and Corporate v4`}>
          <ScaledFrame width={1280}>
            <div className="nl-layers nl-compare" style={divider}>
              <div className="nl-layer" data-side="before">
                <BrandScope brand="day" inert>
                  <SitePage site={site} blocks={state.blocks[site]} />
                </BrandScope>
              </div>
              <div className="nl-layer" data-side="after" aria-hidden="true">
                <BrandScope brand="night" inert>
                  <SitePage site={site} blocks={state.blocks[site]} />
                </BrandScope>
              </div>
            </div>
          </ScaledFrame>
        </div>
        <span className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-foreground" style={{ left: `${split}%` }} aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-3 start-3 rounded-sm bg-card px-2 py-0.5 text-meta font-medium text-card-foreground shadow-card">
          Corporate v3
        </span>
        <span className="pointer-events-none absolute bottom-3 end-3 rounded-sm bg-card px-2 py-0.5 text-meta font-medium text-card-foreground shadow-card">
          Corporate v4
        </span>
      </div>
      <Slider
        className="mt-3"
        aria-label="Divider between Corporate v3 and Corporate v4"
        aria-valuetext={`${split} percent of the page shows Corporate v3`}
        min={0}
        max={100}
        step={1}
        value={[split]}
        onValueChange={([value]) => setSplit(value ?? 50)}
      />
    </section>
  );
}

/* ── What changes ──────────────────────────────────────────────────────────── */

function TokenValue({ kind, value, brand }: { kind: "colour" | "font" | "length" | "logo"; value: string; brand: Brand }) {
  if (kind === "logo") {
    return (
      <BrandScope brand={brand} className="inline-flex h-10 items-center rounded-md border border-border px-3">
        <BrandLogo variant={value === "mark" ? "mark" : "lockup"} height={value === "mark" ? 22 : 18} title="" />
      </BrandScope>
    );
  }
  if (kind === "colour") {
    const hex = toHex(toRgb(value));
    return (
      <span className="inline-flex items-center gap-2">
        <span className="size-5 shrink-0 rounded-sm border border-border" style={{ background: value }} aria-hidden="true" />
        <code className="mk-code tabular-nums text-foreground">{hex}</code>
      </span>
    );
  }
  if (kind === "font") {
    const family = value.split(",")[0]?.replace(/["']/g, "").replace(/ Variable$/, "") ?? value;
    return (
      <span className="text-subtitle text-foreground" style={{ fontFamily: value }}>
        {family}
      </span>
    );
  }
  return <code className="mk-code text-foreground">{value}</code>;
}

function TokenDiff({ read }: { read: TokenReader | null }) {
  const [group, setGroup] = useState(TOKEN_GROUPS[0]!.id);
  const current = TOKEN_GROUPS.find((entry) => entry.id === group) ?? TOKEN_GROUPS[0]!;
  return (
    <section aria-labelledby="diff-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="diff-title" className="text-subtitle font-semibold text-foreground">
          What changes
        </h2>
        <Segmented
          label="Token group"
          value={group}
          onChange={setGroup}
          options={TOKEN_GROUPS.map((entry) => ({ value: entry.id, label: entry.label }))}
        />
      </div>
      <div className="mt-3 overflow-hidden rounded-lg border border-border bg-card">
        <Table data-testid="token-diff">
          <TableHeader>
            <TableRow>
              <TableHead>Role</TableHead>
              <TableHead className="hidden md:table-cell">Token</TableHead>
              <TableHead>Corporate v3</TableHead>
              <TableHead>Corporate v4</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {current.tokens.map((token) => {
              const logo = token.kind === "logo" ? (token.name.endsWith("mark") ? "mark" : "lockup") : null;
              return (
                <TableRow key={token.name}>
                  <TableCell className="font-medium text-foreground">{token.role}</TableCell>
                  <TableCell className="hidden md:table-cell">
                    <code className="mk-code text-muted-foreground">{token.name}</code>
                  </TableCell>
                  <TableCell>{read ? <TokenValue kind={token.kind} value={logo ?? read("day", token.name)} brand="day" /> : null}</TableCell>
                  <TableCell>{read ? <TokenValue kind={token.kind} value={logo ?? read("night", token.name)} brand="night" /> : null}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      <p className="mt-2 text-caption text-muted-foreground">
        The values are read from the two design systems as this page holds them. The proposal changes 96 of 241 tokens; these are the ones a visitor sees first.
      </p>
    </section>
  );
}

/* ── Impact report ─────────────────────────────────────────────────────────── */

function Ratio({ value, min }: { value: number | null; min: number }) {
  if (value === null) return <span className="text-muted-foreground">…</span>;
  const pass = value >= min;
  return (
    <span className={cn("inline-flex items-center gap-1.5 tabular-nums", pass ? "text-foreground" : "font-medium text-destructive-text")}>
      {pass ? <Check className="size-3.5 text-success-text" aria-hidden="true" /> : <Ban className="size-3.5" aria-hidden="true" />}
      {value.toFixed(1)}:1<span className="sr-only">{pass ? ", passes" : ", fails"}</span>
    </span>
  );
}

function Impact({ read }: { read: TokenReader | null }) {
  const state = useMock();
  const measure = (brand: Brand, ink: string, ground: string) => {
    if (!read) return null;
    const a = toRgb(read(brand, ink));
    const b = toRgb(read(brand, ground));
    return a && b ? contrast(a, b) : null;
  };
  const results = CONTRAST_PAIRS.map((pair) => ({ pair, day: measure("day", pair.ink, pair.ground), night: measure("night", pair.ink, pair.ground) }));
  const passing = results.filter((entry) => entry.night !== null && entry.night >= entry.pair.min).length;
  const pages = SITE_ORDER.reduce((sum, id) => sum + SITES[id].pages.length, 0);
  return (
    <section aria-labelledby="impact-title" data-testid="impact">
      <h2 id="impact-title" className="text-subtitle font-semibold text-foreground">
        Impact report
      </h2>
      <p className="mt-0.5 max-w-[72ch] text-caption text-muted-foreground">
        Written by the server when the proposal was submitted, and again whenever a site changes.
      </p>

      <dl className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
        {[
          ["Sites", String(SITE_ORDER.length)],
          ["Pages", String(pages)],
          ["Contrast pairs passing", read ? `${passing} of ${results.length}` : "…"],
          ["Content changes", "None"],
        ].map(([label, value]) => (
          <div key={label} className="bg-card px-4 py-3">
            <dt className="text-meta text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 text-kpi-sm font-semibold tabular-nums text-foreground">{value}</dd>
          </div>
        ))}
      </dl>

      <h3 className="mt-5 text-body font-semibold text-foreground">Affected sites</h3>
      <div className="mt-2 overflow-hidden rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Site</TableHead>
              <TableHead className="text-end">Pages</TableHead>
              <TableHead className="hidden text-end sm:table-cell">Blocks</TableHead>
              <TableHead>On the web</TableHead>
              <TableHead className="hidden md:table-cell">What it needs</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {SITE_ORDER.map((id) => {
              const live = liveSnapshot(state, id);
              return (
                <TableRow key={id}>
                  <TableCell>
                    <a href={href("sites", id)} className="inline-flex items-center gap-2 rounded-sm font-medium text-foreground focus-ring hover:underline">
                      <AssistantTag site={id} />
                      {SITES[id].name}
                    </a>
                  </TableCell>
                  <TableCell className="text-end tabular-nums">{SITES[id].pages.length}</TableCell>
                  <TableCell className="hidden text-end tabular-nums sm:table-cell">{state.blocks[id].length}</TableCell>
                  <TableCell>{live ? `Yes, snapshot ${live.number}` : "No"}</TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">
                    {live ? `Acceptance by ${PEOPLE[SITES[id].owner].name}` : "Nothing. It follows the design system."}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <h3 className="mt-5 text-body font-semibold text-foreground">Contrast</h3>
      <div className="mt-2 overflow-hidden rounded-lg border border-border bg-card">
        <Table data-testid="contrast">
          <TableHeader>
            <TableRow>
              <TableHead>Pair</TableHead>
              <TableHead className="hidden text-end sm:table-cell">Needs</TableHead>
              <TableHead className="text-end">Corporate v3</TableHead>
              <TableHead className="text-end">Corporate v4</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {results.map(({ pair, day, night }) => (
              <TableRow key={`${pair.ink}-${pair.ground}`}>
                <TableCell>
                  <span className="block text-foreground">{pair.what}</span>
                  <code className="mk-code text-meta text-muted-foreground">
                    {pair.ink.slice(2)} on {pair.ground.slice(2)}
                  </code>
                </TableCell>
                <TableCell className="hidden text-end tabular-nums text-muted-foreground sm:table-cell">{pair.min}:1</TableCell>
                <TableCell className="text-end">
                  <Ratio value={day} min={pair.min} />
                </TableCell>
                <TableCell className="text-end">
                  <Ratio value={night} min={pair.min} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <h3 className="mt-5 text-body font-semibold text-foreground">Why this is a major change</h3>
      <div className="mt-2 grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-4">
          <Badge variant="warning">Major</Badge>
          <ul className="mt-3 flex flex-col gap-2.5">
            {PROPOSAL.majorReasons.map((reason) => (
              <li key={reason.label} className="text-body text-foreground">
                <span className="font-medium">{reason.label}</span>
                <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-caption text-muted-foreground">
                  {reason.from}
                  <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
                  {reason.to}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 border-t border-border pt-3 text-caption text-muted-foreground">
            A major change applies in the workspace at once. On the web it reaches a site when that site accepts it.
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <Badge variant="outline">Minor, also in this proposal</Badge>
          <ul className="mt-3 flex flex-col gap-2.5">
            {PROPOSAL.minorExamples.map((example) => (
              <li key={example} className="text-body text-foreground">
                {example}
              </li>
            ))}
          </ul>
          <p className="mt-3 border-t border-border pt-3 text-caption text-muted-foreground">
            On their own these would be minor: a minor change reaches every site at once, also on the web.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ── The decision ──────────────────────────────────────────────────────────── */

function AcceptRow({ site }: { site: SiteId }) {
  const state = useMock();
  const dispatch = useDispatch();
  const [running, setRunning] = useState(false);
  const live = liveSnapshot(state, site);
  const waiting = awaitsAcceptance(state, site);
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      dispatch({ type: "check", site, value: "passed" });
      dispatch({ type: "publish", site, note: "Accepted Corporate v4" });
      toast.success(`${SITES[site].name} is on the web with Corporate v4.`);
      setRunning(false);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [running, dispatch, site]);
  return (
    <li className="flex flex-col gap-2 px-3 py-3" data-testid={`accept-${site}`} data-state={!live ? "draft" : waiting ? "waiting" : "accepted"}>
      <div className="flex items-start gap-2.5">
        <AssistantTag site={site} className="mt-0.5" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-body font-medium text-foreground">{SITES[site].name}</div>
          <div className="text-caption text-muted-foreground">
            {!live
              ? "Not on the web. It follows v4 now."
              : waiting
                ? `On the web with v3, snapshot ${live.number}. Owner ${PEOPLE[SITES[site].owner].name}.`
                : `On the web with v4, snapshot ${live.number}.`}
          </div>
        </div>
        {live && !waiting ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-success-text" aria-hidden="true" /> : null}
      </div>
      {waiting ? (
        <div className="flex flex-wrap items-center gap-2 ps-7">
          <Button size="sm" disabled={running} onClick={() => setRunning(true)}>
            {running ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Globe aria-hidden="true" />}
            {running ? "Release check running" : "Accept and publish"}
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <a href={href("publish", site)}>Open publish</a>
          </Button>
        </div>
      ) : null}
    </li>
  );
}

function Decision() {
  const state = useMock();
  const dispatch = useDispatch();
  const viewer = PEOPLE[VIEWER];
  return (
    <section aria-labelledby="decision-title" className="rounded-xl border border-border-strong bg-card shadow-card" data-testid="decision">
      <div className="flex flex-col gap-3 p-4">
        <h2 id="decision-title" className="text-subtitle font-semibold text-foreground">
          {state.approved ? "Approved" : "Decision"}
        </h2>
        {state.approved ? (
          <p className="text-body text-muted-foreground">
            By {viewer.name}, {viewer.role}. Northline Corporate is now v4 for every site that follows it.
          </p>
        ) : (
          <>
            <div className="flex items-start gap-2.5 rounded-lg bg-surface p-3">
              <UserRoundCheck className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden="true" />
              <p className="text-caption text-muted-foreground">
                <span className="font-medium text-foreground">Only a person can approve.</span> You are signed in as {viewer.name}, a reviewer of
                Northline Corporate.
              </p>
            </div>
            <Button data-testid="approve-change" onClick={() => dispatch({ type: "approve" })}>
              <Stamp aria-hidden="true" />
              Approve change
            </Button>
            <Button variant="outline" onClick={() => toast("Changes requested.", { description: `${PEOPLE[PROPOSAL.proposer].name} is told. The proposal stays open.` })}>
              Request changes
            </Button>
          </>
        )}
      </div>

      <Collapsible className="border-t border-border" defaultOpen={!state.approved}>
        <CollapsibleTrigger className="group flex w-full items-center gap-2 px-4 py-3 text-start text-caption font-medium text-foreground focus-ring">
          <Bot className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          An assistant tried to approve, and was refused
          <ChevronDown className="ms-auto size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" aria-hidden="true" />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="flex flex-col gap-2 px-4 pb-4" data-testid="agent-refusal">
            <div className="flex flex-wrap items-center gap-2">
              <code className="mk-code font-medium text-foreground">design.approve</code>
              <StatusBadge status={{ label: "Refused by the server", tone: "destructive", icon: Ban }} size="sm" />
            </div>
            <pre className="mk-code whitespace-pre-wrap rounded-md border border-border bg-code-background p-3 text-code-foreground [overflow-wrap:anywhere]">
              {`{
  `}
              <span className="k">"isError"</span>
              {`: `}
              <span className="n">true</span>
              {`,
  `}
              <span className="k">"code"</span>
              {`: `}
              <span className="s">"forbidden"</span>
              {`,
  `}
              <span className="k">"error"</span>
              {`: `}
              <span className="s">"Approval needs a person with the reviewer role."</span>
              {`,
  `}
              <span className="k">"hint"</span>
              {`: `}
              <span className="s">"An agent may propose and comment. Ask Maya Lindqvist."</span>
              {`
}`}
            </pre>
            <p className="text-caption text-muted-foreground">
              {PROPOSAL.assistant}, as an agent for {PEOPLE[PROPOSAL.proposer].name}, today at 09:14.
            </p>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {state.approved ? (
        <div className="border-t border-border">
          <h3 className="px-4 pt-3 text-caption font-semibold text-foreground">Acceptance, site by site</h3>
          <p className="px-4 pt-0.5 text-caption text-muted-foreground">A major change needs it for each site that is on the web.</p>
          <ul className="mt-1 divide-y divide-border">
            {SITE_ORDER.map((id) => (
              <AcceptRow key={id} site={id} />
            ))}
          </ul>
          <div className="border-t border-border p-2">
            <Button variant="ghost" size="sm" className="w-full" onClick={() => dispatch({ type: "revert" })}>
              <RotateCcw aria-hidden="true" />
              Undo approval, to replay
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function Thread() {
  return (
    <section aria-labelledby="thread-title">
      <h2 id="thread-title" className="text-subtitle font-semibold text-foreground">
        Discussion
      </h2>
      <ol className="mt-3 flex flex-col gap-4">
        {PROPOSAL.thread.map((entry, index) => {
          const person = PEOPLE[entry.who];
          return (
            <li key={index} className="flex gap-3">
              <Avatar className="size-7 shrink-0">
                <AvatarFallback name={person.name} />
              </Avatar>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-caption">
                  <span className="font-medium text-foreground">{person.name}</span>
                  {entry.agent ? (
                    <Badge variant="outline" className="gap-1">
                      <Bot className="size-3" aria-hidden="true" />
                      {entry.agent}, agent
                    </Badge>
                  ) : null}
                  <span className="text-muted-foreground">{entry.when}</span>
                </div>
                <p className="mt-1 text-body text-foreground">{entry.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default function ReviewScreen() {
  const state = useMock();
  const read = useTokens();
  const proposer = PEOPLE[PROPOSAL.proposer];
  return (
    <div className="mk-screen mk-scroll h-full">
      <div className="mx-auto max-w-[96rem] px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2 text-caption text-muted-foreground">
          <span>Design changes</span>
          <span aria-hidden="true">/</span>
          <span>{PROPOSAL.id}</span>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-2.5">
          <h1 className="text-display font-semibold tracking-tight text-foreground">
            {PROPOSAL.title}, “{PROPOSAL.nickname}”
          </h1>
          {state.approved ? (
            <StatusBadge status={{ label: "Approved", tone: "success" }} />
          ) : (
            <StatusBadge status={{ label: "Waiting for a reviewer", tone: "warning" }} />
          )}
          <Badge variant="outline">Major change</Badge>
        </div>
        <p className="mt-1 text-caption text-muted-foreground">
          Proposed by {proposer.name} with {PROPOSAL.assistant}. {PROPOSAL.submitted}. Northline {SYSTEMS.day.name} to {SYSTEMS.night.name}.{" "}
          {ASSISTANTS.launch.client}, Codex CLI and LM Studio built the sites it touches.
        </p>

        <div className="mt-6 grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex min-w-0 flex-col gap-8">
            <p className="max-w-[72ch] text-subtitle text-foreground">{PROPOSAL.summary}</p>
            <Compare />
            <TokenDiff read={read} />
            <Impact read={read} />
          </div>
          <div className="flex min-w-0 flex-col gap-8 xl:sticky xl:top-0 xl:self-start">
            <Decision />
            <Thread />
          </div>
        </div>
      </div>
    </div>
  );
}
