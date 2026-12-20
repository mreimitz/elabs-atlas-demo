import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Bot, ChartNoAxesCombined, Check, Clipboard, FileText, GitBranch, LayoutGrid, Link2, Presentation, RotateCcw, Share2, UserRound } from "lucide-react";
import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from "@elabs-ai/components-ui";
import { ThermalChart, exposures, temperatures, thermalRuns, type MissionRevision } from "./MissionChart";
import { MissionDocument, MissionWhiteboard } from "./MissionOutputs";
import { MissionStory } from "./MissionStory";
import { DraftingSheet } from "./DraftingSheet";
import { example, links } from "./content";
import "./mission-tour.css";
import { BASE } from "./base";

const steps = ["Build", "Publish", "Reuse", "Share", "Update"];
type Output = "chart" | "document" | "story" | "board";
type UpdateState = "waiting" | "draft" | "published" | "refreshed" | "complete";

const outputs = [
  { id: "chart", label: "Source chart", icon: ChartNoAxesCombined },
  { id: "document", label: "Report", icon: FileText },
  { id: "story", label: "Story", icon: Presentation },
  { id: "board", label: "Whiteboard", icon: LayoutGrid },
] as const;

function SourceData({ revision }: { revision: MissionRevision }) {
  const tested = revision === 1 ? 4 : 5;
  const data = ["Temperature °C," + exposures.map(seconds => `${seconds}s`).join(","), ...thermalRuns.slice(0, tested).map((row, index) => `${temperatures[index]},${row.join(",")}`)].join("\n");
  return <details className="mission-source-data">
    <summary>Inspect the editable source · {tested * exposures.length} lab runs</summary>
    <pre tabIndex={0} aria-label={`Chart source data revision ${revision}`}><code>{data}</code></pre>
  </details>;
}

function StepRoute({ phase, complete }: { phase: number; complete: boolean }) {
  return <ol className="mission-route" aria-label="Tour progress">
    {steps.map((step, index) => <li key={step} data-current={phase === index && !complete} data-completed={phase > index || complete} aria-current={phase === index && !complete ? "step" : undefined}>
      <span className="mission-route-number" aria-hidden="true">{phase > index || complete ? <Check size={16} /> : index + 1}</span><strong>{step}</strong>
    </li>)}
  </ol>;
}

function ShareBriefing({ complete }: { complete: boolean }) {
  const [status, setStatus] = useState<"idle" | "copied" | "fallback">("idle");
  const [address, setAddress] = useState("");
  const copy = async () => {
    const url = new URL(window.location.pathname, window.location.origin);
    url.searchParams.set("tour", complete ? "qualified" : "briefing");
    url.hash = "shared-asset";
    setAddress(url.href);
    try {
      await navigator.clipboard.writeText(url.href);
      setStatus("copied");
    } catch {
      setStatus("fallback");
    }
  };
  return <div className="mission-share-link">
    <Button variant="outline" size="lg" type="button" onClick={copy}><Clipboard size={17} />{status === "copied" ? "Copied public demo link" : "Copy briefing demo link"}</Button>
    {status === "fallback" && <input className="mission-share-url" aria-label="Copyable public demo link" readOnly value={address} onFocus={event => event.currentTarget.select()} />}
    <p aria-live="polite">{status === "copied" ? "Anyone can open this example without signing in." : "Share this public example with anyone."}</p>
  </div>;
}

function ReferenceTabs({ update }: { update: UpdateState }) {
  const published = update === "published" || update === "refreshed" || update === "complete";
  return <TabsList variant="underline" className="mission-output-list mission-versioned-tabs" aria-label="Asset revision status">
    {outputs.map(output => {
      const isSource = output.id === "chart";
      const followsPublication = output.id === "board";
      const updated = published && (isSource || followsPublication || update === "complete");
      const refreshed = update === "refreshed" && !isSource && !followsPublication;
      const available = update === "published" && !isSource && !followsPublication;
      const label = isSource && update === "draft" ? "Draft v2 · approved v1" : refreshed ? "Draft v2 · published v1" : available ? "v1 · v2 available" : `${updated ? "v2" : "v1"} · ${followsPublication ? "Approved tile" : "Published"}`;
      const state = updated ? "updated" : available || refreshed ? "available" : "stable";
      return <TabsTrigger value={output.id} key={output.id} className="mission-ref-item" data-revision-state={state}>
        <output.icon size={21} aria-hidden="true"/><span><strong>{output.label}</strong><small>{label}</small></span>{updated && <Check size={17} className="mission-ref-check" aria-hidden="true"/>}{available && <span className="mission-ref-dot" aria-hidden="true"/>}
      </TabsTrigger>;
    })}
  </TabsList>;
}

export function MissionTour() {
  const [phase, setPhase] = useState(0);
  const [view, setView] = useState<Output>("chart");
  const [update, setUpdate] = useState<UpdateState>("waiting");
  const stageRef = useRef<HTMLDivElement>(null);
  const complete = update === "complete";
  const sourceRevision: MissionRevision = update === "draft" || update === "published" || update === "refreshed" || complete ? 2 : 1;
  const approvedRevision: MissionRevision = update === "published" || update === "refreshed" || complete ? 2 : 1;
  const referenceRevision: MissionRevision = update === "refreshed" || complete ? 2 : 1;
  const assetsPublished = phase >= 3 && update !== "refreshed";

  useEffect(() => {
    const entry = new URLSearchParams(window.location.search).get("tour");
    if (entry === "qualified") { setPhase(4); setUpdate("complete"); setView("story"); }
    else if (entry === "briefing") { setPhase(3); setView("story"); }
    if (entry === "qualified" || entry === "briefing") {
      requestAnimationFrame(() => stageRef.current?.scrollIntoView({ block: "start", behavior: "instant" }));
    }
  }, []);

  function revealStage(force = false) {
    const stage = stageRef.current;
    if (!stage) return;
    requestAnimationFrame(() => {
      const top = stage.getBoundingClientRect().top;
      if (force || window.matchMedia("(max-width: 850px)").matches || top < 100 || top > window.innerHeight - 120) stage.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    });
  }

  function reset() {
    setPhase(0); setUpdate("waiting"); setView("chart"); revealStage(true);
  }

  function previewFinished() {
    setPhase(4); setUpdate("complete"); setView("story"); revealStage(true);
  }

  const stage = phase === 0 ? {
    actor: "Lab assistant · AI agent A", icon: Bot, title: "Build the evidence.",
    text: "Your camera needs to capture science-quality images across five temperatures. Turn the lab's first 24 runs into a reusable heat map.",
    detail: "Each run has 120 frames. A setting passes with at least 114 usable frames. The hot test is still pending.",
    action: "Build thermal chart",
    next: () => { setPhase(1); setView("chart"); },
    canvas: "Preview of the chart to build", status: "Sample lab data",
  } : phase === 1 ? {
    actor: "Mission lead · You", icon: UserRound, title: "Publish the first result.",
    text: "The assistant has created an editable chart in your workspace. Two seconds passes every test completed so far.",
    detail: "Review the provisional result and publish it as revision 1. The source and earlier versions stay in Atlas.",
    action: "Publish chart v1",
    next: () => { setPhase(2); setView("document"); },
    canvas: "Camera qualification · Asset created", status: "Draft · v1",
  } : phase === 2 ? {
    actor: "Mission team", icon: GitBranch, title: "Create the briefing.",
    text: "Use the published chart in a readiness report, a presentation and a shared evidence board.",
    detail: "Explore the three deliverables. Each chart figure or scene refers to the same standalone chart.",
    action: "Publish report and story",
    next: () => { setPhase(3); setView("story"); },
    canvas: "Build from the shared library", status: "Report & story drafts",
  } : phase === 3 ? {
    actor: "Mission lead · You", icon: Share2, title: "Share the mission briefing.",
    text: "Present the story to your launch team. Explore why a longer exposure fails, then return to the main presentation.",
    detail: "In Atlas, share assets with colleagues who have the appropriate permissions. Anyone can explore this local example.",
    action: "Share with mission team",
    next: () => { setPhase(4); setView("chart"); setUpdate("waiting"); },
    canvas: "Ready to share", status: "Published · v1 references",
  } : update === "waiting" ? {
    actor: "Test assistant · AI agent B", icon: Bot, title: "One final test arrives.",
    text: "The second assistant receives the +25°C lab results and opens the same chart asset.",
    detail: "Add six new measurements to the existing source. Your published report, story and board retain revision 1 while you review the new draft.",
    action: "Add final thermal test",
    next: () => { setUpdate("draft"); setView("chart"); },
    canvas: "Shared source", status: "Published · v1",
  } : update === "draft" ? {
    actor: "Mission lead · You", icon: UserRound, title: "Review the completed chart.",
    text: "At two seconds the hot test returns 116 usable frames. All five temperatures now pass.",
    detail: "Publish this reviewed revision of the same chart to make the new evidence available to other assets.",
    action: "Publish chart v2",
    next: () => { setUpdate("published"); setView("board"); },
    canvas: "Shared source", status: "Draft · v2",
  } : update === "published" ? {
    actor: "Shared workspace", icon: GitBranch, title: "The update is available everywhere.",
    text: "The board's approved tile now shows v2. The report and story still point to their saved v1 and have an approved update available.",
    detail: "Refresh the two references together in this tour. Their owners can review the new content before republishing.",
    action: "Refresh report and story references",
    next: () => { setUpdate("refreshed"); setView("document"); },
    canvas: "New approved revision", status: "Chart v2 published",
  } : update === "refreshed" ? {
    actor: "Mission lead · You", icon: UserRound, title: "Review the updated deliverables.",
    text: "Both drafts now reference v2. Their earlier published versions still show the original evidence.",
    detail: "Publish the refreshed report and story to share the confirmed qualification decision.",
    action: "Publish updated report and story",
    next: () => { setUpdate("complete"); setView("story"); },
    canvas: "Refreshed references", status: "Report & story drafts · v2",
  } : {
    actor: "Mission briefing complete", icon: Check, title: "Ready for first light.",
    text: "Two seconds qualified across all five tested temperatures. Your team has a published chart, report, story and evidence board built from one shared source.",
    detail: "The chart still has its own editable source and revision history. Your approved work is ready for the next project or assistant.",
    action: "", next: () => {},
    canvas: "First Light · Final deliverables", status: "All references · v2",
  };

  function advance() { stage.next(); revealStage(); }
  const showOutputTabs = phase >= 2;
  const showReferences = phase === 4 && update !== "waiting";
  return <section id="shared-asset" className="mission-tour" data-theme="dark" aria-labelledby="mission-tour-title">
    <DraftingSheet />
    <div className="page-width mission-tour-shell">
      <div className="mission-cover">
        <img src={`${BASE}assets/mission/first-light.webp`} alt="Fictional Earth-observation satellite illuminated above the blue curve of the Earth" width={1440} height={810} loading="lazy" />
        <div className="mission-cover-copy">
          <p className="mission-cover-label">First Light · The interactive Atlas tour</p>
          <h2 id="mission-tour-title">Build a mission<br/><span>briefing.</span></h2>
          <p>Qualify an orbital camera. Turn test data into a mission report and a story you can present. Then follow a new result through every connected asset.</p>
          <div className="mission-cover-actions"><Button size="lg" type="button" onClick={reset}>Start building <ArrowRight size={19}/></Button><Button variant="outline" size="lg" className="mission-preview-button" type="button" onClick={previewFinished}><Presentation size={18}/> See the finished briefing</Button></div>
        </div>
        <span className="mission-cover-credit">Fictional mission · Generated cover art</span>
      </div>
      <div className="mission-workbench" ref={stageRef}>
        <div className="mission-route-header"><StepRoute phase={phase} complete={complete}/>{phase > 0 && <Button variant="ghost" className="mission-restart" type="button" onClick={reset}><RotateCcw size={16}/> Restart tour</Button>}</div>
        <div className="mission-stage-layout">
          <aside className="mission-stage-guide">
            <div className="mission-guide-content" aria-live="polite">
              <p className="mission-actor"><stage.icon size={17} aria-hidden="true"/>{stage.actor}</p>
              <h3>{stage.title}</h3>
              <p className="mission-guide-lead">{stage.text}</p>
              <p className="mission-guide-detail">{stage.detail}</p>
              {phase === 0 && <blockquote className="mission-prompt">“Create a heat map of the camera tests. Highlight the exposures that meet the pass mark.”</blockquote>}
            </div>
            <div className="mission-stage-actions">
              {complete ? <Button size="lg" asChild><a href={`${links.examples}?example=orbit-story`}>Build your own mission briefing <ArrowRight size={19}/></a></Button> : <Button size="lg" onClick={advance} className="mission-advance" type="button">{stage.action}<ArrowRight size={19}/></Button>}
              {(phase === 3 || complete) && <ShareBriefing complete={complete}/>}
            </div>
            {phase === 0 && <figure className="mission-source-preview"><img src={example("imaging-payload.jpg")} width={1564} height={884} alt="Actual Atlas exploded technical illustration of the imaging payload" loading="lazy"/><figcaption>Imaging payload · Actual Atlas illustration</figcaption></figure>}
            {phase >= 2 && <div className="mission-ref-identity"><GitBranch size={18}/><div><strong>Camera qualification</strong><span>One standalone chart · {approvedRevision === 2 ? "Approved v2" : "Approved v1"}</span><span>Referenced in 3 {phase === 2 ? "deliverable previews" : "assets"}</span>{phase === 4 && <span className="mission-team-status"><Share2 size={13}/> Shared with mission team</span>}</div></div>}
          </aside>
          <div className="mission-stage-canvas">
            <div className="mission-canvas-heading"><span>{stage.canvas}</span><span className="mission-stage-status"><span aria-hidden="true"/>{stage.status}</span></div>
            {showOutputTabs ? <Tabs value={view} onValueChange={next => setView(next as Output)} className="mission-output-tabs">
              {showReferences ? <ReferenceTabs update={update}/> : <TabsList variant="underline" aria-label="Preview connected mission assets" className="mission-output-list">{outputs.map(output => <TabsTrigger key={output.id} value={output.id}><output.icon size={16}/>{output.label}</TabsTrigger>)}</TabsList>}
              <TabsContent value="chart"><ThermalChart revision={sourceRevision}/><SourceData revision={sourceRevision}/></TabsContent>
              <TabsContent value="document"><MissionDocument revision={referenceRevision} availableRevision={approvedRevision} published={assetsPublished}/></TabsContent>
              <TabsContent value="story"><MissionStory revision={referenceRevision} onInspectChart={() => setView("chart")}/></TabsContent>
              <TabsContent value="board"><MissionWhiteboard revision={approvedRevision}/></TabsContent>
            </Tabs> : <div key={phase} className={phase === 1 ? "mission-chart-created" : undefined}><ThermalChart revision={1}/>{phase === 1 && <SourceData revision={1}/>}</div>}
            <p className="mission-preview-note"><Link2 size={14}/> Interactive example using fictional test data. {phase >= 2 ? "Previewed references use the selected source revision." : "Select an exposure above to compare its test results."}</p>
          </div>
        </div>
        <div className="mission-evidence-footer"><span>Based on Atlas's real First Light example and its 30-run thermal dataset.</span><a href={`${links.examples}?example=orbit-chart`} className="focus-ring">Inspect the original chart and recipe <ArrowUpRight size={16}/></a></div>
      </div>
    </div>
  </section>;
}
