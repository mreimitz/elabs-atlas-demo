import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BarChart3, Check, ClipboardCopy, FileText, GitBranch, Link2, Maximize2, Presentation, RotateCcw, ShieldCheck, Workflow } from "lucide-react";
import { Button, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@elabs-ai/components-ui";
import { links } from "./content";
import "./live-workflow.css";
import { BASE } from "./base";

type Revision = 1 | 2;
type ViewMode = "live" | "pinned";
type Scene = 0 | 1 | 2;
type Detour = "outage" | "routing" | null;
const diagramImage = (revision: Revision) => `${BASE}assets/gallery/diagrams/checkout-v${revision}.webp`;
const chartImage = `${BASE}assets/gallery/charts/checkout-replay.webp`;
const actions = ["Build", "Publish", "Reuse", "Update"];
const sceneNames = ["The plan", "Routing diagram", "Recovery chart"];

const workflowPrompt = `Build a fictional peak-checkout readiness project in my Atlas workspace.

1. Create a standalone architecture diagram titled “Checkout routing”. Draw Storefront → Checkout API → Payment router → Primary processor, with the order ledger recording authorization results. Use named zones, clear directional flows and a visual and a technical view. Keep the source editable.

2. Create a standalone line chart titled “Recovery test: checkouts accepted”. The times are 15:40, 15:45, 15:50, 15:55, 16:00, 16:05, 16:10 and 16:15. The primary-only fictional replay accepted [998,995,989,921,908,903,915,941] per 1000 attempts; the simulated backup replay accepted [997,995,991,982,980,987,991,993]. Label both as fictional replay data. Mark the 16:05 trough and explain the 84 accepted-checkout difference at that point. Do not claim production performance. Validate both sources and return their asset links.

3. Using my permissions, propose and review publication of the sources; ask me before publishing or changing access if confirmation is needed. Create a designed document “Peak checkout readiness plan” with both assets embedded by reference, as figures with captions. Create a Story “Keep checkout open” with a cover, a diagram scene referencing Checkout routing, and a chart scene referencing Recovery test. Add an optional outage-analysis explore detour that returns to the diagram scene, speaker notes and meaningful diagram focus beats. Use the same source ids in each placement.

4. After I approve the change, update the existing diagram by adding a Backup processor and a labeled alternate route from the Payment router. Do not make a new copy of the diagram. Validate the new revision, then review and publish with the required permissions. Show me the source diagram, the document and Story in live view. Explain how their saved pins retain the earlier revision until refreshed and republished; do not silently change previously published snapshots. Return all four asset links and show where each source is used.`;

function DiagramVisual({ revision, className = "" }: { revision: Revision; className?: string }) {
  return <figure className={`checkout-diagram ${className}`} data-revision={revision} key={revision}>
    <img src={diagramImage(revision)} alt={revision === 1 ? "Native Atlas checkout architecture with a storefront, checkout API, payment router, primary processor and order ledger." : "The same checkout architecture, with a new backup processor and an alternate route highlighted."} loading="eager" decoding="async" />
  </figure>;
}

function ChartVisual({ className = "" }: { className?: string }) {
  return <figure className={`checkout-chart ${className}`}>
    <img src={chartImage} alt="Native Atlas line chart of the fictional recovery replay. The primary-only path fell to 903 accepted checkouts per 1000 at 16:05; the backup replay accepted 987." loading="lazy" decoding="async" />
  </figure>;
}

function ArtifactExpand({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return <Dialog>
    <DialogTrigger asChild><Button variant="ghost" size="icon" type="button" className="workflow-expand" aria-label={`Expand ${title}`}><Maximize2 size={17}/></Button></DialogTrigger>
    <DialogContent className="workflow-artifact-dialog">
      <DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>{description}</DialogDescription></DialogHeader>
      <div className="workflow-artifact-full">{children}</div>
    </DialogContent>
  </Dialog>;
}

function RevisionLabel({ version, mode, preview = false }: { version: Revision; mode: ViewMode; preview?: boolean }) {
  return <span className="workflow-reference-label"><Link2 size={14} aria-hidden="true"/> {preview ? "Preview" : mode === "live" ? "Live" : "Saved"} · Diagram v{version}</span>;
}

function LaunchReport({ version, mode, preview = false }: { version: Revision; mode: ViewMode; preview?: boolean }) {
  return <article className="workflow-report" data-theme="light" aria-label="Peak checkout readiness plan document">
    <div className="workflow-report-masthead"><span>PEAK OPERATIONS</span><span>Engineering playbook</span></div>
    <h3>Checkout must<br/><span>stay open.</span></h3>
    <p>Use the same routing architecture and recovery replay to assess the launch plan and document the approved design.</p>
    <figure className="workflow-report-figure"><DiagramVisual revision={version}/><figcaption><strong>01 · Payment routing architecture</strong><RevisionLabel version={version} mode={mode} preview={preview}/></figcaption></figure>
    <figure className="workflow-report-figure"><ChartVisual/><figcaption><strong>02 · Recovery replay</strong><span><Link2 size={13}/> Referenced chart</span></figcaption></figure>
    <footer className="workflow-report-footer">Architecture review <span>Readiness plan / 01</span></footer>
  </article>;
}

function CheckoutStory({ version, mode, preview = false, scene, detour, setScene, setDetour }: { version: Revision; mode: ViewMode; preview?: boolean; scene: Scene; detour: Detour; setScene: (scene: Scene) => void; setDetour: (state: Detour) => void }) {
  const storyRef = useRef<HTMLElement>(null);
  const origin = useRef<Exclude<Detour, null> | null>(null);
  const returnButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (detour) returnButton.current?.focus({ preventScroll: true });
    else if (origin.current) { storyRef.current?.querySelector<HTMLButtonElement>(`[data-detour-trigger="${origin.current}"]`)?.focus({ preventScroll: true }); origin.current = null; }
  }, [detour]);
  function selectScene(next: Scene) { setDetour(null); setScene(next); }
  return <section className="workflow-story" data-theme="dark" ref={storyRef} aria-label="Keep checkout open story player">
    <div className="workflow-story-meta"><Presentation size={16}/> <span>Keep checkout open</span><RevisionLabel version={version} mode={mode} preview={preview}/></div>
    <div className="workflow-story-slide" data-scene={detour ? "detour" : scene}>
      {detour === "routing" ? <article className="workflow-story-diagram" data-theme="light">
        <header><span>Optional diagram detour</span><h3>Zoom into the provider routing.</h3></header>
        <DiagramVisual revision={version} className="checkout-diagram-detail"/>
        <p>Detail of the same shared routing diagram, revision {version}. {version === 2 ? "The highlighted timeout route connects to the backup processor." : "Only the primary processor is shown in this saved design."}</p>
      </article> : detour === "outage" ? <article className="workflow-story-detour" data-theme="light">
        <header><span>Optional evidence detour</span><h3>What happens when the primary processor fails?</h3></header>
        <ChartVisual/>
        <div className="workflow-story-stat"><strong>+84</strong><span>accepted checkouts / 1,000 at 16:05 in the fictional backup replay</span></div>
      </article> : scene === 0 ? <article className="workflow-story-opening">
        <span>Peak operations · Launch briefing</span><h3>Keep checkout<br/><em>open.</em></h3><p>Build a payment path that can recover when a provider fails.</p>
        <div className="workflow-story-cover-diagram"><DiagramVisual revision={version}/></div>
      </article> : scene === 1 ? <article className="workflow-story-diagram" data-theme="light">
        <header><span>Architecture scene</span><h3>Where every payment flows.</h3></header>
        <DiagramVisual revision={version}/>
        <div className="workflow-story-annotation"><GitBranch size={15}/><span>{version === 2 ? "The backup route is visible in the shared diagram." : "One published provider path is visible."}</span></div>
      </article> : <article className="workflow-story-detour" data-theme="light">
        <header><span>Shared chart scene</span><h3>Test the recovery path.</h3></header>
        <ChartVisual/>
        <p>Compare the primary-only replay with the backup replay. Both series belong to the same independent chart.</p>
      </article>}
    </div>
    {detour ? <div className="workflow-story-return"><span>{detour === "routing" ? "Diagram detour" : "Evidence detour"} · returns to routing</span><Button ref={returnButton} size="sm" variant="outline" onClick={() => setDetour(null)}><ArrowLeft size={15}/> Return to diagram</Button></div> : <>
      <div className="workflow-story-route" role="group" aria-label="Story scene route">{sceneNames.map((name, index) => <button key={name} className="workflow-route-scene focus-ring" aria-pressed={scene === index} onClick={() => selectScene(index as Scene)}><span>{index + 1}</span>{name}</button>)}</div>
      <div className="workflow-story-bottom"><div className="workflow-story-arrows"><Button variant="outline" size="icon" aria-label="Previous checkout story scene" disabled={scene === 0} onClick={() => selectScene(Math.max(0, scene - 1) as Scene)}><ArrowLeft size={17}/></Button><Button variant="outline" size="icon" aria-label="Next checkout story scene" disabled={scene === 2} onClick={() => selectScene(Math.min(2, scene + 1) as Scene)}><ArrowRight size={17}/></Button></div>
      {scene === 1 && <div className="workflow-detour-actions"><Button variant="outline" size="sm" className="workflow-detour-button" data-detour-trigger="routing" onClick={() => { origin.current = "routing"; setDetour("routing"); }}>Inspect routing detail <ArrowUpRight size={15}/></Button><Button variant="outline" size="sm" className="workflow-detour-button" data-detour-trigger="outage" onClick={() => { origin.current = "outage"; setDetour("outage"); }}>Explore the outage <ArrowUpRight size={15}/></Button></div>}</div>
    </>}
  </section>;
}

function StoryDialog({ version, mode, preview = false }: { version: Revision; mode: ViewMode; preview?: boolean }) {
  const [scene, setScene] = useState<Scene>(1);
  const [detour, setDetour] = useState<Detour>(null);
  return <ArtifactExpand title="Checkout launch story" description="Explore the shared diagram scene, the replay chart and an optional evidence detour. This is an interactive public design preview."><CheckoutStory version={version} mode={mode} preview={preview} scene={scene} detour={detour} setScene={setScene} setDetour={setDetour}/></ArtifactExpand>;
}

function RoutingComparison({ revision, referenceRevision, mode }: { revision: Revision; referenceRevision: Revision; mode: ViewMode }) {
  const placements = [
    { label: "Routing source", icon: Workflow, version: revision, status: `Source v${revision}` },
    { label: "Document figure", icon: FileText, version: referenceRevision, status: `${mode === "live" ? "Live" : "Saved"} v${referenceRevision}` },
    { label: "Story scene", icon: Presentation, version: referenceRevision, status: `${mode === "live" ? "Live" : "Saved"} v${referenceRevision}` },
  ];
  return <div className="workflow-comparison" aria-label="Immediate reference update comparison" data-updated={revision === 2 && mode === "live"}>
    {placements.map(placement => <figure key={placement.label} className="workflow-comparison-item" data-resolution={placement.version}>
      <figcaption><div><placement.icon size={17}/><strong>{placement.label}</strong></div><span>{placement.status}</span></figcaption>
      <DiagramVisual revision={placement.version} className="checkout-diagram-detail"/>
      <p>{placement.version === 2 ? <><Check size={15}/> Backup route present</> : "Primary route only"}</p>
    </figure>)}
  </div>;
}

function BuildPrompt() {
  const [copied, setCopied] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(workflowPrompt); setCopied(true); } catch { setCopied(false); } };
  return <Dialog onOpenChange={open => { if (!open) setCopied(false); }}>
    <DialogTrigger asChild><Button variant="outline" size="lg"><ClipboardCopy size={17}/> Build this project</Button></DialogTrigger>
    <DialogContent className="workflow-prompt-dialog">
      <DialogHeader><DialogTitle>Build the connected checkout project</DialogTitle><DialogDescription>Paste the prompt into a connected AI assistant and create the source assets in Atlas. The test data is fictional.</DialogDescription></DialogHeader>
      <textarea value={workflowPrompt} readOnly onFocus={event => event.currentTarget.select()} aria-label="Connected checkout build prompt" rows={16}/>
      <div className="workflow-prompt-actions"><Button onClick={copy}><ClipboardCopy size={17}/>{copied ? "Prompt copied" : "Copy project prompt"}</Button><Button variant="outline" asChild><a href={links.getStarted}>Set up Atlas <ArrowRight size={16}/></a></Button></div>
      <span className="workflow-sr-only" role="status">{copied ? "Project prompt copied to clipboard" : ""}</span>
    </DialogContent>
  </Dialog>;
}

export function LiveWorkflow() {
  const [phase, setPhase] = useState(0);
  const [revision, setRevision] = useState<Revision>(1);
  const [mode, setMode] = useState<ViewMode>("live");
  const [scene, setScene] = useState<Scene>(1);
  const [detour, setDetour] = useState<Detour>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const comparisonRef = useRef<HTMLDivElement>(null);
  const placed = phase >= 3;
  const complete = revision === 2;
  const resolvedRevision = mode === "live" ? revision : 1;
  useEffect(() => { const image = new Image(); image.src = diagramImage(2); }, []);

  function reset() { setPhase(0); setRevision(1); setMode("live"); setScene(1); setDetour(null); }
  function reveal() { requestAnimationFrame(() => stageRef.current?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })); }
  function jump() { setPhase(3); setRevision(1); setMode("live"); setScene(1); setDetour(null); reveal(); }
  function advance() {
    if (phase < 3) setPhase(phase + 1);
    else {
      setRevision(2); setMode("live"); setScene(1); setDetour(null); setPhase(4);
      requestAnimationFrame(() => comparisonRef.current?.scrollIntoView({ block: "nearest", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }));
    }
  }
  const content = [
    { title: "Create two independent assets.", description: "Ask an AI assistant to build a routing diagram and recovery test chart for the launch team. Each has its own editable source and can be reused separately.", action: "Create diagram & chart", sourceStatus: "Asset previews", partStatus: "Planned references" },
    { title: "Publish the shared sources.", description: "Review both assets and make the approved versions available to the launch team. They retain their own identities, permissions and revision history.", action: "Publish both assets", sourceStatus: "Draft · v1", partStatus: "Planned references" },
    { title: "Reuse the diagram and chart.", description: "Create a readiness plan and a story briefing. Place the same diagram as a document figure and a diagram scene, then embed the same chart in both.", action: "Embed in report & story", sourceStatus: "Published · v1", partStatus: "Ready to embed" },
    { title: "Change the diagram just once.", description: "A second assistant proposes a backup processor to cover the single point of failure. Review and publish the new route. Watch the report and the story’s live diagram scene change together.", action: "Add & publish backup route", sourceStatus: "Published · v1", partStatus: "Live references · v1" },
    { title: "One update reaches both live views.", description: "The source stays the same asset. Both embedded live diagrams now show the alternate route. The chart still has its own source. Switch to saved views to see the earlier revision remain available.", action: "", sourceStatus: "Diagram v2 · Chart v1", partStatus: mode === "live" ? "Live references · v2" : "Saved references · v1" },
  ][phase];

  return <section id="live-workflow" className="live-workflow" data-theme="dark" aria-labelledby="live-workflow-title">
    <div className="page-width live-workflow-inner">
      <div className="workflow-intro">
        <div><p className="workflow-intro-kicker"><GitBranch size={17}/> Connected Atlas assets</p><h2 id="live-workflow-title">Change once.<br/><span>Every live view.</span></h2><p>Run a fictional peak-checkout project. Build a diagram and chart, embed them in a document and a story, and follow a change through the connected work.</p></div>
        <div className="workflow-intro-action"><figure className="workflow-intro-preview"><div><span><GitBranch size={16}/> Resilient checkout</span><span>Preview · revision 2</span></div><DiagramVisual revision={2} className="checkout-diagram-detail"/><figcaption><Check size={15}/> A backup processor, added to the same source.</figcaption></figure><Button size="lg" variant="outline" onClick={jump}>Jump to the live update <ArrowDown size={19}/></Button></div>
      </div>
      <div className="workflow-stage" ref={stageRef}>
        <div className="workflow-stage-toolbar">
          <ol aria-label="Connected asset workflow steps" className="workflow-steps">{actions.map((action, index) => <li key={action} data-done={phase > index} aria-current={phase === index ? "step" : undefined}><span>{phase > index ? <Check size={16}/> : index + 1}</span>{action}</li>)}</ol>
          {phase > 0 && <Button variant="ghost" onClick={reset}><RotateCcw size={16}/> Restart</Button>}
        </div>
        <div className="workflow-stage-guide" aria-live="polite">
          <div><h3>{content.title}</h3><p>{content.description}</p></div>
          {complete ? <BuildPrompt/> : <Button size="lg" onClick={advance} className="workflow-next">{content.action}<ArrowRight size={20}/></Button>}
        </div>
        <div className="workflow-reference-bar">
          <div><GitBranch size={18}/><strong>One diagram · {placed ? "two placements" : "two planned placements"}</strong><span className="workflow-source-revision">Source {complete ? "v2" : "v1"}</span></div>
          {placed ? <div className="workflow-view-switch" role="group" aria-label="Document and story reference view">
            <button aria-pressed={mode === "live"} disabled={!placed} onClick={() => setMode("live")} className="focus-ring"><span className="workflow-live-dot"/>Live view</button>
            <button aria-pressed={mode === "pinned"} disabled={!placed} onClick={() => setMode("pinned")} className="focus-ring">Saved view</button>
          </div> : <span className="workflow-reference-hint">Embed the assets to compare live and saved views.</span>}
        </div>
        {placed && <div className="workflow-comparison-wrap" ref={comparisonRef}><RoutingComparison revision={revision} referenceRevision={resolvedRevision} mode={mode}/></div>}
        <div className="workflow-artifacts" data-live-update={complete && mode === "live"}>
          <div className="workflow-source-column">
            <div className="workflow-panel-title"><span><Workflow size={18}/> Shared source assets</span><small>{content.sourceStatus}</small></div>
            <section className="workflow-source-asset" aria-label="Shared checkout routing diagram">
              <div className="workflow-source-heading"><div><span>Diagram · standalone asset</span><h4>Checkout routing</h4></div><ArtifactExpand title="Checkout routing diagram" description={`Native Atlas rendering of shared diagram revision ${revision}.`}><DiagramVisual revision={revision}/></ArtifactExpand></div>
              <DiagramVisual revision={revision}/>
              {placed && <div className="workflow-source-change"><span>{complete ? "Published source change" : "Proposed source change"}</span><code>{"router -> backup: { label: On timeout, emphasis: focal }"}</code></div>}
              <div className="workflow-source-footer"><span><GitBranch size={15}/> Source v{revision}</span><a href={`${BASE}assets/gallery/diagrams/checkout-v${revision}.yaml`} download>Source YAML <ArrowUpRight size={14}/></a></div>
            </section>
            <section className="workflow-source-asset" aria-label="Shared recovery test chart">
              <div className="workflow-source-heading"><div><span>Chart · standalone asset</span><h4>Recovery replay</h4></div><ArtifactExpand title="Recovery replay chart" description="Native Atlas rendering of the fictional checkout test chart."><ChartVisual/></ArtifactExpand></div>
              <ChartVisual/>
              <div className="workflow-source-footer"><span><BarChart3 size={15}/> 8 test checkpoints</span><a href={`${BASE}assets/gallery/charts/checkout-replay.yaml`} download>Source YAML <ArrowUpRight size={14}/></a></div>
            </section>
          </div>
          <div className="workflow-output-column">
            <div className="workflow-panel-title"><span><FileText size={18}/> Document</span><ArtifactExpand title="Peak checkout readiness plan" description="Public design preview incorporating two independent Atlas assets by reference."><LaunchReport version={resolvedRevision} mode={mode} preview={!placed}/></ArtifactExpand></div>
            <LaunchReport version={resolvedRevision} mode={mode} preview={!placed}/>
            <div className="workflow-output-caption"><Link2 size={15}/><span>{placed ? content.partStatus : "Preview · embeds shared sources"}</span></div>
          </div>
          <div className="workflow-output-column workflow-story-column">
            <div className="workflow-panel-title"><span><Presentation size={18}/> Story</span><StoryDialog version={resolvedRevision} mode={mode} preview={!placed}/></div>
            <CheckoutStory version={resolvedRevision} mode={mode} preview={!placed} scene={scene} detour={detour} setScene={setScene} setDetour={setDetour}/>
            <div className="workflow-output-caption"><Link2 size={15}/><span>{placed ? content.partStatus : "Preview · same diagram in a scene"}</span></div>
          </div>
        </div>
        <div className="workflow-stage-footer"><div><ShieldCheck size={19}/><p><strong>Live and saved views are both intentional.</strong> Live references use the latest readable source. Saved views retain their recorded revision until the owners refresh the pins and publish again.</p></div><a href="#shared-asset" className="focus-ring">Explore the reviewed publication workflow <ArrowDown size={17}/></a></div>
      </div>
      <p className="workflow-provenance">An interactive illustration of the released Atlas workflow with native Atlas diagram and chart artwork, fictional replay data and designed public previews.</p>
    </div>
  </section>;
}
