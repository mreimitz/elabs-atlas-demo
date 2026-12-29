/**
 * Dashboard layout, for the next version: a Northline site page with a row of metrics, three
 * linked charts and a filter bar. One selection, in the bar or in a chart, filters everything
 * on the page. The screen also says what has to exist before an assistant can build it.
 */
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Check, CircleSlash, FunctionSquare, ListFilter, Table2, X, type LucideIcon } from "lucide-react";
import { Badge, Button, cn } from "@elabs-ai/components-ui";
import { SYSTEMS, type Brand } from "../data";
import {
  BOOKINGS,
  FIELDS,
  METRIC_DEFINITIONS,
  NO_SELECTION,
  OPENING_SELECTION,
  OPERATIONS,
  bookingsFor,
  operationsFor,
  selectionCount,
  toggle,
  valueStates,
  type Field,
  type Selections,
  type ValueState,
} from "../dashboard-data";
import { ScreenHeader, Segmented } from "../shell";
import { GUTTER, SitePage } from "../site/blocks";
import { BrandLayers, BrandScope, type Device } from "../site/frame";
import { systemBrand, useMock } from "../state";
import { DeviceFrame, DeviceSwitch } from "./site-view";

const DashboardView = lazy(() => import("../site/dashboard-view"));

/* ── What the next version adds ────────────────────────────────────────────── */

type Need = "bindings" | "metrics" | "filters";
const NEEDS: { id: Need; icon: LucideIcon; title: string; text: string; carries: string }[] = [
  {
    id: "bindings",
    icon: Table2,
    title: "Table bindings",
    text: "A chart or a metric names a table in the workspace and reads its rows. Today a block holds the figures it shows.",
    carries: "Carries the four metrics and the three charts",
  },
  {
    id: "metrics",
    icon: FunctionSquare,
    title: "Shared metric definitions",
    text: "Passengers, revenue and on time are defined once, in the workspace. Every block that names one computes it the same way, on every site.",
    carries: "Carries the metrics row",
  },
  {
    id: "filters",
    icon: ListFilter,
    title: "Filter blocks",
    text: "A block that holds the selection of a page and hands it to every bound block, whichever assistant placed them.",
    carries: "Carries the filter bar and the selections made in charts",
  },
];

function Needs({ active, onActive }: { active: Need | null; onActive: (need: Need | null) => void }) {
  const [pinned, setPinned] = useState<Need | null>(null);
  return (
    <section aria-labelledby="needs-title" className="mt-5" data-testid="needs">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="needs-title" className="text-subtitle font-semibold text-foreground">
          What this page needs, and the first version does not have
        </h2>
        <p className="text-caption text-muted-foreground">Point at one to see what it carries on the page.</p>
      </div>
      <ul className="mt-3 grid divide-y divide-border rounded-lg border border-border bg-card md:grid-cols-3 md:divide-x md:divide-y-0">
        {NEEDS.map((need) => (
          <li key={need.id} className="min-w-0">
            <button
              type="button"
              aria-pressed={pinned === need.id}
              data-testid={`need-${need.id}`}
              onMouseEnter={() => onActive(need.id)}
              onMouseLeave={() => onActive(pinned)}
              onFocus={() => onActive(need.id)}
              onBlur={() => onActive(pinned)}
              onClick={() => {
                const next = pinned === need.id ? null : need.id;
                setPinned(next);
                onActive(next);
              }}
              className={cn("flex h-full w-full flex-col gap-1.5 p-4 text-start focus-ring hover:bg-accent/50", active === need.id && "bg-accent/50")}
            >
              <span className="flex items-center gap-2 text-body font-semibold text-foreground">
                <need.icon className="size-4 text-muted-foreground" aria-hidden="true" />
                {need.title}
              </span>
              <span className="text-caption text-muted-foreground">{need.text}</span>
              {need.id === "metrics" ? (
                <span className="mt-1 flex flex-col gap-0.5">
                  {METRIC_DEFINITIONS.map((metric) => (
                    <code key={metric.id} className="mk-code truncate text-meta text-foreground">
                      {metric.name.toLowerCase()} = {metric.formula}
                    </code>
                  ))}
                </span>
              ) : null}
              {need.id === "bindings" ? (
                <span className="mt-1 flex flex-col gap-0.5">
                  <code className="mk-code truncate text-meta text-foreground">bookings: {BOOKINGS.length} rows</code>
                  <code className="mk-code truncate text-meta text-foreground">operations: {OPERATIONS.length} rows</code>
                </span>
              ) : null}
              {need.id === "filters" ? (
                <code className="mk-code mt-1 truncate text-meta text-foreground">
                  {FIELDS.map((field) => field.label.toLowerCase()).join(", ")}
                </code>
              ) : null}
              <span className="mt-auto pt-1.5 text-meta text-muted-foreground">{need.carries}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ── The filter bar, a block of the page ───────────────────────────────────── */

const STATE_WORD: Record<ValueState, string> = {
  selected: "selected",
  possible: "goes with the selection",
  alternative: "not selected",
  excluded: "excluded by the selection",
};

function FilterBar({ selections, onSelect, onClear }: { selections: Selections; onSelect: (field: Field, value: string) => void; onClear: (field?: Field) => void }) {
  const states = useMemo(() => valueStates(selections), [selections]);
  const bookings = useMemo(() => bookingsFor(selections), [selections]);
  const trains = useMemo(() => operationsFor(bookings).length, [bookings]);
  const count = selectionCount(selections);
  // On a phone each field is one row that scrolls sideways. Bring a field's selection into
  // view, so what filters the page is never off the edge. Only the row moves, never the page.
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    for (const row of bar.current?.querySelectorAll<HTMLElement>("[data-filter-row]") ?? []) {
      const chosen = row.querySelector<HTMLElement>('[data-state="selected"]');
      if (!chosen || row.scrollWidth <= row.clientWidth) continue;
      const left = chosen.offsetLeft - (row.clientWidth - chosen.offsetWidth) / 2;
      row.scrollLeft = Math.max(0, left);
    }
  }, [selections]);
  return (
    <section ref={bar} aria-labelledby="filters-title" data-needs="filters" data-testid="filter-bar" className="rounded-2xl border border-border bg-surface">
      <h2 id="filters-title" className="sr-only">
        Filters
      </h2>
      <div className="grid gap-x-6 gap-y-3 p-4 sm:p-5 lg:grid-cols-[7rem_minmax(0,1fr)]">
        {FIELDS.map((field) => (
          <div key={field.id} className="contents">
            <div id={`filter-${field.id}`} className="nl-kicker text-caption font-medium text-muted-foreground lg:pt-2">
              {field.label}
            </div>
            <div
              role="group"
              aria-labelledby={`filter-${field.id}`}
              data-filter-row
              className="mk-no-scrollbar relative -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
            >
              {field.values.map((value) => {
                const state = states[field.id][value] ?? "possible";
                return (
                  <button
                    key={value}
                    type="button"
                    className="nl-value focus-ring"
                    data-state={state}
                    data-value={value}
                    aria-pressed={state === "selected"}
                    onClick={() => onSelect(field.id, value)}
                  >
                    {state === "selected" ? <Check className="size-3.5" aria-hidden="true" /> : null}
                    {state === "excluded" ? <CircleSlash className="size-3.5" aria-hidden="true" /> : null}
                    {value}
                    <span className="sr-only">, {STATE_WORD[state]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border px-4 py-2.5 sm:px-5">
        <p className="text-caption text-muted-foreground" data-testid="rows-read" aria-live="polite">
          Reading {bookings.length} of {BOOKINGS.length} booking rows and {trains} of {OPERATIONS.length} train rows.
        </p>
        <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-muted-foreground" aria-label="What the marks mean">
          <li className="flex items-center gap-1.5">
            <span className="nl-value pointer-events-none !min-h-0 !px-1 !py-0" data-state="selected" aria-hidden="true">
              <Check className="size-3" />
            </span>
            Selected
          </li>
          <li className="flex items-center gap-1.5">
            <span className="nl-value pointer-events-none size-4 !min-h-0 !p-0" aria-hidden="true" />
            Goes with it
          </li>
          <li className="flex items-center gap-1.5">
            <span className="nl-value pointer-events-none size-4 !min-h-0 !p-0" data-state="excluded" aria-hidden="true" />
            Excluded by it
          </li>
        </ul>
        <button
          type="button"
          disabled={count === 0}
          data-testid="clear-selections"
          onClick={() => onClear()}
          className="ms-auto inline-flex items-center gap-1.5 rounded-sm text-caption font-medium text-foreground underline-offset-4 focus-ring hover:underline disabled:text-muted-foreground disabled:no-underline"
        >
          <X className="size-3.5" aria-hidden="true" />
          Clear {count > 0 ? `${count} ` : ""}
          {count === 1 ? "selection" : "selections"}
        </button>
      </div>
    </section>
  );
}

/* ── The screen ────────────────────────────────────────────────────────────── */

const NAV = new Set(["nav"]);
const FOOTER = new Set(["footer"]);

export default function DashboardScreen() {
  const state = useMock();
  const [selections, setSelections] = useState<Selections>(OPENING_SELECTION);
  const [brandChoice, setBrandChoice] = useState<Brand | null>(null);
  const [device, setDevice] = useState<Device>("desktop");
  const [need, setNeed] = useState<Need | null>(null);
  const brand = brandChoice ?? systemBrand(state);
  const select = (field: Field, value: string) => setSelections((current) => toggle(current, field, value));
  return (
    <div className="mk-screen mk-scroll h-full">
      <div className="mx-auto max-w-[96rem] px-4 py-6 sm:px-6 lg:px-8">
        <ScreenHeader
          title="Dashboard layout"
          badge={<Badge variant="info">Next version</Badge>}
          description="A Sites page that reads tables. One selection, in the filter bar or in a chart, filters every chart and every figure on the page. The layout is settled here, in both Northline design systems; assistants cannot build it yet."
          actions={
            <>
              <Segmented
                label="Design system for this page"
                value={brand}
                onChange={setBrandChoice}
                options={(["day", "night"] as Brand[]).map((entry) => ({
                  value: entry,
                  label: SYSTEMS[entry].name,
                  testId: `dashboard-brand-${entry}`,
                }))}
              />
              <DeviceSwitch value={device} onChange={setDevice} />
            </>
          }
        />
        <Needs active={need} onActive={setNeed} />

        <div className="mk-stage mt-6" data-highlight={need ?? undefined} data-testid="dashboard-stage">
          <DeviceFrame device={device} address="investors.northline.example/q3-2026/ridership">
            <BrandLayers brand={brand}>
              {(layer) => (
                <BrandScope brand={layer} className="nl-frame" data-testid="dashboard-page">
                  <SitePage site="results" blocks={state.blocks.results} only={NAV} className="min-h-0" />
                  <div className={cn(GUTTER, "flex flex-col gap-6 py-10 sm:py-14")}>
                    <header className="max-w-3xl">
                      <p className="nl-kicker text-caption font-medium text-primary-text">Ridership</p>
                      <h1 className="mt-2 text-balance text-4xl text-foreground">Who travelled, where, and how they booked</h1>
                      <p className="mt-3 text-pretty text-lg text-muted-foreground">
                        Eight quarters of Northline bookings. Select a quarter, a route or a sales channel and the whole page follows.
                      </p>
                    </header>
                    <FilterBar selections={selections} onSelect={select} onClear={() => setSelections(NO_SELECTION)} />
                    <Suspense
                      fallback={
                        <div className="mk-running flex h-96 items-center justify-center rounded-2xl border border-border text-caption text-muted-foreground">
                          Reading the tables
                        </div>
                      }
                    >
                      <DashboardView selections={selections} onSelect={select} />
                    </Suspense>
                  </div>
                  <SitePage site="results" blocks={state.blocks.results} only={FOOTER} className="min-h-0" />
                </BrandScope>
              )}
            </BrandLayers>
          </DeviceFrame>
        </div>
        <p className="mt-3 flex flex-wrap items-center gap-2 text-caption text-muted-foreground">
          <Button variant="ghost" size="sm" onClick={() => setSelections(OPENING_SELECTION)}>
            Back to Q3 2026
          </Button>
          The figures are generated for the mockup. Their totals are the ones the three sites show.
        </p>
      </div>
    </div>
  );
}
