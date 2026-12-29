/**
 * Publish: the release check every site has to pass, the snapshot that goes to a stable
 * address on the owner's own server, and the export of everything the site is made of.
 */
import { useEffect, useMemo, useState } from "react";
import {
  Accessibility,
  Archive,
  ArrowRight,
  Check,
  CircleCheck,
  CircleDashed,
  Download,
  Globe,
  History,
  Info,
  KeyRound,
  Link2,
  LoaderCircle,
  Play,
  RotateCcw,
  Server,
  type LucideIcon,
} from "lucide-react";
import { Button, CopyableValue, Progress, StatusBadge, cn, downloadBlob, toast } from "@elabs-ai/components-ui";
import {
  ASSET_BY_ID,
  BLOCK_LABEL,
  CHART_VERSIONS,
  EXPORT_PARTS,
  PEOPLE,
  RELEASE_CHECKS,
  SITES,
  SITE_SLUG,
  SYSTEMS,
  WORKSPACE,
  sessionLog,
  type AssetId,
  type Block,
  type CheckGroup,
  type ExportPartId,
  type SiteId,
} from "../data";
import { SiteTabs } from "../shell";
import { SitePreview } from "../site/preview";
import { awaitsAcceptance, hasUnpublishedChanges, href, liveSnapshot, systemBrand, useDispatch, useMock, type MockState } from "../state";

const GROUP_ICON: Record<CheckGroup["id"], LucideIcon> = { accessibility: Accessibility, secrets: KeyRound, links: Link2 };

/** Every asset a page embeds, with the version it shows. */
function embeddedAssets(blocks: Block[]): { id: AssetId; version: number }[] {
  const found = new Map<AssetId, number>();
  for (const block of blocks) {
    if (block.type === "ChartEmbed" || block.type === "DiagramEmbed") {
      found.set(block.props.asset, block.props.pin === "pinned" ? block.props.version : ASSET_BY_ID[block.props.asset].version);
    }
    if (block.type === "Hero" && block.props.media) found.set(block.props.media, ASSET_BY_ID[block.props.media].version);
    if (block.type === "DocumentList") for (const id of block.props.documents) found.set(id, ASSET_BY_ID[id].version);
  }
  found.set("logo.northline", ASSET_BY_ID["logo.northline"].version);
  return [...found].map(([id, version]) => ({ id, version }));
}

/** What a publish would change on the web, in the words of the page. */
function pendingChanges(state: MockState, site: SiteId): string[] {
  const live = liveSnapshot(state, site);
  const working = state.blocks[site];
  if (!live) return [`First publish. ${SITES[site].pages.length} pages go on the web.`];
  const lines: string[] = [];
  const brand = systemBrand(state);
  if (live.brand !== brand) lines.push(`Design system: ${SYSTEMS[live.brand].name} to ${SYSTEMS[brand].name}, with the new logo.`);
  const changed = working.filter((block) => live.blocks.find((entry) => entry.id === block.id) !== block);
  if (changed.length > 0) {
    lines.push(
      `${changed.length} ${changed.length === 1 ? "block" : "blocks"} changed: ${changed.map((block) => BLOCK_LABEL[block.type].toLowerCase()).join(", ")}.`,
    );
  }
  return lines;
}

/* ── Release check ─────────────────────────────────────────────────────────── */

function ReleaseCheck({ site }: { site: SiteId }) {
  const state = useMock();
  const dispatch = useDispatch();
  const groups = RELEASE_CHECKS[site];
  const total = groups.reduce((sum, group) => sum + group.items.length, 0);
  const status = state.check[site];
  const [done, setDone] = useState(0);

  // While the check runs, one item resolves at a time.
  useEffect(() => {
    if (status !== "running") return;
    if (done >= total) {
      dispatch({ type: "check", site, value: "passed" });
      return;
    }
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setDone(done + 1), calm ? 30 : 240);
    return () => window.clearTimeout(timer);
  }, [status, done, total, dispatch, site]);

  const resolved = status === "passed" ? total : status === "running" ? done : 0;
  const notes = groups.flatMap((group) => group.items).filter((item) => item.state === "note").length;
  let seen = 0;
  return (
    <section aria-labelledby="check-title" data-testid="release-check" data-status={status}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 id="check-title" className="text-title font-semibold text-foreground">
              Release check
            </h2>
            {status === "passed" ? (
              <StatusBadge status={{ label: notes > 0 ? `Passed, ${notes} note` : "Passed", tone: "success" }} />
            ) : status === "running" ? (
              <StatusBadge status="running" />
            ) : (
              <StatusBadge status={{ label: "Not run for this working copy", tone: "neutral" }} />
            )}
          </div>
          <p className="mt-1 max-w-[62ch] text-body text-muted-foreground">
            Every publish runs the same check, whoever asks for it. A site that fails stays off the web.
          </p>
        </div>
        <Button
          variant={status === "passed" ? "outline" : "default"}
          disabled={status === "running"}
          data-testid="run-check"
          onClick={() => {
            setDone(0);
            dispatch({ type: "check", site, value: "running" });
          }}
        >
          {status === "running" ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Play aria-hidden="true" />}
          {status === "running" ? "Checking" : status === "passed" ? "Run again" : "Run release check"}
        </Button>
      </div>

      <Progress className="mt-4" value={(resolved / total) * 100} aria-label="Release check progress" />
      <p className="mt-1.5 text-caption tabular-nums text-muted-foreground" aria-live="polite">
        {status === "idle" ? `${total} checks in three groups.` : `${resolved} of ${total} checks done.`}
      </p>

      <div className="mt-4 divide-y divide-border rounded-lg border border-border bg-card">
        {groups.map((group) => {
          const Icon = GROUP_ICON[group.id];
          const start = seen;
          seen += group.items.length;
          const groupDone = Math.max(0, Math.min(group.items.length, resolved - start));
          return (
            <div key={group.id} className="grid gap-x-6 gap-y-3 p-4 md:grid-cols-[15rem_minmax(0,1fr)]" data-testid={`check-${group.id}`}>
              <div className="min-w-0">
                <h3 className="flex items-center gap-2 text-subtitle font-semibold text-foreground">
                  <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                  {group.title}
                </h3>
                <p className="mt-1 text-caption text-muted-foreground">{group.description}</p>
                <p className="mt-2 text-caption tabular-nums text-foreground">
                  {groupDone} of {group.items.length}
                </p>
              </div>
              <ul className="flex min-w-0 flex-col">
                {group.items.map((item, index) => {
                  const position = start + index;
                  const itemState = position < resolved ? item.state : status === "running" && position === resolved ? "checking" : "waiting";
                  return (
                    <li key={item.label} className="grid grid-cols-[1.25rem_minmax(0,11rem)_minmax(0,1fr)] items-baseline gap-x-2 py-1.5" data-state={itemState}>
                      <span className="translate-y-0.5">
                        {itemState === "pass" ? <Check className="size-4 text-success-text" aria-hidden="true" /> : null}
                        {itemState === "note" ? <Info className="size-4 text-info-text" aria-hidden="true" /> : null}
                        {itemState === "checking" ? <LoaderCircle className="size-4 animate-spin text-muted-foreground" aria-hidden="true" /> : null}
                        {itemState === "waiting" ? <CircleDashed className="size-4 text-muted-foreground" aria-hidden="true" /> : null}
                      </span>
                      <span className={cn("text-body text-foreground", itemState === "waiting" && "text-muted-foreground")}>{item.label}</span>
                      <span className="text-caption text-muted-foreground [overflow-wrap:anywhere]">
                        {itemState === "pass" || itemState === "note" ? item.result : itemState === "checking" ? "Checking" : ""}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ── Publish ───────────────────────────────────────────────────────────────── */

function PublishSnapshot({ site }: { site: SiteId }) {
  const state = useMock();
  const dispatch = useDispatch();
  const live = liveSnapshot(state, site);
  const changes = pendingChanges(state, site);
  const pending = hasUnpublishedChanges(state, site);
  const accepting = awaitsAcceptance(state, site);
  const passed = state.check[site] === "passed";
  const next = (live?.number ?? 0) + 1;
  const address = `https://${SITES[site].url}`;
  return (
    <section aria-labelledby="publish-title" data-testid="publish-snapshot">
      <h2 id="publish-title" className="text-title font-semibold text-foreground">
        Publish a snapshot
      </h2>
      <p className="mt-1 max-w-[62ch] text-body text-muted-foreground">
        A snapshot is the site exactly as it passed the check. It does not change afterwards, whatever happens in the workspace.
      </p>

      <div className="mt-4 rounded-lg border border-border bg-card">
        <dl className="divide-y divide-border">
          <div className="grid gap-x-6 gap-y-1 p-4 md:grid-cols-[15rem_minmax(0,1fr)]">
            <dt className="text-caption font-medium text-foreground">Stable address</dt>
            <dd className="min-w-0">
              <CopyableValue value={address} className="max-w-full">
                <span className="truncate">{address}</span>
              </CopyableValue>
              <p className="mt-1 text-caption text-muted-foreground">The address stays the same. Each publish puts the newest snapshot behind it.</p>
            </dd>
          </div>
          <div className="grid gap-x-6 gap-y-1 p-4 md:grid-cols-[15rem_minmax(0,1fr)]">
            <dt className="text-caption font-medium text-foreground">Served by</dt>
            <dd className="min-w-0">
              <span className="flex items-center gap-2 text-body text-foreground">
                <Server className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                {WORKSPACE.publishHost}
              </span>
              <p className="mt-1 text-caption text-muted-foreground">Northline’s own server. The published site does not pass through anyone else.</p>
            </dd>
          </div>
          <div className="grid gap-x-6 gap-y-1 p-4 md:grid-cols-[15rem_minmax(0,1fr)]">
            <dt className="text-caption font-medium text-foreground">{pending ? "This publish changes" : "On the web now"}</dt>
            <dd className="min-w-0" data-testid="pending-changes">
              {pending ? (
                <ul className="flex flex-col gap-1.5">
                  {changes.map((line) => (
                    <li key={line} className="flex items-start gap-2 text-body text-foreground">
                      <ArrowRight className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      {line}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="flex items-start gap-2 text-body text-foreground">
                  <CircleCheck className="mt-0.5 size-4 shrink-0 text-success-text" aria-hidden="true" />
                  Snapshot {live?.number} is what the working copy shows. Nothing waits.
                </p>
              )}
            </dd>
          </div>
        </dl>
        <div className="flex flex-wrap items-center gap-3 border-t border-border p-4">
          <Button
            size="lg"
            disabled={!pending || !passed}
            data-testid="publish"
            onClick={() => {
              dispatch({ type: "publish", site, note: accepting ? "Accepted Corporate v4" : live ? "Published" : "First publish" });
              toast.success(`Snapshot ${next} is on the web.`, { description: address });
            }}
          >
            <Globe aria-hidden="true" />
            {accepting ? `Accept v4 and publish snapshot ${next}` : `Publish snapshot ${next}`}
          </Button>
          <p className="min-w-0 flex-1 text-caption text-muted-foreground">
            {!pending
              ? "The web is up to date."
              : passed
                ? `Signed in as ${PEOPLE.maya.name}. An assistant needs the publish permission to do this.`
                : "Run the release check first."}
          </p>
        </div>
      </div>
    </section>
  );
}

/* ── Export ────────────────────────────────────────────────────────────────── */

function ExportArchive({ site }: { site: SiteId }) {
  const state = useMock();
  const dispatch = useDispatch();
  const blocks = state.blocks[site];
  const assets = useMemo(() => embeddedAssets(blocks), [blocks]);
  const calls = useMemo(() => sessionLog(SITES[site]).length, [site]);
  const chart = assets.find((asset) => asset.id === "chart.passengers");
  const rows = chart ? (CHART_VERSIONS[chart.version]?.rows.length ?? 0) : 0;
  const snapshots = state.snapshots[site];
  const name = `northline-${SITE_SLUG[site]}`;
  const counts: Record<ExportPartId, string> = {
    site: `${SITES[site].pages.length} pages, ${blocks.length} blocks on this page`,
    assets: `${assets.length} assets`,
    data: chart ? `1 table, ${rows} rows` : "No tables",
    history: `${snapshots.length} snapshots, ${calls} assistant calls`,
  };
  const manifest = {
    archive: name,
    exported: WORKSPACE.today,
    workspace: WORKSPACE.host,
    site: { name: SITES[site].name, address: SITES[site].url, pages: SITES[site].pages, blocks: blocks.map((block) => ({ id: block.id, type: block.type })) },
    designSystem: { name: `Northline ${SYSTEMS[systemBrand(state)].name}`, theme: SYSTEMS[systemBrand(state)].theme },
    assets: assets.map((asset) => ({ id: asset.id, name: ASSET_BY_ID[asset.id].name, kind: ASSET_BY_ID[asset.id].kind, version: asset.version })),
    data: chart ? [{ table: "passengers_by_quarter", rows, usedBy: "chart.passengers" }] : [],
    history: {
      snapshots: snapshots.map((snapshot) => ({ number: snapshot.number, when: snapshot.when, by: PEOPLE[snapshot.by as keyof typeof PEOPLE]?.name ?? snapshot.by, note: snapshot.note })),
      assistantCalls: calls,
    },
  };
  return (
    <section aria-labelledby="export-title" data-testid="export">
      <h2 id="export-title" className="text-title font-semibold text-foreground">
        Export the full archive
      </h2>
      <p className="mt-1 max-w-[62ch] text-body text-muted-foreground">
        Everything this site is made of, in one archive. It is yours: keep it, move it, or serve it from somewhere else.
      </p>
      <div className="mt-4 rounded-lg border border-border bg-card">
        <ul className="divide-y divide-border">
          {EXPORT_PARTS.map((part) => (
            <li key={part.id} className="grid gap-x-6 gap-y-0.5 px-4 py-3 md:grid-cols-[15rem_minmax(0,1fr)_auto] md:items-baseline">
              <span className="text-body font-medium text-foreground">{part.label}</span>
              <span className="text-caption text-muted-foreground">{part.detail}</span>
              <span className="text-caption tabular-nums text-foreground">{counts[part.id]}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-3 border-t border-border p-4">
          <Button
            variant="outline"
            size="lg"
            data-testid="export-archive"
            onClick={() => {
              downloadBlob(new Blob([JSON.stringify(manifest, null, 2)], { type: "application/json" }), `${name}.manifest.json`);
              dispatch({ type: "export", site });
              toast.success("Archive exported.", { description: "The mockup saves the manifest: the list of what the archive holds." });
            }}
          >
            {state.exported[site] ? <Download aria-hidden="true" /> : <Archive aria-hidden="true" />}
            {state.exported[site] ? "Export again" : "Export archive"}
          </Button>
          <p className="min-w-0 flex-1 text-caption text-muted-foreground" data-testid="export-status">
            {state.exported[site] ? `Exported today as ${name}.zip. The manifest is in your downloads.` : `${name}.zip. Nothing stays behind that you would need to rebuild the site.`}
          </p>
        </div>
      </div>
    </section>
  );
}

/* ── On the web ────────────────────────────────────────────────────────────── */

function OnTheWeb({ site }: { site: SiteId }) {
  const state = useMock();
  const dispatch = useDispatch();
  const snapshots = state.snapshots[site];
  const live = snapshots[0] ?? null;
  return (
    <aside aria-labelledby="web-title" className="flex min-w-0 flex-col gap-4" data-testid="on-the-web">
      <div>
        <h2 id="web-title" className="text-subtitle font-semibold text-foreground">
          On the web
        </h2>
        <p className="mt-0.5 text-caption text-muted-foreground">
          {live ? `Snapshot ${live.number}, with Northline ${SYSTEMS[live.brand].name}.` : "This site has not been published yet."}
        </p>
      </div>

      <div className="overflow-hidden rounded-lg border border-border-strong bg-card shadow-card">
        <div className="flex items-center gap-2 border-b border-border px-3 py-2 text-meta text-muted-foreground">
          <Globe className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{SITES[site].url}</span>
        </div>
        {live ? (
          <div className="h-56 overflow-hidden" aria-hidden="true">
            <SitePreview site={site} brand={live.brand} blocks={live.blocks} still />
          </div>
        ) : (
          <div className="mk-hatch flex h-56 items-center justify-center px-6 text-center text-caption text-muted-foreground">
            Nothing answers at this address yet.
          </div>
        )}
      </div>
      {live ? (
        <Button variant="outline" size="sm" asChild>
          <a href={href("view", site)}>Open the working copy full screen</a>
        </Button>
      ) : null}

      <div>
        <h3 className="flex items-center gap-2 text-caption font-semibold text-foreground">
          <History className="size-4 text-muted-foreground" aria-hidden="true" />
          Snapshots
        </h3>
        {snapshots.length === 0 ? (
          <p className="mt-2 text-caption text-muted-foreground">The first publish makes snapshot 1.</p>
        ) : (
          <ol className="mt-2 divide-y divide-border rounded-lg border border-border bg-card" data-testid="snapshots">
            {snapshots.map((snapshot, index) => (
              <li key={snapshot.number} className="flex items-center gap-3 px-3 py-2.5">
                <span className="w-8 shrink-0 text-body font-semibold tabular-nums text-foreground">{snapshot.number}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body text-foreground">{snapshot.note}</span>
                  <span className="block truncate text-meta text-muted-foreground">
                    {snapshot.when}, {PEOPLE[snapshot.by as keyof typeof PEOPLE]?.name ?? snapshot.by}, {SYSTEMS[snapshot.brand].name}
                  </span>
                </span>
                {index === 0 ? (
                  <StatusBadge status={{ label: "Live", tone: "success" }} size="sm" />
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      dispatch({ type: "rollback", site, number: snapshot.number });
                      toast(`Rolled back to snapshot ${snapshot.number}.`, { description: "It is on the web as a new snapshot. Nothing is lost." });
                    }}
                  >
                    <RotateCcw aria-hidden="true" />
                    Roll back
                  </Button>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
    </aside>
  );
}

export default function PublishScreen({ site }: { site: SiteId }) {
  return (
    <div className="mk-screen flex h-full flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-border px-4 py-2.5 sm:px-6">
        <h1 className="sr-only">Publish, {SITES[site].name}</h1>
        <SiteTabs screen="publish" current={site} />
      </div>
      <div className="mk-scroll min-h-0 flex-1">
        <div key={site} className="mx-auto grid max-w-[88rem] gap-8 px-4 py-6 sm:px-6 lg:px-8 xl:grid-cols-[minmax(0,1fr)_21rem]">
          <div className="flex min-w-0 flex-col gap-10">
            <ReleaseCheck site={site} />
            <PublishSnapshot site={site} />
            <ExportArchive site={site} />
          </div>
          <OnTheWeb site={site} />
        </div>
      </div>
    </div>
  );
}
