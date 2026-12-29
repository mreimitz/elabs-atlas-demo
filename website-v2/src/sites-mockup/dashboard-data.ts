/**
 * The two tables behind the dashboard layout, and the selection model that links its charts.
 *
 * `bookings` has one row per quarter, service, route and sales channel. `operations` has one
 * row per quarter, service and route. The rows are generated, but their totals are the figures
 * the rest of the mockup shows: the passengers of the shared chart quarter by quarter, and for
 * Q3 2026 revenue of 186 million euro, 93.4% of trains on time and 28% of bookings through
 * partners.
 *
 * The selection model is associative. A selection in one field filters every table, and every
 * value of every field is then selected, possible, an alternative or excluded.
 */

export const QUARTERS = ["Q4 2024", "Q1 2025", "Q2 2025", "Q3 2025", "Q4 2025", "Q1 2026", "Q2 2026", "Q3 2026"] as const;
export const SERVICES = ["Day trains", "Night trains"] as const;
export const ROUTES = [
  "Stockholm–Copenhagen",
  "Hamburg–Berlin",
  "Copenhagen–Hamburg",
  "Oslo–Stockholm",
  "Oslo–Copenhagen",
  "Stockholm–Luleå",
  "Hamburg–Stockholm",
] as const;
export const CHANNELS = ["App and web", "Partners", "Stations"] as const;

export type Quarter = (typeof QUARTERS)[number];
export type Service = (typeof SERVICES)[number];
export type Route = (typeof ROUTES)[number];
export type Channel = (typeof CHANNELS)[number];

export interface Booking {
  quarter: Quarter;
  service: Service;
  route: Route;
  channel: Channel;
  /** Thousands of passengers. */
  passengers: number;
  /** Thousands of euro. */
  revenue: number;
}
export interface Operation {
  quarter: Quarter;
  service: Service;
  route: Route;
  arrivals: number;
  onTime: number;
}

/* ── Generation ────────────────────────────────────────────────────────────── */

/** Splits a whole number by weights into whole numbers that add up to it exactly. */
function apportion(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (sum <= 0) return weights.map(() => 0);
  const exact = weights.map((weight) => (total * weight) / sum);
  const parts = exact.map(Math.floor);
  let rest = total - parts.reduce((a, b) => a + b, 0);
  const order = exact.map((value, index) => [value - Math.floor(value), index] as const).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (const [, index] of order) {
    if (rest <= 0) break;
    parts[index] = (parts[index] ?? 0) + 1;
    rest -= 1;
  }
  return parts;
}

/** Thousands of passengers per quarter: the rows of the shared chart "Passengers by quarter". */
const PASSENGERS: Record<Service, number[]> = {
  "Day trains": [2860, 2740, 3020, 3210, 3050, 2930, 3240, 3380],
  "Night trains": [360, 380, 470, 570, 550, 580, 710, 820],
};
/** Thousands of euro per quarter. */
const REVENUE = [141900, 136400, 152600, 163200, 158000, 153900, 175300, 186000];
/** Share of all passengers who booked through a partner. */
const PARTNER_SHARE = [0.2, 0.206, 0.213, 0.22, 0.235, 0.25, 0.265, 0.28];
/** Share of day-train passengers who bought at a station. Stations do not sell night trains. */
const STATION_SHARE = [0.24, 0.234, 0.225, 0.216, 0.205, 0.194, 0.182, 0.17];
/** Share of trains that arrived within five minutes. */
const ON_TIME = [0.912, 0.898, 0.926, 0.929, 0.919, 0.907, 0.931, 0.934];
const DAYS = [92, 90, 91, 92, 92, 90, 91, 92];

interface RouteProfile {
  route: Route;
  /** Share of the service's passengers. */
  weight: number;
  /** Euro per passenger before the quarter is scaled to its revenue. */
  fare: number;
  partners: number;
  stations: number;
  /** Arrivals per day, both directions. */
  trains: number;
  /** Percentage points against the quarter's punctuality. */
  punctuality: number;
  /** Index of the first quarter the route ran. */
  since: number;
}
const PROFILES: Record<Service, RouteProfile[]> = {
  "Day trains": [
    { route: "Stockholm–Copenhagen", weight: 0.27, fare: 41, partners: 1.05, stations: 0.9, trains: 14, punctuality: 0.006, since: 0 },
    { route: "Hamburg–Berlin", weight: 0.25, fare: 28, partners: 0.8, stations: 1.25, trains: 22, punctuality: -0.014, since: 0 },
    { route: "Copenhagen–Hamburg", weight: 0.19, fare: 34, partners: 1, stations: 1, trains: 12, punctuality: 0.002, since: 0 },
    { route: "Oslo–Stockholm", weight: 0.17, fare: 38, partners: 1.05, stations: 0.95, trains: 10, punctuality: 0.013, since: 0 },
    { route: "Oslo–Copenhagen", weight: 0.12, fare: 46, partners: 1.3, stations: 0.8, trains: 6, punctuality: 0.005, since: 0 },
  ],
  "Night trains": [
    { route: "Stockholm–Copenhagen", weight: 0.56, fare: 74, partners: 1, stations: 0, trains: 2, punctuality: -0.02, since: 0 },
    { route: "Stockholm–Luleå", weight: 0.44, fare: 82, partners: 0.9, stations: 0, trains: 2, punctuality: -0.035, since: 0 },
    { route: "Hamburg–Stockholm", weight: 0, fare: 96, partners: 1.2, stations: 0, trains: 2, punctuality: -0.04, since: 4 },
  ],
};
/** The share of night passengers on Hamburg–Stockholm, from its first quarter on. */
const NEW_NIGHT_SHARE = [0.1, 0.15, 0.2, 0.24];
const CHANNEL_FARE: Record<Channel, number> = { "App and web": 1, Partners: 0.94, Stations: 1.05 };

function generate(): { bookings: Booking[]; operations: Operation[] } {
  const bookings: Booking[] = [];
  const operations: Operation[] = [];
  QUARTERS.forEach((quarter, q) => {
    const total = PASSENGERS["Day trains"][q]! + PASSENGERS["Night trains"][q]!;
    const partnersAll = Math.round(PARTNER_SHARE[q]! * total);
    const partnersNight = Math.round((PARTNER_SHARE[q]! + 0.07) * PASSENGERS["Night trains"][q]!);
    const start = bookings.length;

    for (const service of SERVICES) {
      const night = service === "Night trains";
      const profiles = PROFILES[service].filter((profile) => profile.since <= q);
      const fresh = night && q >= 4 ? NEW_NIGHT_SHARE[q - 4]! : 0;
      const weights = profiles.map((profile, r) =>
        profile.since > 0 ? fresh : profile.weight * (1 - fresh) * (1 + 0.05 * Math.sin(1.7 * q + 2.1 * r)),
      );
      const onRoute = apportion(PASSENGERS[service][q]!, weights);
      const partners = apportion(night ? partnersNight : partnersAll - partnersNight, profiles.map((profile, r) => onRoute[r]! * profile.partners));
      const stations = apportion(night ? 0 : Math.round(STATION_SHARE[q]! * PASSENGERS[service][q]!), profiles.map((profile, r) => onRoute[r]! * profile.stations));
      profiles.forEach((profile, r) => {
        const byChannel: Record<Channel, number> = {
          "App and web": onRoute[r]! - partners[r]! - stations[r]!,
          Partners: partners[r]!,
          Stations: stations[r]!,
        };
        for (const channel of CHANNELS) {
          if (night && channel === "Stations") continue;
          bookings.push({ quarter, service, route: profile.route, channel, passengers: byChannel[channel], revenue: byChannel[channel] * profile.fare * CHANNEL_FARE[channel] });
        }
      });
    }

    // Scale the quarter to its revenue, in whole thousands.
    const rows = bookings.slice(start);
    const revenue = apportion(REVENUE[q]!, rows.map((row) => row.revenue));
    rows.forEach((row, index) => {
      row.revenue = revenue[index]!;
    });

    // Trains: the quarter's punctuality, moved a little route by route.
    const running = SERVICES.flatMap((service) => PROFILES[service].filter((profile) => profile.since <= q).map((profile) => ({ service, profile })));
    const arrivals = running.map(({ profile }) => profile.trains * DAYS[q]!);
    const all = arrivals.reduce((a, b) => a + b, 0);
    const onTime = apportion(
      Math.round(ON_TIME[q]! * all),
      running.map(({ profile }, index) => arrivals[index]! * (ON_TIME[q]! + profile.punctuality)),
    );
    running.forEach(({ service, profile }, index) => {
      operations.push({ quarter, service, route: profile.route, arrivals: arrivals[index]!, onTime: onTime[index]! });
    });
  });
  return { bookings, operations };
}

const TABLES = generate();
export const BOOKINGS: readonly Booking[] = TABLES.bookings;
export const OPERATIONS: readonly Operation[] = TABLES.operations;

/* ── Selections ────────────────────────────────────────────────────────────── */

export type Field = "quarter" | "service" | "route" | "channel";
export const FIELDS: { id: Field; label: string; values: readonly string[] }[] = [
  { id: "quarter", label: "Quarter", values: QUARTERS },
  { id: "service", label: "Service", values: SERVICES },
  { id: "route", label: "Route", values: ROUTES },
  { id: "channel", label: "Sales channel", values: CHANNELS },
];
export type Selections = Record<Field, string[]>;
export const NO_SELECTION: Selections = { quarter: [], service: [], route: [], channel: [] };
/** The page opens on the quarter the results site reports. */
export const OPENING_SELECTION: Selections = { ...NO_SELECTION, quarter: ["Q3 2026"] };

/**
 * selected: chosen in the filter bar or in a chart.
 * possible: goes with the selection, in a field with nothing selected.
 * alternative: would go with the other fields, in a field that has its own selection.
 * excluded: no row has it together with the selection.
 */
export type ValueState = "selected" | "possible" | "alternative" | "excluded";

function allows(selections: Selections, row: Booking, skip?: Field): boolean {
  for (const { id } of FIELDS) {
    if (id === skip) continue;
    const chosen = selections[id];
    if (chosen.length > 0 && !chosen.includes(row[id])) return false;
  }
  return true;
}

/** The booking rows the selection leaves, optionally ignoring the selection in one field. */
export function bookingsFor(selections: Selections, skip?: Field): Booking[] {
  return BOOKINGS.filter((row) => allows(selections, row, skip));
}

/**
 * The trains the selection leaves. `operations` has no sales channel: a train is in when a
 * booking the selection leaves was made for its quarter, service and route.
 */
export function operationsFor(bookings: readonly Booking[]): Operation[] {
  const keys = new Set(bookings.map((row) => `${row.quarter}|${row.service}|${row.route}`));
  return OPERATIONS.filter((row) => keys.has(`${row.quarter}|${row.service}|${row.route}`));
}

export function valueStates(selections: Selections): Record<Field, Record<string, ValueState>> {
  const states = {} as Record<Field, Record<string, ValueState>>;
  for (const field of FIELDS) {
    const reachable = new Set(bookingsFor(selections, field.id).map((row) => row[field.id] as string));
    const chosen = selections[field.id];
    states[field.id] = Object.fromEntries(
      field.values.map((value) => [
        value,
        chosen.includes(value) ? "selected" : !reachable.has(value) ? "excluded" : chosen.length > 0 ? "alternative" : "possible",
      ]),
    );
  }
  return states;
}

/**
 * A click on a value. A selected value is released, a possible one is added. An excluded
 * value becomes the selection of its field, and selections elsewhere that cannot go with it
 * are released, so the page never ends up empty.
 */
export function toggle(selections: Selections, field: Field, value: string): Selections {
  const chosen = selections[field];
  if (chosen.includes(value)) return { ...selections, [field]: chosen.filter((entry) => entry !== value) };
  const state = valueStates(selections)[field][value];
  if (state !== "excluded") return { ...selections, [field]: [...chosen, value] };
  let next: Selections = { ...NO_SELECTION, [field]: [value] };
  for (const other of FIELDS) {
    if (other.id === field) continue;
    const kept = selections[other.id].filter((entry) => bookingsFor({ ...next, [other.id]: [entry] }).length > 0);
    next = { ...next, [other.id]: kept };
  }
  return next;
}

export function selectionCount(selections: Selections): number {
  return FIELDS.reduce((sum, field) => sum + selections[field.id].length, 0);
}

/* ── Shared metric definitions ─────────────────────────────────────────────── */

export interface Metrics {
  /** Thousands. */
  passengers: number;
  /** Thousands of euro. */
  revenue: number;
  /** Euro. */
  revenuePerPassenger: number;
  /** 0 to 1. */
  onTime: number;
  /** 0 to 1. */
  partnerShare: number;
}

export const METRIC_DEFINITIONS = [
  { id: "passengers", name: "Passengers", formula: "sum(bookings.passengers)" },
  { id: "revenue", name: "Revenue", formula: "sum(bookings.revenue)" },
  { id: "revenuePerPassenger", name: "Revenue per passenger", formula: "revenue / passengers" },
  { id: "onTime", name: "On time", formula: "sum(operations.on_time) / sum(operations.arrivals)" },
] as const;
export type MetricId = (typeof METRIC_DEFINITIONS)[number]["id"];

export function measure(bookings: readonly Booking[]): Metrics {
  let passengers = 0;
  let revenue = 0;
  let partners = 0;
  for (const row of bookings) {
    passengers += row.passengers;
    revenue += row.revenue;
    if (row.channel === "Partners") partners += row.passengers;
  }
  let arrivals = 0;
  let onTime = 0;
  for (const row of operationsFor(bookings)) {
    arrivals += row.arrivals;
    onTime += row.onTime;
  }
  return {
    passengers,
    revenue,
    revenuePerPassenger: passengers > 0 ? revenue / passengers : 0,
    onTime: arrivals > 0 ? onTime / arrivals : 0,
    partnerShare: passengers > 0 ? partners / passengers : 0,
  };
}

/**
 * The same selection a year earlier, or null when a selected quarter has no year before it in
 * the data, or when no quarter is selected.
 */
export function yearEarlier(selections: Selections): Selections | null {
  if (selections.quarter.length === 0) return null;
  const earlier: string[] = [];
  for (const quarter of selections.quarter) {
    const index = QUARTERS.indexOf(quarter as Quarter) - 4;
    if (index < 0) return null;
    earlier.push(QUARTERS[index]!);
  }
  return { ...selections, quarter: earlier };
}

/** One metric quarter by quarter, under the selections in the other fields. */
export function trend(selections: Selections, metric: MetricId): number[] {
  const rows = bookingsFor(selections, "quarter");
  return QUARTERS.map((quarter) => measure(rows.filter((row) => row.quarter === quarter))[metric]);
}
