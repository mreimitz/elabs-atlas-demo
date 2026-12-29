/**
 * Everything the Atlas Sites mockup shows about the fictional company Northline: its people,
 * its three sites as block documents, the shared assets, the design change and the assistant
 * sessions. No screen carries content of its own; they all read this file (and the state built
 * from it), which is why an edit in one screen shows in every other.
 */

export type SiteId = "launch" | "results" | "partners";
export type Brand = "day" | "night";
export type AssetKind = "chart" | "diagram" | "logo" | "illustration" | "document";
export type AssetId =
  | "chart.passengers"
  | "diagram.booking"
  | "logo.northline"
  | "illustration.aurora-route"
  | "illustration.partner-ticket"
  | "document.q3-report"
  | "document.partner-handbook"
  | "document.aurora-press";

export type IconName =
  | "bed"
  | "dinner"
  | "pin"
  | "bike"
  | "zap"
  | "ticket"
  | "train"
  | "handshake"
  | "clock"
  | "leaf"
  | "sign"
  | "key"
  | "flask"
  | "rocket";

/* ── People and assistants ─────────────────────────────────────────────────── */

export const PEOPLE = {
  maya: { name: "Maya Lindqvist", role: "Head of Brand" },
  jonas: { name: "Jonas Berg", role: "Brand designer" },
  sanna: { name: "Sanna Koskinen", role: "Product marketing" },
  elif: { name: "Elif Demir", role: "Investor relations" },
  tomas: { name: "Tomás Ferreira", role: "Partner manager" },
} as const;
export type PersonId = keyof typeof PEOPLE;

/** The person the mockup is signed in as. Only a person can approve. */
export const VIEWER: PersonId = "maya";

export interface Assistant {
  key: "A" | "B" | "C";
  client: string;
  detail: string;
  agentFor: PersonId;
}
export const ASSISTANTS: Record<SiteId, Assistant> = {
  launch: { key: "A", client: "Claude Code", detail: "Terminal", agentFor: "sanna" },
  results: { key: "B", client: "Codex CLI", detail: "Terminal", agentFor: "elif" },
  partners: { key: "C", client: "LM Studio", detail: "Local model", agentFor: "tomas" },
};

export const WORKSPACE = {
  name: "Northline",
  host: "atlas.northline.example",
  mcp: "https://atlas.northline.example/mcp",
  publishHost: "sites.northline.example",
  today: "17 November 2026",
} as const;

/* ── The two design systems ────────────────────────────────────────────────── */

export const SYSTEMS: Record<Brand, { theme: string; version: string; name: string; summary: string; face: string; scheme: string }> = {
  day: {
    theme: "northline-day",
    version: "v3",
    name: "Corporate v3",
    summary: "Light, sans-serif, signal red on cool white",
    face: "Schibsted Grotesk",
    scheme: "Light",
  },
  night: {
    theme: "northline-night",
    version: "v4",
    name: "Corporate v4",
    summary: "Dark, serif, brass on midnight blue",
    face: "Besley",
    scheme: "Dark",
  },
};

/* ── Blocks: the pieces a page is built from ───────────────────────────────── */

export interface NavProps {
  /** A link names the block it scrolls to. */
  links: { label: string; to: string }[];
  cta: string;
}
export interface HeroProps {
  eyebrow: string;
  title: string;
  description: string;
  primary: string;
  secondary: string;
  media: AssetId | null;
}
export interface FeatureItem {
  icon: IconName;
  title: string;
  description: string;
}
export interface FeatureGridProps {
  heading: string;
  lede: string;
  columns: 2 | 3 | 4;
  ruled: boolean;
  features: FeatureItem[];
}
export interface StatsBandProps {
  stats: { value: string; label: string }[];
}
export interface EmbedProps {
  heading: string;
  lede: string;
  asset: AssetId;
  /** "pinned" keeps the approved version; "latest" follows the asset. */
  pin: "pinned" | "latest";
  version: number;
  /** "side" puts the text beside the asset on a wide page. */
  layout?: "side" | "stack";
}
export interface DocumentListProps {
  heading: string;
  documents: AssetId[];
}
/** The colour roles a band may take. A block has no free colour field. */
export const TONES = ["primary", "surface", "accent"] as const;
export type Tone = (typeof TONES)[number];
export interface CtaProps {
  title: string;
  description: string;
  primary: string;
  secondary: string;
  tone: Tone;
}
export interface FooterProps {
  columns: { title: string; links: string[] }[];
  note: string;
}

export type Block =
  | { id: string; type: "SiteNav"; props: NavProps }
  | { id: string; type: "Hero"; props: HeroProps }
  | { id: string; type: "FeatureGrid"; props: FeatureGridProps }
  | { id: string; type: "StatsBand"; props: StatsBandProps }
  | { id: string; type: "ChartEmbed"; props: EmbedProps }
  | { id: string; type: "DiagramEmbed"; props: EmbedProps }
  | { id: string; type: "DocumentList"; props: DocumentListProps }
  | { id: string; type: "CTASection"; props: CtaProps }
  | { id: string; type: "SiteFooter"; props: FooterProps };
export type BlockType = Block["type"];

export const BLOCK_LABEL: Record<BlockType, string> = {
  SiteNav: "Site nav",
  Hero: "Hero",
  FeatureGrid: "Feature grid",
  StatsBand: "Stats band",
  ChartEmbed: "Chart",
  DiagramEmbed: "Diagram",
  DocumentList: "Documents",
  CTASection: "Call to action",
  SiteFooter: "Site footer",
};

export interface SiteDoc {
  id: SiteId;
  name: string;
  purpose: string;
  url: string;
  owner: PersonId;
  pages: string[];
  /** The page the mockup draws in full. */
  blocks: Block[];
}

const FOOTER: FooterProps = {
  columns: [
    { title: "Travel", links: ["Routes", "Night trains", "Timetables", "Accessibility"] },
    { title: "Company", links: ["About Northline", "Investors", "Press", "Careers"] },
    { title: "Partners", links: ["Partner programme", "Developer docs", "Service status"] },
    { title: "Help", links: ["Contact", "Refunds", "Lost property"] },
  ],
  note: "© 2026 Northline AB, Malmö",
};

export const SITES: Record<SiteId, SiteDoc> = {
  launch: {
    id: "launch",
    name: "Aurora launch",
    purpose: "Product launch",
    url: "aurora.northline.example",
    owner: "sanna",
    pages: ["Home", "Cabins", "Timetable", "Booking help"],
    blocks: [
      { id: "nav", type: "SiteNav", props: {
          links: [
            { label: "On board", to: "features" },
            { label: "In numbers", to: "stats" },
            { label: "Why now", to: "chart" },
            { label: "Booking", to: "diagram" },
          ],
          cta: "Book from 12 March",
        },
       },
      {
        id: "hero",
        type: "Hero",
        props: {
          eyebrow: "New from 12 March 2027",
          title: "Berlin tonight. Stockholm by breakfast.",
          description:
            "Aurora is Northline's new sleeper train. Board in the evening, sleep in a real bed, and step out in the city centre the next morning.",
          primary: "Book the first departures",
          secondary: "See the cabins",
          media: "illustration.aurora-route",
        },
      },
      {
        id: "features",
        type: "FeatureGrid",
        props: {
          heading: "A night on board",
          lede: "Built for sleep first. Everything else follows from that.",
          columns: 3,
          ruled: false,
          features: [
            { icon: "bed", title: "A door that locks", description: "Private cabins for one to three, with made beds, a washbasin and a window that faces north." },
            { icon: "dinner", title: "Dinner before lights out", description: "The dining car serves until 22:30. Breakfast comes to your cabin from 06:30." },
            { icon: "pin", title: "Centre to centre", description: "Berlin Hauptbahnhof to Stockholm Central. No transfer, and no check-in two hours early." },
            { icon: "bike", title: "Bring the big things", description: "Bikes, skis and prams travel in the luggage car and are booked with your ticket." },
            { icon: "zap", title: "Electric all the way", description: "Aurora runs on renewable electricity for the whole route." },
            { icon: "ticket", title: "One ticket onward", description: "Connections to 14 Northline cities are part of the same booking." },
          ],
        },
      },
      {
        id: "stats",
        type: "StatsBand",
        props: {
          stats: [
            { value: "7", label: "nights a week" },
            { value: "312", label: "beds on every train" },
            { value: "14 h 20", label: "Berlin to Stockholm" },
            { value: "€79", label: "from, in a shared cabin" },
          ],
        },
      },
      {
        id: "chart",
        type: "ChartEmbed",
        props: {
          heading: "Why now",
          lede: "Night trains are the fastest-growing part of Northline. Aurora adds 312 beds a night on the route with the longest waiting list.",
          asset: "chart.passengers",
          pin: "pinned",
          version: 6,
          layout: "side",
        },
      },
      {
        id: "diagram",
        type: "DiagramEmbed",
        props: {
          heading: "From booking to boarding",
          lede: "The same steps whether you book with us or with one of our 380 partners.",
          asset: "diagram.booking",
          pin: "latest",
          version: 3,
        },
      },
      {
        id: "cta",
        type: "CTASection",
        props: {
          title: "Be on the first train north.",
          description: "Tickets for March and April are on sale now. Cabins are refundable until seven days before departure.",
          primary: "Book from 12 March",
          secondary: "Get timetable alerts",
          tone: "primary",
        },
      },
      { id: "footer", type: "SiteFooter", props: FOOTER },
    ],
  },
  results: {
    id: "results",
    name: "Q3 2026 results",
    purpose: "Quarterly results",
    url: "investors.northline.example/q3-2026",
    owner: "elif",
    pages: ["Summary", "Ridership", "Financials", "Outlook", "Reports"],
    blocks: [
      { id: "nav", type: "SiteNav", props: {
          links: [
            { label: "Highlights", to: "stats" },
            { label: "Ridership", to: "chart" },
            { label: "Operations", to: "features" },
            { label: "Reports", to: "documents" },
          ],
          cta: "Download the report",
        },
       },
      {
        id: "hero",
        type: "Hero",
        props: {
          eyebrow: "Interim report, 5 November 2026",
          title: "A record quarter, led by the night trains.",
          description:
            "4.2 million passengers travelled with Northline between July and September, 11% more than a year earlier. Revenue grew 14% to €186 million.",
          primary: "Read the interim report",
          secondary: "Watch the results call",
          media: null,
        },
      },
      {
        id: "stats",
        type: "StatsBand",
        props: {
          stats: [
            { value: "4.2M", label: "passengers, up 11%" },
            { value: "€186M", label: "revenue, up 14%" },
            { value: "93.4%", label: "trains on time" },
            { value: "+44%", label: "night-train passengers" },
          ],
        },
      },
      {
        id: "chart",
        type: "ChartEmbed",
        props: {
          heading: "Ridership",
          lede: "Day services grew 5%. Night services grew 44% and now carry one passenger in five.",
          asset: "chart.passengers",
          pin: "latest",
          version: 7,
        },
      },
      {
        id: "features",
        type: "FeatureGrid",
        props: {
          heading: "Operations in the quarter",
          lede: "Four things that moved the numbers.",
          columns: 2,
          ruled: true,
          features: [
            { icon: "train", title: "Aurora is on schedule", description: "All 12 sleeper cars are delivered and in test running. Commercial service starts on 12 March 2027." },
            { icon: "handshake", title: "Partners sell more of our seats", description: "380 partners now account for 28% of bookings, up from 22% a year ago." },
            { icon: "clock", title: "Punctuality held through the summer", description: "93.4% of trains arrived within five minutes, against a target of 92%." },
            { icon: "leaf", title: "Renewable traction power", description: "Every train-kilometre in the quarter ran on certified renewable electricity." },
          ],
        },
      },
      {
        id: "diagram",
        type: "DiagramEmbed",
        props: {
          heading: "How a ticket is sold",
          lede: "The booking platform that went live in June handles every sale, direct or through a partner.",
          asset: "diagram.booking",
          pin: "latest",
          version: 3,
        },
      },
      {
        id: "documents",
        type: "DocumentList",
        props: { heading: "Reports and releases", documents: ["document.q3-report", "document.aurora-press"] },
      },
      {
        id: "cta",
        type: "CTASection",
        props: {
          title: "Full-year results on 11 February 2027.",
          description: "The fourth-quarter and full-year report is published at 07:30 CET. The results call starts at 10:00.",
          primary: "Add to calendar",
          secondary: "Investor contacts",
          tone: "primary",
        },
      },
      { id: "footer", type: "SiteFooter", props: FOOTER },
    ],
  },
  partners: {
    id: "partners",
    name: "Partner onboarding",
    purpose: "Partner onboarding",
    url: "partners.northline.example/start",
    owner: "tomas",
    pages: ["Start", "Integration guide"],
    blocks: [
      { id: "nav", type: "SiteNav", props: {
          links: [
            { label: "Steps", to: "features" },
            { label: "Integration", to: "diagram" },
            { label: "Network", to: "stats" },
            { label: "Handbook", to: "documents" },
          ],
          cta: "Start onboarding",
        },
       },
      {
        id: "hero",
        type: "Hero",
        props: {
          eyebrow: "Northline Partner Programme",
          title: "Sell Northline tickets in four steps.",
          description:
            "For travel agencies, corporate booking tools and rail retailers. Most partners sell their first ticket within two weeks of signing.",
          primary: "Start onboarding",
          secondary: "Read the handbook",
          media: "illustration.partner-ticket",
        },
      },
      {
        id: "features",
        type: "FeatureGrid",
        props: {
          heading: "The four steps",
          lede: "Each one has a named contact on our side.",
          columns: 4,
          ruled: false,
          features: [
            { icon: "sign", title: "1. Sign the agreement", description: "One distribution agreement covers day trains, night trains and Aurora." },
            { icon: "key", title: "2. Get sandbox keys", description: "Your technical contact receives keys for the test environment the same day." },
            { icon: "flask", title: "3. Pass ten test bookings", description: "Book, change and refund in the sandbox. We review the results within two working days." },
            { icon: "rocket", title: "4. Go live", description: "Switch to production keys. Your first commission statement follows at month end." },
          ],
        },
      },
      {
        id: "diagram",
        type: "DiagramEmbed",
        props: {
          heading: "What your integration talks to",
          lede: "You call one API. Seat allocation, tickets and boarding happen on our side.",
          asset: "diagram.booking",
          pin: "latest",
          version: 3,
        },
      },
      {
        id: "stats",
        type: "StatsBand",
        props: {
          stats: [
            { value: "380", label: "partners selling today" },
            { value: "14", label: "countries" },
            { value: "8%", label: "base commission" },
            { value: "2 weeks", label: "median time to go live" },
          ],
        },
      },
      {
        id: "chart",
        type: "ChartEmbed",
        props: {
          heading: "A growing network to sell",
          lede: "More passengers every year, and night trains growing fastest.",
          asset: "chart.passengers",
          pin: "pinned",
          version: 6,
        },
      },
      {
        id: "documents",
        type: "DocumentList",
        props: { heading: "Read before you start", documents: ["document.partner-handbook"] },
      },
      {
        id: "cta",
        type: "CTASection",
        props: {
          title: "Ready to sell the north?",
          description: "Onboarding is free. A partner manager answers within one working day.",
          primary: "Start onboarding",
          secondary: "Talk to the partner team",
          tone: "primary",
        },
      },
      { id: "footer", type: "SiteFooter", props: FOOTER },
    ],
  },
};

export const SITE_ORDER: SiteId[] = ["launch", "results", "partners"];

/** Where each site stands before anything is clicked. */
export const INITIAL_PUBLISHED: Record<SiteId, { snapshot: number; when: string } | null> = {
  launch: { snapshot: 12, when: "9 November" },
  results: { snapshot: 7, when: "5 November" },
  partners: null,
};

/* ── Shared assets ─────────────────────────────────────────────────────────── */

export interface ChartRow {
  quarter: string;
  "Day trains": number;
  "Night trains": number;
  [key: string]: string | number;
}
const CHART_ROWS: ChartRow[] = [
  { quarter: "Q4 2024", "Day trains": 2.86, "Night trains": 0.36 },
  { quarter: "Q1 2025", "Day trains": 2.74, "Night trains": 0.38 },
  { quarter: "Q2 2025", "Day trains": 3.02, "Night trains": 0.47 },
  { quarter: "Q3 2025", "Day trains": 3.21, "Night trains": 0.57 },
  { quarter: "Q4 2025", "Day trains": 3.05, "Night trains": 0.55 },
  { quarter: "Q1 2026", "Day trains": 2.93, "Night trains": 0.58 },
  { quarter: "Q2 2026", "Day trains": 3.24, "Night trains": 0.71 },
  { quarter: "Q3 2026", "Day trains": 3.38, "Night trains": 0.82 },
];

export interface ChartVersion {
  version: number;
  title: string;
  description: string;
  rows: ChartRow[];
  approved: string;
  note: string;
}
export const CHART_VERSIONS: Record<number, ChartVersion> = {
  6: {
    version: 6,
    title: "Night trains grew 51% in a year",
    description: "Passengers per quarter, millions. Q4 2024 to Q2 2026.",
    rows: CHART_ROWS.slice(0, 7),
    approved: "18 August",
    note: "Data to the end of June.",
  },
  7: {
    version: 7,
    title: "4.2 million passengers in Q3, and night trains up 44%",
    description: "Passengers per quarter, millions. Q4 2024 to Q3 2026.",
    rows: CHART_ROWS,
    approved: "5 November",
    note: "Adds Q3 2026. New headline.",
  },
};
export const CHART_LATEST = 7;
export const CHART_SOURCE = "Northline ticketing data";

export interface FlowNode {
  id: string;
  title: string;
  detail: string;
  inPlatform: boolean;
}
export const FLOW_NODES: FlowNode[] = [
  { id: "channel", title: "Traveller or partner", detail: "Searches, picks a seat or cabin", inPlatform: false },
  { id: "api", title: "Booking API", detail: "Prices, holds for 15 minutes", inPlatform: true },
  { id: "allocation", title: "Seat allocation", detail: "Confirms the place on the train", inPlatform: true },
  { id: "ticket", title: "Ticket", detail: "Wallet pass or PDF, in seconds", inPlatform: true },
  { id: "boarding", title: "Boarding", detail: "Scanned at the platform", inPlatform: false },
];

export interface Asset {
  id: AssetId;
  kind: AssetKind;
  name: string;
  version: number;
  status: string;
  owner: PersonId;
  updated: string;
  summary: string;
  /** Uses outside the three sites, listed in "Used in" as they are. */
  elsewhere: { where: string; detail: string; pin: "pinned" | "latest"; version: number }[];
}

export const ASSETS: Asset[] = [
  {
    id: "chart.passengers",
    kind: "chart",
    name: "Passengers by quarter",
    version: CHART_LATEST,
    status: "Approved",
    owner: "elif",
    updated: "5 November",
    summary: "Day and night train passengers per quarter since Q4 2024. One chart, read by every site that shows ridership.",
    elsewhere: [{ where: "Q3 2026 interim report", detail: "Document, page 4", pin: "pinned", version: 7 }],
  },
  {
    id: "diagram.booking",
    kind: "diagram",
    name: "Booking to boarding",
    version: 3,
    status: "Approved",
    owner: "tomas",
    updated: "22 October",
    summary: "The five steps from a search to a scanned ticket, and which of them run on the Northline platform.",
    elsewhere: [{ where: "Partner handbook", detail: "Document, page 2", pin: "pinned", version: 3 }],
  },
  {
    id: "logo.northline",
    kind: "logo",
    name: "Northline logo",
    version: 3,
    status: "Follows the design system",
    owner: "jonas",
    updated: "today",
    summary: "The mark and the lockup. Part of the design system, so a design change that carries a new logo replaces it everywhere.",
    elsewhere: [
      { where: "Q3 2026 interim report", detail: "Document, cover", pin: "latest", version: 3 },
      { where: "Partner handbook", detail: "Document, cover", pin: "latest", version: 3 },
    ],
  },
  {
    id: "illustration.aurora-route",
    kind: "illustration",
    name: "Aurora route",
    version: 4,
    status: "Approved",
    owner: "sanna",
    updated: "2 November",
    summary: "Berlin to Stockholm overnight, with the stops in between. Drawn with design-system colours only.",
    elsewhere: [{ where: "Aurora launch press release", detail: "Document, page 1", pin: "pinned", version: 4 }],
  },
  {
    id: "illustration.partner-ticket",
    kind: "illustration",
    name: "Partner ticket",
    version: 2,
    status: "Approved",
    owner: "tomas",
    updated: "29 October",
    summary: "A Northline ticket as a partner's customer receives it.",
    elsewhere: [],
  },
  {
    id: "document.q3-report",
    kind: "document",
    name: "Q3 2026 interim report",
    version: 5,
    status: "Approved",
    owner: "elif",
    updated: "5 November",
    summary: "The interim report for July to September 2026. 24 pages.",
    elsewhere: [],
  },
  {
    id: "document.partner-handbook",
    kind: "document",
    name: "Partner handbook",
    version: 9,
    status: "Approved",
    owner: "tomas",
    updated: "30 October",
    summary: "Commercial terms, the integration guide and the support process for partners. 38 pages.",
    elsewhere: [],
  },
  {
    id: "document.aurora-press",
    kind: "document",
    name: "Aurora launch press release",
    version: 2,
    status: "Approved",
    owner: "sanna",
    updated: "3 November",
    summary: "The announcement of the Aurora sleeper, with dates and prices. 2 pages.",
    elsewhere: [],
  },
];

export const ASSET_BY_ID = Object.fromEntries(ASSETS.map((asset) => [asset.id, asset])) as Record<AssetId, Asset>;

export const KIND_LABEL: Record<AssetKind, string> = {
  chart: "Chart",
  diagram: "Diagram",
  logo: "Logo",
  illustration: "Illustration",
  document: "Document",
};
export const KIND_PLURAL: Record<AssetKind, string> = {
  chart: "Charts",
  diagram: "Diagrams",
  logo: "Logos",
  illustration: "Illustrations",
  document: "Documents",
};

export const DOCUMENT_META: Partial<Record<AssetId, { pages: number; kicker: string; lines: string[] }>> = {
  "document.q3-report": {
    pages: 24,
    kicker: "Interim report",
    lines: ["July to September 2026", "Passengers 4.2 million", "Revenue €186 million"],
  },
  "document.partner-handbook": {
    pages: 38,
    kicker: "Handbook",
    lines: ["Commercial terms", "Integration guide", "Support and escalation"],
  },
  "document.aurora-press": {
    pages: 2,
    kicker: "Press release",
    lines: ["Aurora sleeper announced", "First departure 12 March 2027", "Berlin to Stockholm, nightly"],
  },
};

/* ── The design change ─────────────────────────────────────────────────────── */

export const PROPOSAL = {
  id: "DC-27",
  title: "Corporate v4",
  nickname: "Night line",
  proposer: "jonas" as PersonId,
  assistant: "Claude Code",
  submitted: "Today, 09:12",
  summary:
    "Northline becomes the night line. Ahead of the Aurora launch the design system moves from light and sans-serif to dark and serif, with a new logo. Site content does not change.",
  majorReasons: [
    { label: "Colour scheme", from: "Light", to: "Dark" },
    { label: "Typeface", from: "Schibsted Grotesk", to: "Besley" },
    { label: "Logo", from: "Route mark, lower-case wordmark", to: "Pole-star roundel, serif wordmark" },
  ],
  minorExamples: ["Corner radius", "Rule and border tones", "Badge shape"],
  thread: [
    {
      who: "jonas" as PersonId,
      agent: null as string | null,
      when: "Today, 09:12",
      text: "This is the 2027 identity we signed off in the brand board. All three sites are checked in the impact report; nothing needs new copy.",
    },
    {
      who: "jonas" as PersonId,
      agent: "Claude Code",
      when: "Today, 09:14",
      text: "Impact report attached: 3 sites, 11 pages, every contrast pair passes at AA. I cannot approve this change. It waits for a person with the reviewer role.",
    },
    {
      who: "elif" as PersonId,
      agent: null as string | null,
      when: "Today, 10:31",
      text: "Fine for the results site after 11 February. Before that I would keep v3 on the web, so please accept per site.",
    },
  ],
};

/** The token pairs the impact report measures, in both design systems. */
export const CONTRAST_PAIRS: { ink: string; ground: string; what: string; min: number }[] = [
  { ink: "--foreground", ground: "--background", what: "Body text on the page", min: 4.5 },
  { ink: "--muted-foreground", ground: "--background", what: "Secondary text on the page", min: 4.5 },
  { ink: "--foreground", ground: "--surface", what: "Text on a band", min: 4.5 },
  { ink: "--muted-foreground", ground: "--surface", what: "Secondary text on a band", min: 4.5 },
  { ink: "--card-foreground", ground: "--card", what: "Text on a card", min: 4.5 },
  { ink: "--primary-foreground", ground: "--primary", what: "Button and call-to-action text", min: 4.5 },
  { ink: "--primary-text", ground: "--background", what: "Links", min: 4.5 },
  { ink: "--accent-foreground", ground: "--accent", what: "Feature icons on their tile", min: 3 },
  { ink: "--flow-node-foreground", ground: "--flow-node", what: "Diagram labels", min: 4.5 },
  { ink: "--chart-1", ground: "--card", what: "Chart series 1 on the chart", min: 3 },
  { ink: "--chart-2", ground: "--card", what: "Chart series 2 on the chart", min: 3 },
  { ink: "--flow-edge", ground: "--canvas", what: "Diagram connectors", min: 3 },
  { ink: "--input", ground: "--background", what: "Field outlines", min: 3 },
];

/** The token groups the review screen lists. Values are read from the live stylesheets. */
export const TOKEN_GROUPS: { id: string; label: string; tokens: { name: string; kind: "colour" | "font" | "length" | "logo"; role: string }[] }[] = [
  {
    id: "colour",
    label: "Colour",
    tokens: [
      { name: "--background", kind: "colour", role: "Page" },
      { name: "--foreground", kind: "colour", role: "Text" },
      { name: "--primary", kind: "colour", role: "Buttons, call to action" },
      { name: "--primary-foreground", kind: "colour", role: "Text on primary" },
      { name: "--surface", kind: "colour", role: "Bands" },
      { name: "--card", kind: "colour", role: "Cards, chart ground" },
      { name: "--muted-foreground", kind: "colour", role: "Secondary text" },
      { name: "--accent", kind: "colour", role: "Icon tiles" },
      { name: "--border", kind: "colour", role: "Borders" },
      { name: "--rule-strong", kind: "colour", role: "Rules" },
      { name: "--chart-1", kind: "colour", role: "Chart series 1" },
      { name: "--chart-2", kind: "colour", role: "Chart series 2" },
      { name: "--flow-edge", kind: "colour", role: "Diagram connectors" },
    ],
  },
  {
    id: "type",
    label: "Type",
    tokens: [
      { name: "--font-sans", kind: "font", role: "Text face" },
      { name: "--font-display", kind: "font", role: "Heading face" },
      { name: "--type-weight-display", kind: "length", role: "Heading weight" },
      { name: "--type-tracking-display", kind: "length", role: "Heading tracking" },
    ],
  },
  {
    id: "shape",
    label: "Shape",
    tokens: [
      { name: "--radius-base", kind: "length", role: "Corner radius" },
      { name: "--radius-2xl", kind: "length", role: "Band corners" },
      { name: "--badge-radius", kind: "length", role: "Badge corners" },
      { name: "--tabs-variant", kind: "length", role: "Tab style" },
    ],
  },
  {
    id: "logo",
    label: "Logo",
    tokens: [
      { name: "--brand-logo-lockup", kind: "logo", role: "Lockup" },
      { name: "--brand-logo-mark", kind: "logo", role: "Mark" },
    ],
  },
];

/* ── Assistant sessions (what the editor's activity log plays back) ────────── */

export interface LogEntry {
  id: string;
  time: string;
  tool: string;
  verb: string;
  summary: string;
  status: "ok" | "refused";
  ms: number;
  request: unknown;
  response: unknown;
  /** The block this call put on the page, if any. */
  adds?: string;
}

const pad = (n: number) => String(n).padStart(2, "0");

function blockSpec(block: Block): Record<string, unknown> {
  switch (block.type) {
    case "SiteNav":
      return { block: "SiteNav", logo: "asset:logo.northline", links: block.props.links.map((link) => link.label), action: block.props.cta };
    case "Hero":
      return {
        block: "Hero",
        eyebrow: block.props.eyebrow,
        title: block.props.title,
        actions: [block.props.primary, block.props.secondary],
        ...(block.props.media ? { media: `asset:${block.props.media}` } : {}),
      };
    case "FeatureGrid":
      return { block: "FeatureGrid", columns: block.props.columns, ruled: block.props.ruled, features: block.props.features.length };
    case "StatsBand":
      return { block: "StatsBand", stats: block.props.stats.map((stat) => `${stat.value} ${stat.label}`) };
    case "ChartEmbed":
    case "DiagramEmbed":
      return {
        block: "AssetEmbed",
        asset: `asset:${block.props.asset}`,
        pin: block.props.pin === "pinned" ? `keep v${block.props.version}` : "follow latest",
      };
    case "DocumentList":
      return { block: "DocumentList", documents: block.props.documents.map((id) => `asset:${id}`) };
    case "CTASection":
      return { block: "CTASection", title: block.props.title, actions: [block.props.primary, block.props.secondary] };
    case "SiteFooter":
      return { block: "SiteFooter", columns: block.props.columns.map((column) => column.title) };
  }
}

/** The refusal each session carries, placed after the named block. */
const REFUSALS: Partial<Record<SiteId, { after: string; entry: Omit<LogEntry, "id" | "time">; retry: Omit<LogEntry, "id" | "time"> }>> = {
  launch: {
    after: "cta",
    entry: {
      tool: "site",
      verb: "write",
      summary: "setProps cta: background #DB261D",
      status: "refused",
      ms: 41,
      request: {
        verb: "write",
        site: "aurora-launch",
        page: "home",
        operations: [{ op: "setProps", block: "cta", props: { background: "#DB261D" } }],
      },
      response: {
        isError: true,
        error: "A block takes colour roles from the design system, not colour values.",
        code: "validation-failed",
        rule: "design-system/tokens-only",
        hint: 'Send { "tone": "primary" }. "#DB261D" is the approved token "primary" in Corporate v3.',
        issues: [
          {
            path: "operations[0].props.background",
            received: "#DB261D",
            nearestToken: "primary",
            allowed: ["primary", "secondary", "surface", "surface-muted", "accent"],
          },
        ],
        requestId: "req_7Q2M4KD1",
      },
    },
    retry: {
      tool: "site",
      verb: "write",
      summary: "setProps cta: tone primary",
      status: "ok",
      ms: 58,
      request: {
        verb: "write",
        site: "aurora-launch",
        page: "home",
        operations: [{ op: "setProps", block: "cta", props: { tone: "primary" } }],
      },
      response: { ok: true, site: "aurora-launch", revision: 31, onBrand: true },
    },
  },
  partners: {
    after: "features",
    entry: {
      tool: "site",
      verb: "write",
      summary: "addBlock: raw HTML with inline style",
      status: "refused",
      ms: 37,
      request: {
        verb: "write",
        site: "partner-onboarding",
        page: "start",
        operations: [{ op: "addBlock", html: '<div style="background:#12182B;color:#E3B662;padding:48px">…</div>' }],
      },
      response: {
        isError: true,
        error: "A page is built from blocks. HTML, CSS and script are not accepted.",
        code: "validation-failed",
        rule: "sites/blocks-only",
        hint: 'For a coloured band with text, use the block "CTASection" or "StatsBand". Call guide with topic "blocks" for the full list.',
        issues: [{ path: "operations[0].html", received: "html", allowed: ["block"] }],
        requestId: "req_1F8ZC02N",
      },
    },
    retry: {
      tool: "guide",
      verb: "read",
      summary: "topic blocks",
      status: "ok",
      ms: 22,
      request: { verb: "read", topic: "blocks" },
      response: { blocks: ["SiteNav", "Hero", "FeatureGrid", "StatsBand", "AssetEmbed", "DocumentList", "CTASection", "SiteFooter"], propsSchema: "see each block" },
    },
  },
};

export const SITE_SLUG: Record<SiteId, string> = { launch: "aurora-launch", results: "q3-2026-results", partners: "partner-onboarding" };
const SESSION_START: Record<SiteId, [number, number]> = { launch: [14, 2], results: [8, 47], partners: [16, 20] };

export function sessionLog(site: SiteDoc): LogEntry[] {
  const slug = SITE_SLUG[site.id];
  const assistant = ASSISTANTS[site.id];
  const person = PEOPLE[assistant.agentFor];
  const [hour, minute] = SESSION_START[site.id];
  let seconds = 7;
  const entries: LogEntry[] = [];
  const push = (entry: Omit<LogEntry, "id" | "time">) => {
    seconds += 6 + ((entries.length * 7) % 11);
    const total = minute * 60 + seconds;
    entries.push({ ...entry, id: `${site.id}-${entries.length + 1}`, time: `${pad(hour + Math.floor(total / 3600))}:${pad(Math.floor(total / 60) % 60)}:${pad(total % 60)}` });
  };
  push({
    tool: "session",
    verb: "get",
    summary: `signed in as an agent for ${person.name}`,
    status: "ok",
    ms: 18,
    request: { verb: "get" },
    response: { workspace: WORKSPACE.name, actor: { kind: "agent", client: assistant.client, for: person.name }, may: ["read", "write", "propose"], mayNot: ["approve"] },
  });
  push({
    tool: "guide",
    verb: "read",
    summary: "topic sites",
    status: "ok",
    ms: 24,
    request: { verb: "read", topic: "sites" },
    response: { rules: ["Pages are built from blocks.", "Colours, type and shape come from the design system the site follows.", "Embed assets by reference."], blocks: 8 },
  });
  push({
    tool: "design",
    verb: "read",
    summary: "Northline Corporate (Official)",
    status: "ok",
    ms: 31,
    request: { verb: "read", system: "official" },
    response: { system: "Northline Corporate", version: 3, tokens: 241, logo: "asset:logo.northline" },
  });
  push({
    tool: "find",
    verb: "search",
    summary: "approved assets for this site",
    status: "ok",
    ms: 46,
    request: { verb: "search", kinds: ["chart", "diagram", "illustration", "document"], status: "approved" },
    response: { results: ASSETS.filter((asset) => asset.kind !== "logo").map((asset) => `asset:${asset.id} v${asset.version}`) },
  });
  push({
    tool: "site",
    verb: "create",
    summary: `${slug}, follows Northline Corporate`,
    status: "ok",
    ms: 72,
    request: { verb: "create", site: slug, name: site.name, follows: "official" },
    response: { ok: true, site: slug, revision: 1, pages: ["home"] },
  });
  site.blocks.forEach((block, index) => {
    push({
      tool: "site",
      verb: "write",
      summary: `addBlock ${block.type === "ChartEmbed" || block.type === "DiagramEmbed" ? `AssetEmbed (${block.props.asset})` : block.type}`,
      status: "ok",
      ms: 48 + ((index * 13) % 40),
      request: { verb: "write", site: slug, page: "home", operations: [{ op: "addBlock", id: block.id, ...blockSpec(block) }] },
      response: { ok: true, site: slug, revision: index + 2, onBrand: true },
      adds: block.id,
    });
    const refusal = REFUSALS[site.id];
    if (refusal && refusal.after === block.id) {
      push(refusal.entry);
      push(refusal.retry);
    }
  });
  push({
    tool: "site",
    verb: "check",
    summary: "on brand, 0 issues",
    status: "ok",
    ms: 214,
    request: { verb: "check", site: slug },
    response: { onBrand: true, accessibility: "pass", links: "pass", secrets: "none found" },
  });
  return entries;
}

/* ── Publishing ────────────────────────────────────────────────────────────── */

export interface CheckItem {
  label: string;
  result: string;
  state: "pass" | "note";
}
export interface CheckGroup {
  id: "accessibility" | "secrets" | "links";
  title: string;
  description: string;
  items: CheckItem[];
}
export const RELEASE_CHECKS: Record<SiteId, CheckGroup[]> = {
  launch: [
    {
      id: "accessibility",
      title: "Accessibility",
      description: "Every page, at phone and desktop width, in the design system the snapshot will carry.",
      items: [
        { label: "Text contrast", result: "All pairs meet AA", state: "pass" },
        { label: "Alternative text", result: "9 of 9 images and embeds described", state: "pass" },
        { label: "Heading order", result: "One h1 per page, no skipped level", state: "pass" },
        { label: "Keyboard", result: "Every control reachable, focus visible", state: "pass" },
        { label: "Chart and diagram", result: "Table view and text description present", state: "pass" },
      ],
    },
    {
      id: "secrets",
      title: "Secret scan",
      description: "Pages, block properties, embedded assets and their data.",
      items: [
        { label: "Keys and tokens", result: "None found in 4 pages and 9 assets", state: "pass" },
        { label: "Internal addresses", result: "None found", state: "pass" },
        { label: "Personal data", result: "None found in chart data", state: "pass" },
      ],
    },
    {
      id: "links",
      title: "Links",
      description: "Every link on every page, followed once.",
      items: [
        { label: "Internal links", result: "23 of 23 resolve", state: "pass" },
        { label: "External links", result: "14 of 14 answer", state: "pass" },
        { label: "Redirected", result: "1 link redirects: northline.example/night", state: "note" },
      ],
    },
  ],
  results: [
    {
      id: "accessibility",
      title: "Accessibility",
      description: "Every page, at phone and desktop width, in the design system the snapshot will carry.",
      items: [
        { label: "Text contrast", result: "All pairs meet AA", state: "pass" },
        { label: "Alternative text", result: "6 of 6 images and embeds described", state: "pass" },
        { label: "Heading order", result: "One h1 per page, no skipped level", state: "pass" },
        { label: "Keyboard", result: "Every control reachable, focus visible", state: "pass" },
        { label: "Chart and diagram", result: "Table view and text description present", state: "pass" },
      ],
    },
    {
      id: "secrets",
      title: "Secret scan",
      description: "Pages, block properties, embedded assets and their data.",
      items: [
        { label: "Keys and tokens", result: "None found in 5 pages and 7 assets", state: "pass" },
        { label: "Internal addresses", result: "None found", state: "pass" },
        { label: "Unpublished figures", result: "All figures match the approved interim report", state: "pass" },
      ],
    },
    {
      id: "links",
      title: "Links",
      description: "Every link on every page, followed once.",
      items: [
        { label: "Internal links", result: "31 of 31 resolve", state: "pass" },
        { label: "External links", result: "8 of 8 answer", state: "pass" },
        { label: "Documents", result: "2 of 2 open", state: "pass" },
      ],
    },
  ],
  partners: [
    {
      id: "accessibility",
      title: "Accessibility",
      description: "Every page, at phone and desktop width, in the design system the snapshot will carry.",
      items: [
        { label: "Text contrast", result: "All pairs meet AA", state: "pass" },
        { label: "Alternative text", result: "5 of 5 images and embeds described", state: "pass" },
        { label: "Heading order", result: "One h1 per page, no skipped level", state: "pass" },
        { label: "Keyboard", result: "Every control reachable, focus visible", state: "pass" },
        { label: "Chart and diagram", result: "Table view and text description present", state: "pass" },
      ],
    },
    {
      id: "secrets",
      title: "Secret scan",
      description: "Pages, block properties, embedded assets and their data.",
      items: [
        { label: "Keys and tokens", result: "None found in 2 pages and 5 assets", state: "pass" },
        { label: "Internal addresses", result: "None found", state: "pass" },
        { label: "Sandbox credentials", result: "None found in the integration guide", state: "pass" },
      ],
    },
    {
      id: "links",
      title: "Links",
      description: "Every link on every page, followed once.",
      items: [
        { label: "Internal links", result: "12 of 12 resolve", state: "pass" },
        { label: "External links", result: "5 of 5 answer", state: "pass" },
        { label: "Documents", result: "1 of 1 opens", state: "pass" },
      ],
    },
  ],
};

export const EXPORT_PARTS = [
  { id: "site", label: "Site", detail: "Pages, blocks and their properties" },
  { id: "assets", label: "Assets", detail: "Every embedded chart, diagram, document, illustration and the logo, at the versions shown" },
  { id: "data", label: "Data", detail: "The tables behind the charts" },
  { id: "history", label: "History", detail: "Versions, approvals and assistant activity" },
] as const;
export type ExportPartId = (typeof EXPORT_PARTS)[number]["id"];

/* ── Assistants that can connect ───────────────────────────────────────────── */

export const CLIENTS = [
  { id: "claude-code", name: "Claude Code", kind: "Terminal", where: "its MCP servers" },
  { id: "chatgpt", name: "ChatGPT", kind: "Chat", where: "its connectors" },
  { id: "codex", name: "Codex CLI", kind: "Terminal", where: "its MCP servers" },
  { id: "lm-studio", name: "LM Studio", kind: "Local model", where: "its MCP servers" },
] as const;
export type ClientId = (typeof CLIENTS)[number]["id"];

export const SCOPES = [
  { id: "read", label: "Read assets, sites and design systems", detail: "What you can see in this workspace.", required: true, initial: true },
  { id: "write", label: "Create and edit sites and assets", detail: "As an agent for you. History shows your name with an agent mark.", required: false, initial: true },
  { id: "propose", label: "Propose design changes for review", detail: "A person decides on every proposal.", required: false, initial: true },
  { id: "publish", label: "Publish sites that pass the release check", detail: "Off unless you turn it on.", required: false, initial: false },
] as const;
export type ScopeId = (typeof SCOPES)[number]["id"];

export const NEVER = [
  "Approve a design change or a review",
  "Change who has access",
  "Use a colour, font or script the design system does not hold",
];
