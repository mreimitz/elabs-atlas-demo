/**
 * Northline's shared assets as they are drawn inside a site: two illustrations, the booking
 * diagram, document covers and the logo. Each one is built from design-system roles only, which
 * is why it changes with the design system and needs no second version.
 */
import { BrandLogo } from "@elabs-ai/components-icons";
import { cn } from "@elabs-ai/components-ui";
import { ASSET_BY_ID, DOCUMENT_META, FLOW_NODES, type AssetId } from "../data";

/* ── Illustration: the Aurora route ────────────────────────────────────────── */

const STOPS = [
  { name: "Berlin Hbf", time: "18:42", x: 150, y: 388, anchor: "start", dx: 18, dy: 5, terminal: true },
  { name: "Hamburg", time: "20:51", x: 92, y: 330, anchor: "start", dx: 18, dy: 5, terminal: false },
  { name: "Copenhagen", time: "01:28", x: 170, y: 198, anchor: "end", dx: -16, dy: -12, terminal: false },
  { name: "Malmö", time: "02:14", x: 222, y: 198, anchor: "start", dx: 6, dy: 32, terminal: false },
  { name: "Stockholm C", time: "09:02", x: 446, y: 90, anchor: "end", dx: 8, dy: 36, terminal: true },
] as const;

const STARS: [number, number, number][] = [
  [44, 52, 1.6], [118, 96, 1.2], [206, 44, 1.8], [282, 128, 1.2], [340, 36, 1.4], [512, 60, 1.6], [498, 168, 1.2],
  [388, 214, 1.4], [300, 262, 1.2], [470, 290, 1.8], [364, 344, 1.2], [520, 392, 1.4], [252, 372, 1.2], [36, 196, 1.4],
  [420, 400, 1.2], [60, 404, 1.6],
];

export function AuroraRoute({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 440"
      role="img"
      aria-label="Route of the Aurora sleeper: Berlin 18:42, Hamburg 20:51, Copenhagen 01:28, Malmö 02:14, Stockholm 09:02."
      className={cn("block h-auto w-full rounded-2xl border border-border bg-surface font-sans", className)}
    >
      {/* Latitude lines, as on a route map. */}
      <g className="fill-none stroke-rule-strong" strokeDasharray="2 6" strokeWidth="1">
        <path d="M-20 318 Q280 246 580 318" />
        <path d="M-20 214 Q280 142 580 214" />
        <path d="M-20 110 Q280 38 580 110" />
      </g>
      <g className="fill-muted-foreground text-[11px]">
        <text x="532" y="322" textAnchor="end">53° N</text>
        <text x="532" y="218" textAnchor="end">56° N</text>
        <text x="532" y="114" textAnchor="end">59° N</text>
      </g>
      <g className="fill-border-strong">
        {STARS.map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
        ))}
      </g>
      {/* The pole star the route runs towards. */}
      <path className="fill-primary" d="M446 16 L450.6 31.4 L466 36 L450.6 40.6 L446 56 L441.4 40.6 L426 36 L441.4 31.4 Z" />
      {/* The line. */}
      <path
        className="fill-none stroke-primary"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M150 388 L92 330 L92 276 L170 198 L222 198 L330 90 L446 90"
      />
      {/* The train, asleep somewhere north of Malmö. */}
      <g transform="translate(276 144) rotate(-45)">
        <rect className="fill-foreground" x="-24" y="-7" width="48" height="14" rx="5" />
        <rect className="fill-background" x="-17" y="-3" width="7" height="6" rx="1.5" />
        <rect className="fill-background" x="-5" y="-3" width="7" height="6" rx="1.5" />
        <rect className="fill-background" x="7" y="-3" width="7" height="6" rx="1.5" />
      </g>
      {STOPS.map((stop) => (
        <g key={stop.name}>
          <circle
            className="fill-background stroke-foreground"
            cx={stop.x}
            cy={stop.y}
            r={stop.terminal ? 9 : 6.5}
            strokeWidth={stop.terminal ? 4 : 3}
          />
          <text
            className="fill-foreground text-[15px] font-semibold"
            x={stop.x + stop.dx}
            y={stop.y + stop.dy}
            textAnchor={stop.anchor}
          >
            {stop.name}
            <tspan className="fill-muted-foreground font-normal tabular-nums" dx="8">
              {stop.time}
            </tspan>
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ── Illustration: a partner's ticket ──────────────────────────────────────── */

/** A fixed pattern that reads as a code to scan. It encodes nothing. */
function codeCells(): boolean[] {
  const size = 13;
  const cells: boolean[] = [];
  const corner = (row: number, col: number) => {
    const inBox = (r: number, c: number) => row >= r && row < r + 4 && col >= c && col < c + 4;
    const ring = (r: number, c: number) =>
      inBox(r, c) && (row === r || row === r + 3 || col === c || col === c + 3);
    if (inBox(0, 0)) return ring(0, 0);
    if (inBox(0, size - 4)) return ring(0, size - 4);
    if (inBox(size - 4, 0)) return ring(size - 4, 0);
    return null;
  };
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      const fixed = corner(row, col);
      cells.push(fixed ?? (row * 7 + col * 13 + ((row * col) % 5)) % 3 !== 0);
    }
  }
  return cells;
}
const CODE = codeCells();

export function PartnerTicket({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="A Northline ticket sold by a partner: Hamburg 21:10 to Stockholm 08:25, 14 March 2027, car 12, cabin 4."
      className={cn(
        "grid grid-cols-1 overflow-hidden rounded-2xl border border-border bg-card shadow-card sm:grid-cols-[minmax(0,1fr)_auto]",
        className,
      )}
    >
      <div className="flex min-w-0 flex-col gap-5 p-6">
        <div className="flex items-center justify-between gap-3">
          <BrandLogo variant="lockup" height={20} title="" aria-hidden="true" />
          <span className="text-meta text-muted-foreground">Night train · 2nd class</span>
        </div>
        <div className="flex items-end gap-3">
          <div className="min-w-0">
            <div className="text-meta text-muted-foreground">From</div>
            <div className="nl-figure truncate text-2xl text-foreground">Hamburg</div>
            <div className="text-body tabular-nums text-muted-foreground">21:10</div>
          </div>
          <div className="mb-8 h-px min-w-6 flex-1 bg-border-strong" />
          <div className="min-w-0 text-end">
            <div className="text-meta text-muted-foreground">To</div>
            <div className="nl-figure truncate text-2xl text-foreground">Stockholm</div>
            <div className="text-body tabular-nums text-muted-foreground">08:25</div>
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-3">
          {[
            ["Date", "14 Mar 2027"],
            ["Car", "12"],
            ["Cabin", "4, bed 2"],
          ].map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-meta text-muted-foreground">{label}</dt>
              <dd className="truncate text-body font-medium tabular-nums text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mk-rule-dashed pt-3 text-meta text-muted-foreground">Sold by Fjordrail Travel · partner 0412</div>
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-dashed border-rule-strong bg-surface p-5 sm:flex-col sm:justify-center sm:gap-3 sm:border-s sm:border-t-0">
        <div className="grid size-20 grid-cols-[repeat(13,minmax(0,1fr))] gap-px rounded-sm bg-background p-1.5 sm:size-24" aria-hidden="true">
          {CODE.map((on, index) => (
            <span key={index} className={on ? "bg-foreground" : "bg-transparent"} />
          ))}
        </div>
        <span className="text-meta tabular-nums text-muted-foreground">NL 7Q2M 4KD1</span>
      </div>
    </div>
  );
}

/* ── Diagram: from booking to boarding ─────────────────────────────────────── */

function FlowNode({ index, title, detail }: { index: number; title: string; detail: string }) {
  return (
    <div className="flex min-w-0 flex-1 items-start gap-3 rounded-lg border border-border bg-flow-node px-4 py-3 text-flow-node-foreground lg:flex-col lg:gap-2">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-border-strong text-meta font-medium tabular-nums">
        {index}
      </span>
      <span className="min-w-0">
        <span className="block text-body font-medium">{title}</span>
        <span className="block text-caption text-muted-foreground">{detail}</span>
      </span>
    </div>
  );
}

export function BookingDiagram({ className }: { className?: string }) {
  const [first, ...rest] = FLOW_NODES;
  const platform = rest.filter((node) => node.inPlatform);
  const last = rest[rest.length - 1];
  return (
    <figure
      role="group"
      aria-label="From booking to boarding. A traveller or partner searches and picks a seat or cabin. On the Northline platform the Booking API prices and holds it for 15 minutes, seat allocation confirms the place, and a ticket is issued in seconds. The ticket is scanned at the platform when boarding."
      className={cn("rounded-2xl border border-border bg-canvas p-4 sm:p-6", className)}
    >
      <div className="nl-flow flex flex-col items-stretch lg:flex-row">
        {first ? <FlowNode index={1} title={first.title} detail={first.detail} /> : null}
        <span className="nl-flow-edge" aria-hidden="true" />
        <div className="flex flex-[3.4] flex-col rounded-xl border border-dashed border-flow-group-border bg-flow-group p-3 pt-2">
          <span className="pb-2 text-meta text-muted-foreground">Northline platform</span>
          <div className="flex flex-1 flex-col items-stretch lg:flex-row">
            {platform.map((node, index) => (
              <div key={node.id} className="contents">
                {index > 0 ? <span className="nl-flow-edge" aria-hidden="true" /> : null}
                <FlowNode index={index + 2} title={node.title} detail={node.detail} />
              </div>
            ))}
          </div>
        </div>
        <span className="nl-flow-edge" aria-hidden="true" />
        {last ? <FlowNode index={5} title={last.title} detail={last.detail} /> : null}
      </div>
    </figure>
  );
}

/* ── Documents and the logo ────────────────────────────────────────────────── */

export function DocumentCover({ id, className, thumb = false }: { id: AssetId; className?: string; thumb?: boolean }) {
  const asset = ASSET_BY_ID[id];
  const meta = DOCUMENT_META[id];
  const cover = (
    <div
      className={cn(
        "flex aspect-[3/4] w-full flex-col bg-card p-[9%]",
        thumb ? null : "rounded-md border border-border shadow-card",
        thumb ? null : className,
      )}
      aria-hidden="true"
    >
      <BrandLogo variant="mark" height={18} title="" />
      <span className="nl-kicker mt-auto text-[0.625rem] uppercase text-muted-foreground">{meta?.kicker}</span>
      <span className="nl-figure mt-1 text-[0.8125rem] leading-tight text-foreground">{asset.name}</span>
      <span className="mt-2 h-px w-8 bg-primary" />
      <span className="mt-2 text-[0.625rem] leading-snug text-muted-foreground">{meta?.lines[0]}</span>
    </div>
  );
  if (!thumb) return cover;
  // A thumbnail is the cover itself, drawn at its own size and scaled down: 14rem to 3.5rem.
  return (
    <div className={cn("relative aspect-[3/4] w-14 shrink-0 overflow-hidden rounded-sm border border-border bg-card", className)} aria-hidden="true">
      <div className="absolute start-0 top-0 w-56 origin-top-left scale-25">{cover}</div>
    </div>
  );
}

export function LogoSheet({ className }: { className?: string }) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]", className)}>
      <div className="flex min-h-40 items-center justify-center rounded-xl border border-border bg-background p-8">
        <BrandLogo variant="lockup" height={44} title="Northline lockup" />
      </div>
      <div className="flex min-h-40 items-center justify-center rounded-xl border border-border bg-surface p-8">
        <BrandLogo variant="mark" height={64} title="Northline mark" />
      </div>
    </div>
  );
}
