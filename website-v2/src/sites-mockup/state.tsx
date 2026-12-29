/**
 * The mockup's one store and its hash routes. Every screen reads the same state, so approving
 * the design change on one screen restyles the sites on all of them, and an edit made in the
 * editor shows in the overview, the site view and "Used in".
 */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useSyncExternalStore,
  type Dispatch,
  type ReactNode,
} from "react";
import {
  ASSETS,
  CHART_LATEST,
  INITIAL_PUBLISHED,
  SITES,
  SITE_ORDER,
  SCOPES,
  type AssetId,
  type Block,
  type Brand,
  type ClientId,
  type ScopeId,
  type SiteId,
} from "./data";

/* ── Routes ────────────────────────────────────────────────────────────────── */

export type Screen =
  | "overview"
  | "sites"
  | "assets"
  | "editor"
  | "review"
  | "publish"
  | "connect"
  | "dashboard"
  | "view";

export interface Route {
  screen: Screen;
  site: SiteId;
  asset: AssetId;
  query: URLSearchParams;
}

const SCREENS: Screen[] = ["overview", "sites", "assets", "editor", "review", "publish", "connect", "dashboard", "view"];

function parseRoute(hash: string): Route {
  const [path = "", search = ""] = hash.replace(/^#\/?/, "").split("?");
  const [first = "", second = ""] = path.split("/");
  const screen = SCREENS.includes(first as Screen) ? (first as Screen) : "overview";
  const site = SITE_ORDER.includes(second as SiteId) ? (second as SiteId) : "launch";
  const asset = ASSETS.some((entry) => entry.id === second) ? (second as AssetId) : "chart.passengers";
  return { screen, site, asset, query: new URLSearchParams(search) };
}

function subscribeHash(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(
    subscribeHash,
    () => window.location.hash,
    () => "",
  );
  return useMemo(() => parseRoute(hash), [hash]);
}

/** The address of a screen. Every jump in the mockup is a real link to one of these. */
export function href(screen: Screen, param?: string): string {
  return param ? `#/${screen}/${param}` : `#/${screen}`;
}

export function go(screen: Screen, param?: string) {
  window.location.hash = href(screen, param).slice(1);
}

/* ── State ─────────────────────────────────────────────────────────────────── */

export interface Snapshot {
  number: number;
  when: string;
  by: string;
  brand: Brand;
  note: string;
  blocks: Block[];
}

export type CheckState = "idle" | "running" | "passed";

export interface MockState {
  appearance: "light" | "dark";
  /** The design change DC-27. Approved means Corporate v4 is the Official design system. */
  approved: boolean;
  /** Counts design-system switches, so every preview knows when to play the wipe. */
  switches: number;
  /** The working copy of each site. */
  blocks: Record<SiteId, Block[]>;
  /** What is on the web, newest first. An empty list means the site is not on the web. */
  snapshots: Record<SiteId, Snapshot[]>;
  check: Record<SiteId, CheckState>;
  exported: Record<SiteId, boolean>;
  connected: ClientId[];
  scopes: Record<ScopeId, boolean>;
}

function initialState(query?: URLSearchParams): MockState {
  const approved = query?.get("design") === "v4";
  return {
    appearance: query?.get("appearance") === "dark" ? "dark" : "light",
    approved,
    switches: 0,
    blocks: { launch: SITES.launch.blocks, results: SITES.results.blocks, partners: SITES.partners.blocks },
    snapshots: Object.fromEntries(
      SITE_ORDER.map((id) => {
        const published = INITIAL_PUBLISHED[id];
        return [
          id,
          published
            ? [
                {
                  number: published.snapshot,
                  when: published.when,
                  by: SITES[id].owner,
                  brand: "day" as Brand,
                  note: "Published",
                  blocks: SITES[id].blocks,
                },
                {
                  number: published.snapshot - 1,
                  when: id === "launch" ? "2 November" : "29 October",
                  by: SITES[id].owner,
                  brand: "day" as Brand,
                  note: "Published",
                  blocks: SITES[id].blocks,
                },
              ]
            : [],
        ];
      }),
    ) as Record<SiteId, Snapshot[]>,
    check: { launch: "idle", results: "idle", partners: "idle" },
    exported: { launch: false, results: false, partners: false },
    connected: [],
    scopes: Object.fromEntries(SCOPES.map((scope) => [scope.id, scope.initial])) as Record<ScopeId, boolean>,
  };
}

export type Action =
  | { type: "appearance"; value: "light" | "dark" }
  | { type: "approve" }
  | { type: "revert" }
  | { type: "block"; site: SiteId; block: string; props: Record<string, unknown> }
  | { type: "pins"; sites: SiteId[] }
  | { type: "check"; site: SiteId; value: CheckState }
  | { type: "publish"; site: SiteId; note: string }
  | { type: "rollback"; site: SiteId; number: number }
  | { type: "export"; site: SiteId }
  | { type: "connect"; client: ClientId }
  | { type: "scope"; scope: ScopeId; value: boolean }
  | { type: "reset" };

function reducer(state: MockState, action: Action): MockState {
  switch (action.type) {
    case "appearance":
      return { ...state, appearance: action.value };
    case "approve":
      // A new design system changes what a snapshot would carry, so every release check runs again.
      return state.approved
        ? state
        : { ...state, approved: true, switches: state.switches + 1, check: { launch: "idle", results: "idle", partners: "idle" } };
    case "revert":
      return state.approved ? { ...initialState(), appearance: state.appearance, switches: state.switches + 1 } : state;
    case "block":
      return {
        ...state,
        check: { ...state.check, [action.site]: "idle" },
        blocks: {
          ...state.blocks,
          [action.site]: state.blocks[action.site].map((block) =>
            block.id === action.block ? ({ ...block, props: { ...block.props, ...action.props } } as Block) : block,
          ),
        },
      };
    case "pins": {
      const blocks = { ...state.blocks };
      const check = { ...state.check };
      for (const site of action.sites) {
        check[site] = "idle";
        blocks[site] = blocks[site].map((block) =>
          block.type === "ChartEmbed" && block.props.pin === "pinned"
            ? { ...block, props: { ...block.props, version: CHART_LATEST } }
            : block,
        );
      }
      return { ...state, blocks, check };
    }
    case "check":
      return { ...state, check: { ...state.check, [action.site]: action.value } };
    case "publish": {
      const previous = state.snapshots[action.site];
      const snapshot: Snapshot = {
        number: (previous[0]?.number ?? 0) + 1,
        when: "Today",
        by: "maya",
        brand: state.approved ? "night" : "day",
        note: action.note,
        blocks: state.blocks[action.site],
      };
      return { ...state, snapshots: { ...state.snapshots, [action.site]: [snapshot, ...previous] } };
    }
    case "rollback": {
      const previous = state.snapshots[action.site];
      const target = previous.find((snapshot) => snapshot.number === action.number);
      if (!target) return state;
      const snapshot: Snapshot = {
        ...target,
        number: (previous[0]?.number ?? 0) + 1,
        when: "Today",
        by: "maya",
        note: `Rolled back to snapshot ${target.number}`,
      };
      return { ...state, snapshots: { ...state.snapshots, [action.site]: [snapshot, ...previous] } };
    }
    case "export":
      return { ...state, exported: { ...state.exported, [action.site]: true } };
    case "connect":
      return state.connected.includes(action.client) ? state : { ...state, connected: [...state.connected, action.client] };
    case "scope":
      return { ...state, scopes: { ...state.scopes, [action.scope]: action.value } };
    case "reset":
      return { ...initialState(), appearance: state.appearance, switches: state.approved ? state.switches + 1 : state.switches };
  }
}

/* ── What the screens ask of the state ─────────────────────────────────────── */

/** The design system every site in the workspace follows. */
export function systemBrand(state: MockState): Brand {
  return state.approved ? "night" : "day";
}

/** The newest snapshot on the web, or null for a site that is not on the web. */
export function liveSnapshot(state: MockState, site: SiteId): Snapshot | null {
  return state.snapshots[site][0] ?? null;
}

/**
 * A major design change reaches a site that is on the web only when its owner accepts it.
 * True while the workspace already shows the new design system and the web still shows the old.
 */
export function awaitsAcceptance(state: MockState, site: SiteId): boolean {
  const live = liveSnapshot(state, site);
  return state.approved && live !== null && live.brand !== "night";
}

/** True when the working copy differs from what is on the web. */
export function hasUnpublishedChanges(state: MockState, site: SiteId): boolean {
  const live = liveSnapshot(state, site);
  if (!live) return true;
  return live.blocks !== state.blocks[site] || live.brand !== systemBrand(state);
}

const StateContext = createContext<MockState | null>(null);
const DispatchContext = createContext<Dispatch<Action> | null>(null);

export function MockProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => initialState(parseRoute(window.location.hash).query));
  useEffect(() => {
    document.documentElement.dataset.theme = state.appearance;
  }, [state.appearance]);
  return (
    <StateContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>{children}</DispatchContext.Provider>
    </StateContext.Provider>
  );
}

export function useMock(): MockState {
  const state = useContext(StateContext);
  if (!state) throw new Error("useMock needs MockProvider.");
  return state;
}

export function useDispatch(): Dispatch<Action> {
  const dispatch = useContext(DispatchContext);
  if (!dispatch) throw new Error("useDispatch needs MockProvider.");
  return dispatch;
}
