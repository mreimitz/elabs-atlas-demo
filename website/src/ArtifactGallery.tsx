import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpDown, Check, Clipboard,
  CornerDownRight, Download, FileText, GitBranch, Link2, Presentation, Search, Table2,
} from "lucide-react";
import { Button, Input, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@elabs-ai/components-ui";
import { MissionDocument } from "./MissionOutputs";
import { MissionStory } from "./MissionStory";
import { temperatures, exposures, thermalRuns, passMark } from "./MissionChart";
import rawRecipes from "./examples-data.json";
import "./artifact-gallery.css";
import { BASE } from "./base";

type Exhibit = { name: string; subtitle: string; title: string; description: string; prompt: string };

function recipePrompt(id: string) {
  return rawRecipes.find(recipe => recipe.id === id)?.prompt ?? "";
}

function ExhibitSelector({ label, exhibits, selected, onSelect }: {
  label: string; exhibits: Pick<Exhibit, "name" | "subtitle">[]; selected: number; onSelect: (index: number) => void;
}) {
  return <div className="artifact-selector" role="group" aria-label={label}>
    {exhibits.map((item, index) => <Button type="button" variant="ghost" className="artifact-choice" key={item.name}
      aria-label={item.name + " · " + item.subtitle} aria-pressed={index === selected} onClick={() => onSelect(index)}>
      <span><strong>{item.name}</strong><small>{item.subtitle}</small></span>
      <ArrowRight size={18} aria-hidden="true" />
    </Button>)}
  </div>;
}

function AuthoringPrompt({ prompt }: { prompt: string }) {
  const [copied, setCopied] = useState(false);
  const promptRef = useRef<HTMLPreElement>(null);
  const detailsRef = useRef<HTMLDetailsElement>(null);
  useEffect(() => { setCopied(false); }, [prompt]);
  async function copy() {
    try { await navigator.clipboard.writeText(prompt); setCopied(true); }
    catch {
      if (detailsRef.current) detailsRef.current.open = true;
      const selection = window.getSelection();
      if (selection && promptRef.current) {
        const range = document.createRange();
        range.selectNodeContents(promptRef.current);
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }
  }
  return <details className="artifact-prompt" ref={detailsRef}>
    <summary>Create this in Atlas <span>Authoring prompt</span></summary>
    <div className="artifact-prompt-body">
      <pre ref={promptRef}>{prompt}</pre>
      <Button type="button" size="sm" variant="outline" onClick={copy}><Clipboard size={15} aria-hidden="true"/>{copied ? "Prompt copied" : "Copy prompt"}</Button>
      <span className="artifact-sr" aria-live="polite">{copied ? "Authoring prompt copied" : ""}</span>
    </div>
  </details>;
}

const documents: Exhibit[] = [
  {
    name: "Mission readiness", subtitle: "Technical dossier", title: "A technical report built from live knowledge",
    description: "An optical payload illustration and thermal qualification chart become referenced figures in a two-page mission report.",
    prompt: recipePrompt("orbit-document"),
  },
  {
    name: "Second Life manual", subtitle: "Illustrated field guide", title: "The service guide you can keep current",
    description: "An exploded illustration explains the serviceable parts. A process diagram gives the technician the exact handoff and safety decision.",
    prompt: "Create a private native Atlas document titled “Second Life: Field service guide” using an accessible A4 document design. It is a fictional conceptual service, not a real repair instruction. The handheld has a screw-fastened frame, detachable display, replaceable battery and charging module, plus a logic board that remains in place. Locate the accessible native illustration “A device built to come apart” and the process diagram “One returned device, three possible endings”. If missing, create these as private standalone native Atlas illustration and process assets first. Reference them by Atlas asset ID as figures rather than pasting pictures. Page one presents an exploded assembly and three readable part inspection callouts. Page two presents the intake, safety assessment, repair/retest, return/reuse or approved recycling workflow. A failed retest is recorded. Any unsafe device is routed to an approved recycler. Every returned device receives a recorded outcome. Use restrained technical styling, accessible figure captions and link back to the standalone source. Keep the guide private until all references can be reviewed and published by their owners. Return links to the native sources and guide.",
  },
  {
    name: "Morning service decision", subtitle: "Executive decision brief", title: "One page for a decision that cannot wait",
    description: "A concise decision, a referenced trend, the four corridor states and the next review time turn detailed evidence into direction.",
    prompt: recipePrompt("rail-document"),
  },
];

function FigureLink({ children }: { children: ReactNode }) {
  return <span className="artifact-figure-link"><Link2 size={13} aria-hidden="true"/>{children}</span>;
}

function FieldGuide() {
  return <article className="artifact-document field-guide" aria-label="Two-page fictional Second Life field guide" data-theme="light">
    <header className="artifact-document-mast"><span><span className="artifact-manual-mark"/> SECOND LIFE / SERVICE</span><span>Field guide · Concept edition</span></header>
    <div className="artifact-manual-spread">
      <section className="artifact-manual-cover">
        <div className="artifact-manual-title">
          <p>COMPONENT GUIDE</p>
          <h3>Designed to<br/>come apart.</h3>
          <span>Illustrated service overview</span>
        </div>
        <figure>
          <img src={`${BASE}assets/examples/repair-teardown-dark.jpg`} alt="Exploded native Atlas illustration of a fictional repairable handheld with separate display, battery, logic board and charging module." loading="lazy"/>
          <figcaption><span>Fig. 01 · Serviceable assembly</span><FigureLink>Illustration reference</FigureLink></figcaption>
        </figure>
        <p>Design the return, repair and reuse path into the device itself. Separate assemblies allow the service team to inspect individual parts and record the next action.</p>
        <footer className="artifact-page-folio"><span>Assembly &amp; access</span><span>01</span></footer>
      </section>
      <section className="artifact-manual-body">
        <p className="artifact-overline">Inspection &amp; release</p>
        <h3>Every return.<br/>A recorded outcome.</h3>
        <div className="artifact-inspection-list">
          <div><span>A</span><div><strong>Display assembly</strong><p>Record visible damage and inspection result.</p></div></div>
          <div><span>B</span><div><strong>Battery module</strong><p>Identify safety exceptions before any repair.</p></div></div>
          <div><span>C</span><div><strong>Charging module</strong><p>Assess the connection and verify the repair.</p></div></div>
        </div>
        <figure className="artifact-manual-process">
          <img src={`${BASE}assets/examples/repair-flow.jpg`} alt="Native Atlas process diagram for intake, safety assessment, repair, verification, rework and final return, reuse or recycling." loading="lazy"/>
          <figcaption><span>Fig. 02 · Repair workflow</span><FigureLink>Diagram reference</FigureLink></figcaption>
        </figure>
        <blockquote><strong>Verification before release.</strong> If a retest fails, record the exception. Route unsafe devices to an approved recycler.</blockquote>
        <footer className="artifact-page-folio"><span>Conceptual service · Fictional</span><span>02</span></footer>
      </section>
    </div>
  </article>;
}

function DecisionBrief() {
  return <article className="artifact-document decision-brief" aria-label="Fictional morning service decision brief" data-theme="light">
    <header className="artifact-document-mast"><span><span className="artifact-decision-mark"/> HARBORLINE / OPERATIONS</span><span>05:50 · Decision record</span></header>
    <div className="artifact-decision-layout">
      <aside className="artifact-decision-sidebar">
        <p className="artifact-overline">Network release</p>
        <strong className="artifact-decision-number">3<span>/4</span></strong>
        <p>corridors fully cleared</p>
        <div className="artifact-decision-divider"/>
        <p>East corridor</p>
        <strong className="artifact-secondary-number">6/8</strong>
        <p>checks cleared</p>
        <div className="artifact-decision-divider"/>
        <p>Next review</p>
        <strong className="artifact-secondary-number">06:15</strong>
        <p>06:00 release decision</p>
      </aside>
      <section className="artifact-decision-main">
        <p className="artifact-overline">Morning service · Executive brief</p>
        <h3>Open three.<br/>Hold East.</h3>
        <p className="artifact-decision-summary">At 05:50, North, West and Central have each cleared all eight checks. East has cleared six. Authorize the three ready corridors and retain the East hold.</p>
        <figure className="artifact-decision-chart">
          <img src={`${BASE}assets/examples/rail-readiness.jpg`} alt="Native Atlas chart showing North, West and Central reaching eight checks, while East rises to six and stops." loading="lazy"/>
          <figcaption><span>Fig. 01 · 05:05–05:50 release evidence</span><FigureLink>Chart reference</FigureLink></figcaption>
        </figure>
        <div className="artifact-decision-action">
          <span><strong>06:00</strong> Announce the three cleared corridors.</span>
          <span><strong>06:15</strong> Review East's two open checks.</span>
          <span><strong>Until then</strong> Keep the shuttle estimate at 12 min, subject to confirmation.</span>
        </div>
      </section>
    </div>
    <footer className="artifact-document-mast"><span>Illustrative scenario · Fictional data</span><span>Decision brief / 01</span></footer>
  </article>;
}

export function DocumentGallery() {
  const [selected, setSelected] = useState(0);
  const item = documents[selected];
  return <section className="artifact-gallery" aria-label="Document examples gallery">
    <ExhibitSelector label="Document designs" exhibits={documents} selected={selected} onSelect={setSelected}/>
    <div className="artifact-intro">
      <div><h3>{item.title}</h3><p>{item.description}</p></div><span className="artifact-source-note"><FileText size={15} aria-hidden="true"/> Public design preview</span>
    </div>
    {selected === 0 ? <MissionDocument revision={2} availableRevision={2} published={true}/> : selected === 1 ? <FieldGuide/> : <DecisionBrief/>}
    <AuthoringPrompt prompt={item.prompt}/>
  </section>;
}

type Slide = {
  name: string; kicker: string; title: string; body: string; type: "cover" | "visual" | "decision"; image?: string; alt?: string; asset?: string;
  metric?: string; metricLabel?: string; secondary?: { value: string; label: string }; detour?: string;
};
type SampleStory = Exhibit & { scenes: Slide[]; detours: Record<string, Slide> };

const storyIntro: Exhibit = {
  name: "First Light", subtitle: "Mission briefing", title: "Explore the evidence one decision at a time",
  description: "A mission story follows the approved exposure chart, with optional qualification and payload detours. Return to the presentation without losing your place.",
  prompt: recipePrompt("orbit-story"),
};

const repairStory: SampleStory = {
  name: "Second Life", subtitle: "Product impact briefing", title: "Make the case for a circular device",
  description: "Connect the exploded device, pilot outcomes and repair process. Detour into the reason an 18-minute saving matters.",
  prompt: "Create a native Atlas Story in Personal called “Second Life: Designed for return” using an accessible story design with a dark opening, clear key figures, live chart and diagram scenes, and optional detours. This is a fictional electronics repair pilot. Of 80 returned devices, 60 are ready for reuse (42 repaired, 18 refurbished), 11 await assessment and 9 were recycled. A baseline repair takes 48 minutes; guided intake saves 6, pre-kitted tools save 3, a modular charging port saves 13 and a verification retest adds 4 minutes, leaving 30 minutes (18 minutes saved, 37.5% reduction). Locate the accessible standalone assets “A device built to come apart”, “Run the first 30 days”, “A modular charging port drove the 18-minute saving”, and “One returned device, three possible endings”. Create missing private native assets with the given figures and meaningful safety/process labels; use live references by Atlas ID for chart, diagram and illustration scenes. Build the main route: a cover with the device illustration, a key-figures scene 60/80 ready for reuse, an evidence/impact chart, and a process diagram explaining safe return, repair, rework/retest and recycling. From the impact scene add an optional detour to the signed waterfall, and from the opening add an optional illustration detour to the separate display, battery and charging module. Keep the route resumable and include notes. Keep everything private until reviewed. Return the story and source asset links.",
  scenes: [
    {name:"The device", kicker:"SECOND LIFE / Product impact", title:"Designed for return.",body:"A fictional repair service gives useful electronics another life. Start with the device and follow it through the service.",type:"cover",image:"repair-teardown-dark.jpg",alt:"Native Atlas exploded illustration of the modular repairable device",metric:"80",metricLabel:"devices in the first pilot",detour:"inside"},
    {name:"The outcomes",kicker:"Pilot outcomes",title:"Sixty devices get another life.",body:"60 of 80 returned devices are ready for reuse. 42 were repaired and 18 refurbished; 11 await assessment and 9 were recycled.",type:"visual",image:"repair-pilot-dark.jpg",alt:"Native Atlas composition chart of the 80-device intake and the 60 ready devices",asset:"Chart · repair pilot",metric:"75%",metricLabel:"ready for reuse",detour:"saving"},
    {name:"The service",kicker:"From intake to outcome",title:"Verification changes everything.",body:"Restore what is safe. Record every outcome, retest repaired devices and send unsafe returns to approved recycling.",type:"visual",image:"repair-flow.jpg",alt:"Native Atlas swimlane diagram showing intake, safety decision, repair, verification and dispatch",asset:"Diagram · repair process",detour:"inside"},
  ],
  detours: {
    inside:{name:"Inside the device",kicker:"Illustration detour",title:"Every module has a job.",body:"The separate display, replaceable battery and charging module make the service concept visible; the logic board remains in place.",type:"visual",image:"repair-teardown.jpg",alt:"Native Atlas exploded technical illustration of a replaceable battery and charging module in a handheld device",asset:"Illustration · shared parts source"},
    saving:{name:"Where the 18 minutes went",kicker:"Chart detour",title:"48 minutes became 30.",body:"Guided intake −6, pre-kitted tools −3, modular charging port −13, verification retest +4. The net saving is 18 minutes per device.",type:"visual",image:"repair-time-bridge-dark.jpg",alt:"Native Atlas signed waterfall chart showing a 48 minute baseline and a 30 minute final result",asset:"Chart · repair time waterfall",metric:"−37.5%",metricLabel:"time per repair"},
  },
};

const serviceStory: SampleStory = {
  name: "Harborline",subtitle:"Operations decision",title:"A decision-room story with branching evidence",
  description:"Bring a morning service decision to the presentation screen. Open the evidence behind a hold, or inspect the decision board, then return to the main route.",
  prompt: recipePrompt("rail"),
  scenes: [
    {name:"The question",kicker:"HARBORLINE / Morning service",title:"The 06:00 decision.",body:"Three corridors are ready for release. One has two open checks. Decide what the city can announce now.",type:"cover",image:"rail-cover-art.jpg",alt:"Fictional station cover art with a train waiting at dawn",metric:"05:50",metricLabel:"latest verification",detour:"evidence"},
    {name:"The evidence",kicker:"Release readiness",title:"Three are ready. East stops at six.",body:"North, West and Central are at 8/8. East is at 6/8, two safety checks short of release.",type:"visual",image:"rail-readiness-dark.jpg",alt:"Native Atlas line chart showing three corridors at eight checks and East at six",asset:"Chart · corridor readiness",metric:"3/4",metricLabel:"corridors fully cleared",detour:"evidence"},
    {name:"The decision",kicker:"06:00 · Announce",title:"Release three. Hold East.",body:"Communicate the ready corridors. East remains under review until 06:15. The shuttle estimate is 12 minutes, subject to confirmation.",type:"decision",metric:"06:15",metricLabel:"East review",secondary:{value:"12 min",label:"estimated shuttle interval"},detour:"board"},
  ],
  detours: {
    evidence:{name:"Why East is held",kicker:"Evidence detour",title:"Follow each release check.",body:"At the final checkpoint, three corridors have completed all eight checks. East has six; the two outstanding checks keep its hold in place.",type:"visual",image:"rail-readiness.jpg",alt:"Actual Atlas readiness chart of corridor check counts, including East's six of eight",asset:"Chart · shared corridor evidence"},
    board:{name:"Working decision board",kicker:"Board detour",title:"Make the reasoning visible.",body:"Review the three verified corridors, unresolved East decision and the team’s next call together.",type:"visual",image:"rail-board.jpg",alt:"Actual Atlas whiteboard comparing the release options and shared readiness evidence",asset:"Whiteboard · decision review"},
  },
};

function GalleryStoryPlayer({ story }: { story: SampleStory }) {
  const [index, setIndex] = useState(0);
  const [detour, setDetour] = useState<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const visited = useRef(false);
  const slide = detour ? story.detours[detour] : story.scenes[index];
  useEffect(() => {
    if (detour) { visited.current = true; backRef.current?.focus(); }
    else if (visited.current) { triggerRef.current?.focus(); visited.current = false; }
  }, [detour]);
  const showDetour = slide.detour && !detour;
  return <section className="artifact-story-player" aria-label={story.name + " story player"}>
    <div className="artifact-story-meta"><span><Presentation size={17} aria-hidden="true"/> {story.name} · Story</span></div>
    <article className={"artifact-story-scene artifact-story-" + slide.type} data-theme="dark" key={detour ?? index}>
      {slide.type === "cover" && slide.image && <div className="artifact-story-hero-art"><img src={`${BASE}assets/examples/` + slide.image} alt={slide.alt} loading="lazy"/></div>}
      <div className="artifact-story-text">
        <span className="artifact-story-kicker">{slide.kicker}</span>
        {slide.metric && <div className="artifact-story-stat"><strong>{slide.metric}</strong><span>{slide.metricLabel}</span></div>}
        <h4>{slide.title}</h4>
        <p>{slide.body}</p>
        {slide.secondary && <div className="artifact-story-secondary"><strong>{slide.secondary.value}</strong><span>{slide.secondary.label}</span></div>}
      </div>
      {slide.type === "visual" && slide.image && <figure className="artifact-story-figure"><img src={`${BASE}assets/examples/` + slide.image} alt={slide.alt} loading="lazy"/><figcaption><Link2 size={14} aria-hidden="true"/>{slide.asset} · Atlas source asset</figcaption></figure>}
      {showDetour && <div className="artifact-story-detour"><Button ref={triggerRef} type="button" variant="outline" onClick={() => setDetour(slide.detour!)}><CornerDownRight size={17} aria-hidden="true"/>{story.detours[slide.detour!].name}<ArrowRight size={17} aria-hidden="true"/></Button></div>}
    </article>
    <div className="artifact-story-navigation">
      <div className="artifact-story-position"><strong>{slide.name}</strong><span>{detour ? "Optional detour from " + story.scenes[index].name : "Scene " + (index + 1) + " of " + story.scenes.length}</span></div>
      {detour ? <Button ref={backRef} type="button" onClick={() => setDetour(null)}><ArrowLeft size={17} aria-hidden="true"/>Back to story</Button> : <>
        <div className="artifact-story-scenes" role="group" aria-label={story.name + " scenes"}>{story.scenes.map((scene, sceneIndex) => <Button key={scene.name} variant={index === sceneIndex ? "default" : "outline"} size="sm" aria-pressed={index === sceneIndex} type="button" onClick={() => setIndex(sceneIndex)} aria-label={"Scene " + (sceneIndex + 1) + ": " + scene.name}>{sceneIndex + 1}<span>{scene.name}</span></Button>)}</div>
        <div className="artifact-story-arrows"><Button variant="outline" size="icon" disabled={index === 0} aria-label="Previous scene" onClick={() => setIndex(current => current - 1)}><ArrowLeft size={19}/></Button><Button variant="outline" size="icon" disabled={index === story.scenes.length - 1} aria-label="Next scene" onClick={() => setIndex(current => current + 1)}><ArrowRight size={19}/></Button></div>
      </>}
    </div>
    <span className="artifact-sr" aria-live="polite">{slide.name}{detour ? ", detour" : ", scene " + (index + 1)}</span>
  </section>;
}

const stories = [storyIntro, repairStory, serviceStory];

export function StoryGallery() {
  const [selected, setSelected] = useState(0);
  const item = stories[selected];
  return <section className="artifact-gallery" aria-label="Story examples gallery">
    <ExhibitSelector label="Story examples" exhibits={stories} selected={selected} onSelect={setSelected}/>
    <div className="artifact-intro"><div><h3>{item.title}</h3><p>{item.description}</p></div><span className="artifact-source-note"><Presentation size={15} aria-hidden="true"/> Public design preview</span></div>
    {selected === 0 ? <MissionStory revision={2}/> : <GalleryStoryPlayer key={selected} story={selected === 1 ? repairStory : serviceStory}/>}
    <AuthoringPrompt prompt={item.prompt}/>
  </section>;
}

type Cell = string | number;
type RecordRow = Record<string, Cell>;
type Column = { key: string; label: string; numeric?: true; unit?: string; status?: true };
type TableView = { name: string; includes: (row: RecordRow) => boolean };
type TableExhibit = {
  name: string; subtitle: string; title: string; description: string;
  columns: Column[]; rows: RecordRow[]; views: TableView[];
  metric: string; metricLabel: string;
};

const thermalRows: RecordRow[] = thermalRuns.flatMap((row, t) => row.map((usable, e) => ({
  id: "T" + String(t * 6 + e + 1).padStart(2, "0"),
  temperature: temperatures[t], exposure: exposures[e], usable,
  yield: Number((usable / 120 * 100).toFixed(1)), status: usable >= passMark ? "Pass" : "Below threshold"
})));

const inventory: RecordRow[] = [
  { id: "BAT-06", part: "Battery module", stock: 8, minimum: 15, zone: "Diagnostics", owner: "Priya", status: "Reorder" },
  { id: "DSP-02", part: "Display assembly", stock: 24, minimum: 12, zone: "Repair bench", owner: "Nina", status: "Ready" },
  { id: "CHG-03", part: "Charging module", stock: 4, minimum: 15, zone: "Repair bench", owner: "Leon", status: "Reorder" },
  { id: "FST-11", part: "Fastener kit", stock: 42, minimum: 20, zone: "Intake", owner: "Priya", status: "Ready" },
  { id: "CON-08", part: "Display connector", stock: 12, minimum: 10, zone: "Repair bench", owner: "Nina", status: "Ready" },
  { id: "GSK-10", part: "Housing gasket", stock: 6, minimum: 12, zone: "Repair bench", owner: "Leon", status: "Reorder" },
  { id: "CAS-03", part: "Rear housing", stock: 18, minimum: 8, zone: "Dispatch", owner: "Tariq", status: "Ready" },
  { id: "BTN-07", part: "Button assembly", stock: 0, minimum: 6, zone: "Diagnostics", owner: "Priya", status: "Reorder" },
  { id: "LBL-01", part: "Traceability labels", stock: 120, minimum: 40, zone: "Intake", owner: "Nina", status: "Ready" },
  { id: "PKG-05", part: "Reuse packaging", stock: 31, minimum: 20, zone: "Dispatch", owner: "Tariq", status: "Ready" },
  { id: "TST-02", part: "Verification fixture", stock: 2, minimum: 2, zone: "Diagnostics", owner: "Leon", status: "Ready" },
  { id: "FRM-04", part: "Midframe", stock: 8, minimum: 6, zone: "Repair bench", owner: "Tariq", status: "Ready" },
];

const decisions: RecordRow[] = [
  { id: "D-101", decision: "Add a fallback payment processor", area: "Commerce", priority: "High", owner: "Nora", due: "04 Mar", status: "Review" },
  { id: "D-102", decision: "Publish the checkout architecture", area: "Architecture", priority: "High", owner: "Sam", due: "06 Mar", status: "Pending" },
  { id: "D-103", decision: "Validate retry limits", area: "Reliability", priority: "High", owner: "Kai", due: "04 Mar", status: "Review" },
  { id: "D-104", decision: "Approve incident notes", area: "Operations", priority: "Medium", owner: "Maya", due: "07 Mar", status: "Approved" },
  { id: "D-105", decision: "Review source access", area: "Security", priority: "High", owner: "Nora", due: "05 Mar", status: "Pending" },
  { id: "D-106", decision: "Complete rollout runbook", area: "Operations", priority: "Medium", owner: "Sam", due: "08 Mar", status: "Approved" },
  { id: "D-107", decision: "Document the rollback path", area: "Reliability", priority: "High", owner: "Kai", due: "05 Mar", status: "Review" },
  { id: "D-108", decision: "Refresh partner briefing", area: "Commerce", priority: "Medium", owner: "Maya", due: "09 Mar", status: "Pending" },
  { id: "D-109", decision: "Record load-test results", area: "Reliability", priority: "High", owner: "Kai", due: "03 Mar", status: "Approved" },
  { id: "D-110", decision: "Prepare change calendar", area: "Operations", priority: "Low", owner: "Sam", due: "10 Mar", status: "Pending" },
  { id: "D-111", decision: "Define ownership of recovery checks", area: "Architecture", priority: "Medium", owner: "Nora", due: "07 Mar", status: "Review" },
  { id: "D-112", decision: "Close obsolete diagram revision", area: "Architecture", priority: "Low", owner: "Maya", due: "02 Mar", status: "Approved" },
];

const tableExamples: TableExhibit[] = [
  {name:"Thermal test results",subtitle:"Engineering qualification",title:"Find a setting that passes every test",description:"The same First Light data used by the chart, report and story. Filter the failing runs, sort usable frames, or search for an exposure or temperature.",columns:[{key:"id",label:"Run"},{key:"temperature",label:"Temperature",numeric:true,unit:"°C"},{key:"exposure",label:"Exposure",numeric:true,unit:"s"},{key:"usable",label:"Usable frames",numeric:true},{key:"yield",label:"Yield",numeric:true,unit:"%"},{key:"status",label:"Result",status:true}],rows:thermalRows,views:[{name:"All 30 runs",includes:()=>true},{name:"Passing runs",includes:r=>r.status==="Pass"},{name:"Below threshold",includes:r=>r.status==="Below threshold"},{name:"2-second setting",includes:r=>r.exposure===2}],metric:"30",metricLabel:"measured runs · 114 usable frames to pass"},
  {name:"Repair-parts inventory",subtitle:"Warehouse & maintenance",title:"See what could stop the repair bench",description:"A fictional stock ledger shared by the repair team. Open the reorder view to identify parts below minimum and search by owner, part or work area.",columns:[{key:"id",label:"Part ID"},{key:"part",label:"Component"},{key:"stock",label:"On hand",numeric:true},{key:"minimum",label:"Minimum",numeric:true},{key:"zone",label:"Work area"},{key:"owner",label:"Owner"},{key:"status",label:"Stock",status:true}],rows:inventory,views:[{name:"All parts",includes:()=>true},{name:"Reorder",includes:r=>r.status==="Reorder"},{name:"Ready stock",includes:r=>r.status==="Ready"},{name:"Repair bench",includes:r=>r.zone==="Repair bench"}],metric:"4",metricLabel:"parts below the minimum stock level"},
  {name:"Decision register",subtitle:"Cross-team delivery",title:"Keep every decision accountable",description:"A fictional change register for a resilient checkout project. Filter the review and approval views, search ownership and sort by priority or status.",columns:[{key:"id",label:"ID"},{key:"decision",label:"Decision"},{key:"area",label:"Workstream"},{key:"priority",label:"Priority"},{key:"owner",label:"Owner"},{key:"due",label:"Review by"},{key:"status",label:"Decision state",status:true}],rows:decisions,views:[{name:"All decisions",includes:()=>true},{name:"In review",includes:r=>r.status==="Review"},{name:"Open",includes:r=>r.status!=="Approved"},{name:"Approved",includes:r=>r.status==="Approved"}],metric:"8",metricLabel:"decisions still open"},
];

function tableValue(value: Cell, column: Column) {
  if (!column.unit) return value;
  return value + (column.unit === "%" ? "" : " ") + column.unit;
}

function downloadSampleCsv(example: TableExhibit) {
  const escape = (value: Cell) => `"${String(value).replaceAll('"', '""')}"`;
  const header = example.columns.map(column => escape(column.label + (column.unit ? ` (${column.unit})` : ""))).join(",");
  const records = example.rows.map(row => example.columns.map(column => escape(row[column.key])).join(","));
  const csv = new Blob([[header, ...records].join("\r\n") + "\r\n"], {type: "text/csv;charset=utf-8"});
  const url = URL.createObjectURL(csv);
  const link = document.createElement("a");
  link.href = url;
  link.download = `atlas-${example.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-sample.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function TableExample({ example }: { example: TableExhibit }) {
  const [view, setView] = useState(0);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{key:string; descending:boolean}>({key:"id", descending:false});
  const id = useId();
  const rows = example.rows.filter(row => example.views[view].includes(row) && Object.values(row).some(value => String(value).toLowerCase().includes(query.trim().toLowerCase())));
  const sorted = [...rows].sort((a, b) => {
    const av = a[sort.key], bv = b[sort.key];
    const delta = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv), undefined, {numeric:true});
    return sort.descending ? -delta : delta;
  });
  function sortBy(key: string) { setSort(previous => ({key,descending:previous.key === key ? !previous.descending : false})); }
  return <div className="artifact-table-stage" data-theme="light" aria-label={example.name + " table concept"}>
    <header className="artifact-table-heading">
      <div><span><Table2 size={16} aria-hidden="true"/> {example.name}</span><strong>{example.metric}<small>{example.metricLabel}</small></strong></div>
      <span className="artifact-development-note">Standalone table · In development</span>
    </header>
    <div className="artifact-table-toolbar">
      <div className="artifact-table-views" role="group" aria-label={example.name + " named views"}>
        {example.views.map((item,index) => <Button type="button" key={item.name} variant={index===view ? "default":"outline"} size="sm" aria-pressed={index===view} onClick={()=>setView(index)}>{item.name}</Button>)}
      </div>
      <label htmlFor={id} className="artifact-table-search"><Search size={17} aria-hidden="true"/><Input id={id} type="search" value={query} placeholder="Search records" onChange={event=>setQuery(event.target.value)}/><span className="artifact-sr">Search {example.name}</span></label>
    </div>
    <div className="artifact-table-scroll" tabIndex={0} role="region" aria-label={example.name + " records, scrollable table"}>
      <Table aria-label={example.name + " records"}>
        <TableHeader><TableRow>{example.columns.map(column => <TableHead key={column.key} aria-sort={sort.key===column.key?(sort.descending?"descending":"ascending"):"none"} className={column.numeric?"artifact-numeric":undefined}><button type="button" className="artifact-sort-button" onClick={()=>sortBy(column.key)}>{column.label}{sort.key===column.key?(sort.descending?<ArrowDown size={13}/>:<ArrowUp size={13}/>):<ArrowUpDown size={13}/>}</button></TableHead>)}</TableRow></TableHeader>
        <TableBody>{sorted.length ? sorted.map(row => <TableRow key={row.id}>{example.columns.map(column => <TableCell className={column.numeric?"artifact-numeric":undefined} key={column.key}>{column.status ? <span className="artifact-record-status" data-status={String(row[column.key]).toLowerCase()}>{row[column.key]}</span>:tableValue(row[column.key],column)}</TableCell>)}</TableRow>) : <TableRow><TableCell colSpan={example.columns.length}>No records match this view and search.</TableCell></TableRow>}</TableBody>
      </Table>
    </div>
    <footer className="artifact-table-footer"><span aria-live="polite">{sorted.length} of {example.rows.length} records</span><span>Interactive design preview · fictional data</span><Button type="button" variant="ghost" size="sm" onClick={()=>downloadSampleCsv(example)}><Download size={15} aria-hidden="true"/>Download sample CSV</Button></footer>
  </div>;
}

export function TableGallery() {
  const [selected, setSelected] = useState(0);
  const item = tableExamples[selected];
  return <section className="artifact-gallery" aria-label="Table examples gallery">
    <ExhibitSelector label="Table examples" exhibits={tableExamples} selected={selected} onSelect={setSelected}/>
    <div className="artifact-intro"><div><h3>{item.title}</h3><p>{item.description}</p></div></div>
    <TableExample key={selected} example={item}/>
    <p className="artifact-table-note"><GitBranch size={17} aria-hidden="true"/> Explore the planned standalone table experience using named views, search and sort. This public simulation uses fictional data. Standalone tables are in development for the Atlas rc.5 deployment.</p>
  </section>;
}
