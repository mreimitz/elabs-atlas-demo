/**
 * The frame around every screen: the mockup bar (which is not part of the product and says so),
 * and the Atlas workspace chrome with its sidebar.
 */
import { useEffect, useRef, type ReactNode } from "react";
import {
  Blocks,
  ChartColumn,
  GitPullRequestArrow,
  KeyRound,
  LayoutGrid,
  Library,
  Moon,
  PanelsTopLeft,
  Plus,
  RotateCcw,
  Send,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { BrandLogo } from "@elabs-ai/components-icons";
import { Avatar, AvatarFallback, ToggleGroup, ToggleGroupItem, cn } from "@elabs-ai/components-ui";
import { ASSISTANTS, CLIENTS, PEOPLE, SITES, SITE_ORDER, VIEWER, WORKSPACE, type SiteId } from "./data";
import { go, href, useDispatch, useMock, type Route, type Screen } from "./state";

export const MOCKUP_LABEL = "Design mockup - not a live product";

interface Tab {
  screen: Screen;
  label: string;
  icon: LucideIcon;
  /** Screens about one site keep the site that is open. */
  perSite?: boolean;
  next?: boolean;
}

export const TABS: Tab[] = [
  { screen: "overview", label: "Overview", icon: LayoutGrid },
  { screen: "sites", label: "Sites", icon: PanelsTopLeft, perSite: true },
  { screen: "assets", label: "Assets", icon: Library },
  { screen: "editor", label: "Editor", icon: Blocks, perSite: true },
  { screen: "review", label: "Design review", icon: GitPullRequestArrow },
  { screen: "publish", label: "Publish", icon: Send, perSite: true },
  { screen: "connect", label: "Sign in", icon: KeyRound },
  { screen: "dashboard", label: "Dashboard", icon: ChartColumn, next: true },
];

function tabHref(tab: Tab, route: Route) {
  return href(tab.screen, tab.perSite ? route.site : undefined);
}

/** The letter that marks which assistant built a site. */
export function AssistantTag({ site, className }: { site: SiteId; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex size-5 shrink-0 items-center justify-center rounded-sm bg-foreground text-meta font-semibold text-background",
        className,
      )}
      aria-hidden="true"
    >
      {ASSISTANTS[site].key}
    </span>
  );
}

/**
 * The bar above the product. From 64rem it is one line, and every screen stays on it: below 90rem
 * the tabs drop their icons, and below 80rem they sit closer and the wordmark and the words
 * "Reset demo" and "version" give way too. Each form has room to spare for text about a tenth
 * wider than the font's own widths, because browsers round letter widths differently. Under 64rem
 * the screens are a second line that scrolls sideways on a phone, and the current screen is brought
 * to its middle.
 */
export function MockupBar({ route, bare = false }: { route: Route; bare?: boolean }) {
  const state = useMock();
  const dispatch = useDispatch();
  const dark = state.appearance === "dark";
  const strip = useRef<HTMLElement>(null);
  const placed = useRef(false);
  useEffect(() => {
    const nav = strip.current;
    const tab = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !tab) return;
    const from = nav.getBoundingClientRect();
    const at = tab.getBoundingClientRect();
    const left = nav.scrollLeft + at.left - from.left - (nav.clientWidth - at.width) / 2;
    // No glide on the first screen, or for a reader who asked for less motion.
    const still = !placed.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    nav.scrollTo({ left, behavior: still ? "auto" : "smooth" });
    placed.current = true;
  }, [route.screen]);
  const actions = (
    <>
      {bare ? null : (
        <button
          type="button"
          className="mk-bar-tab inline-flex h-8 items-center gap-1.5 rounded-sm px-2.5 text-caption font-medium focus-ring"
          onClick={() => {
            dispatch({ type: "reset" });
            go("overview");
          }}
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only lg:sr-only xl:not-sr-only">Reset demo</span>
        </button>
      )}
      <button
        type="button"
        className="mk-bar-tab inline-flex size-8 items-center justify-center rounded-sm focus-ring"
        aria-label={dark ? "Use the light workspace" : "Use the dark workspace"}
        aria-pressed={dark}
        onClick={() => dispatch({ type: "appearance", value: dark ? "light" : "dark" })}
      >
        {dark ? <Sun className="size-4" aria-hidden="true" /> : <Moon className="size-4" aria-hidden="true" />}
      </button>
    </>
  );
  return (
    <header className="mk-bar relative z-40 flex shrink-0 flex-col lg:h-12 lg:flex-row lg:items-center" data-theme="dark">
      <div className="flex h-11 shrink-0 items-center gap-3 px-3 lg:h-12">
        <span className="mk-stamp inline-flex h-6 shrink-0 items-center whitespace-nowrap rounded-sm px-2 text-meta font-semibold" data-testid="mockup-label">
          {MOCKUP_LABEL}
        </span>
        <a
          href={href("overview")}
          className="hidden items-center gap-2 rounded-sm text-body font-medium focus-ring sm:flex lg:hidden xl:flex"
        >
          Atlas Sites
        </a>
        <div className="ms-auto flex items-center gap-1 lg:hidden">
          {actions}
        </div>
      </div>
      <nav
        ref={strip}
        aria-label="Mockup screens"
        className="mk-no-scrollbar flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto px-2 pb-2 lg:pb-0"
      >
        {bare ? (
          <a href={href("sites", route.site)} className="mk-bar-tab inline-flex h-8 shrink-0 items-center gap-1.5 rounded-sm px-2.5 text-caption font-medium focus-ring">
            Back to the workspace
          </a>
        ) : (
          TABS.map((tab) => {
            const current = tab.screen === route.screen;
            return (
              <a
                key={tab.screen}
                href={tabHref(tab, route)}
                aria-current={current ? "page" : undefined}
                className="mk-bar-tab inline-flex h-8 shrink-0 items-center gap-1.5 rounded-sm px-2.5 text-caption font-medium focus-ring lg:px-2 xl:px-2.5"
              >
                <tab.icon className="hidden size-3.5 @min-[90rem]:block" aria-hidden="true" />
                {tab.label}
                {tab.next ? (
                  <span className="rounded-sm border border-current px-1 text-[0.6875rem] leading-4">
                    Next<span className="lg:sr-only xl:not-sr-only"> version</span>
                  </span>
                ) : null}
              </a>
            );
          })
        )}
      </nav>
      <div className="hidden shrink-0 items-center gap-1 px-3 lg:flex">
        {actions}
      </div>
    </header>
  );
}

function SideLink({
  to,
  current,
  children,
  trailing,
}: {
  to: string;
  current: boolean;
  children: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <a
      href={to}
      aria-current={current ? "page" : undefined}
      className={cn(
        "flex h-8 items-center gap-2 rounded-md px-2 text-body text-sidebar-foreground focus-ring",
        "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        current && "bg-sidebar-accent font-medium text-sidebar-accent-foreground",
      )}
    >
      {children}
      {trailing ? <span className="ms-auto flex items-center">{trailing}</span> : null}
    </a>
  );
}

function SideHeading({ children }: { children: ReactNode }) {
  return <h2 className="px-2 pb-1 pt-4 text-meta font-medium text-sidebar-muted-foreground">{children}</h2>;
}

export function Sidebar({ route }: { route: Route }) {
  const state = useMock();
  const viewer = PEOPLE[VIEWER];
  const onSite = (id: SiteId) => ["sites", "editor", "publish"].includes(route.screen) && route.site === id;
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-e border-sidebar-border bg-sidebar text-sidebar-foreground lg:flex">
      <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-sidebar-border px-4">
        <BrandLogo variant="mark" height={22} tone="white" title="Atlas" />
        <div className="min-w-0 leading-tight">
          <div className="truncate text-body font-semibold">{WORKSPACE.name}</div>
          <div className="truncate text-meta text-sidebar-muted-foreground">{WORKSPACE.host}</div>
        </div>
      </div>
      <nav aria-label="Workspace" className="mk-scroll flex-1 px-2 pb-4">
        <SideHeading>Sites</SideHeading>
        <SideLink to={href("overview")} current={route.screen === "overview"}>
          <LayoutGrid className="size-4 opacity-80" aria-hidden="true" />
          All sites
        </SideLink>
        {SITE_ORDER.map((id) => (
          <SideLink key={id} to={href("sites", id)} current={onSite(id)}>
            <span className="inline-flex size-4 items-center justify-center rounded-sm bg-sidebar-primary text-[0.625rem] font-semibold text-sidebar-primary-foreground" aria-hidden="true">
              {ASSISTANTS[id].key}
            </span>
            <span className="truncate">{SITES[id].name}</span>
          </SideLink>
        ))}
        <SideLink
          to={href("dashboard")}
          current={route.screen === "dashboard"}
          trailing={<span className="rounded-sm border border-sidebar-border px-1 text-[0.625rem] leading-4 text-sidebar-muted-foreground">Next</span>}
        >
          <ChartColumn className="size-4 opacity-80" aria-hidden="true" />
          Dashboard layout
        </SideLink>

        <SideHeading>Workspace</SideHeading>
        <SideLink to={href("assets")} current={route.screen === "assets"}>
          <Library className="size-4 opacity-80" aria-hidden="true" />
          Asset library
        </SideLink>
        <SideLink
          to={href("review")}
          current={route.screen === "review"}
          trailing={
            state.approved ? null : (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-sidebar-primary px-1.5 text-meta font-semibold text-sidebar-primary-foreground">
                1
              </span>
            )
          }
        >
          <GitPullRequestArrow className="size-4 opacity-80" aria-hidden="true" />
          Design changes
        </SideLink>
        <SideLink to={href("editor", route.site)} current={route.screen === "editor"}>
          <Blocks className="size-4 opacity-80" aria-hidden="true" />
          Site editor
        </SideLink>
        <SideLink to={href("publish", route.site)} current={route.screen === "publish"}>
          <Send className="size-4 opacity-80" aria-hidden="true" />
          Publish
        </SideLink>

        <SideHeading>Assistants</SideHeading>
        <ul className="flex flex-col">
          {SITE_ORDER.map((id) => (
            <li key={id} className="flex h-8 items-center gap-2 px-2 text-body">
              <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
              <span className="truncate">{ASSISTANTS[id].client}</span>
              <span className="ms-auto truncate text-meta text-sidebar-muted-foreground">
                for {PEOPLE[ASSISTANTS[id].agentFor].name.split(" ")[0]}
              </span>
            </li>
          ))}
          {state.connected.map((client) => (
            <li key={client} className="flex h-8 items-center gap-2 px-2 text-body">
              <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
              <span className="truncate">{CLIENTS.find((entry) => entry.id === client)?.name}</span>
              <span className="ms-auto truncate text-meta text-sidebar-muted-foreground">for {viewer.name.split(" ")[0]}</span>
            </li>
          ))}
        </ul>
        <SideLink to={href("connect")} current={route.screen === "connect"}>
          <Plus className="size-4 opacity-80" aria-hidden="true" />
          Connect an assistant
        </SideLink>
      </nav>
      <div className="flex shrink-0 items-center gap-2.5 border-t border-sidebar-border px-3 py-3">
        <Avatar className="size-7">
          <AvatarFallback name={viewer.name} />
        </Avatar>
        <div className="min-w-0 leading-tight">
          <div className="truncate text-body font-medium">{viewer.name}</div>
          <div className="truncate text-meta text-sidebar-muted-foreground">{viewer.role}, reviewer</div>
        </div>
      </div>
    </aside>
  );
}

/** The head of a screen: what it is, one sentence on it, and its actions. */
export function ScreenHeader({
  title,
  description,
  badge,
  actions,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  badge?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-x-6 gap-y-3", className)}>
      <div className="min-w-0 flex-1 basis-80">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-title font-semibold text-foreground">{title}</h1>
          {badge}
        </div>
        {description ? <p className="mt-1 max-w-[72ch] text-body text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

/** The switch between the three sites, on the screens that are about one site. */
export function SiteTabs({ screen, current }: { screen: Screen; current: SiteId }) {
  return (
    <nav aria-label="Site" className="flex flex-wrap items-center gap-1">
      {SITE_ORDER.map((id) => (
        <a
          key={id}
          href={href(screen, id)}
          aria-current={id === current ? "page" : undefined}
          className={cn(
            "inline-flex h-8 items-center gap-2 rounded-md border border-transparent px-2.5 text-body text-muted-foreground focus-ring hover:bg-accent hover:text-accent-foreground",
            id === current && "border-border bg-card font-medium text-foreground shadow-card",
          )}
        >
          <AssistantTag site={id} />
          {SITES[id].name}
        </a>
      ))}
    </nav>
  );
}

/* ── A switch between views ────────────────────────────────────────────────── */

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  /** A full name, where the visible label is an icon or is shortened on a phone. */
  name?: string;
  disabled?: boolean;
  testId?: string;
  className?: string;
}

/**
 * One choice out of a few, shown as segments: which design system, which width, which copy.
 * It is a group of radio buttons, not tabs, because it changes what a view shows and has no
 * panels of its own. One segment is always chosen; choosing the chosen one again does nothing.
 */
export function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: SegmentedOption<T>[];
  className?: string;
}) {
  return (
    <ToggleGroup
      type="single"
      variant="segmented"
      size="sm"
      aria-label={label}
      value={value}
      onValueChange={(next) => {
        if (next) onChange(next as T);
      }}
      className={className}
    >
      {options.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          aria-label={option.name}
          disabled={option.disabled}
          data-testid={option.testId}
          className={option.className}
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
