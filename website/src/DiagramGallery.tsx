import { useEffect, useId, useState } from "react";
import { ArrowDownToLine, ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, Clipboard, Maximize2, Network } from "lucide-react";
import { Button, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@elabs-ai/components-ui";
import "./diagram-gallery.css";
import { BASE } from "./base";

const assetRoot = `${BASE}assets/gallery/diagrams/`;

type Capture = { file: string; alt: string; caption: string };
type ViewOption = { label: string; captures: Capture[]; source?: string; authoring?: string; dark?: boolean };
type DiagramSample = {
  kind: string;
  title: string;
  description: string;
  payoff: string;
  source: string;
  dependencies?: string[];
  authoring: string;
  views: ViewOption[];
};

const diagrams: DiagramSample[] = [
  {
    kind: "Architecture",
    title: "Cold chain, end to end",
    description: "A shipment travels through three operational boundaries, from the refrigerated vehicle to a supply-chain cloud and the logistics team. One risk engine turns sensor readings into verifiable release evidence.",
    payoff: "Explain system boundaries, data movement and the path an exception follows.",
    source: "cold-chain.yaml",
    authoring: "Create a structured architecture diagram in my Personal Atlas workspace. Keep the three operational zones, the highlighted risk engine, all seven flow labels and the three walkthrough steps. Validate it and let me inspect both the technical and visual lenses.",
    views: [
      { label: "Technical lens", captures: [{ file: "cold-chain.webp", alt: "A technical architecture diagram in three zones. A cargo sensor and vehicle gateway supply telemetry to an event stream, risk engine and shipment passport; an exception desk and release decision use that evidence.", caption: "Services, telemetry, operational boundaries and labeled connections." }] },
      { label: "Visual lens", captures: [{ file: "cold-chain-visual.webp", alt: "Visual lens of the same cold chain, simplifying the transport and logistics teams to shared boxes while preserving meaningful data flows.", caption: "A more compact visual lens from the same Atlas diagram source." }] },
      { label: "Walkthrough", captures: [
        { file: "cold-chain-step-1.webp", alt: "First walkthrough step highlights the cargo sensor, vehicle gateway and event stream.", caption: "1 · Capture the journey" },
        { file: "cold-chain-step-2.webp", alt: "Second walkthrough step highlights the risk engine and the exception desk.", caption: "2 · Detect an excursion" },
        { file: "cold-chain-step-3.webp", alt: "Third walkthrough step highlights the shipment passport and release decision.", caption: "3 · Make the release decision" },
      ] },
    ],
  },
  {
    kind: "Sequence",
    title: "Recover a timed-out checkout",
    description: "The checkout service requests card authorization. When the primary processor misses its deadline, the router retries through a backup using the same idempotency key.",
    payoff: "Make request order, alternative flows and failure handling obvious to engineers and reviewers.",
    source: "fallback-sequence.yaml",
    authoring: "Create a native Atlas sequence diagram. Use four participants, an optional fallback fragment spanning the primary timeout through successful alternate authorization, and a walkthrough step focused on that fallback. Explain that idempotency preserves one payment intent across retries; this is a fictional illustrative scenario, not an implementation guarantee.",
    views: [{ label: "Sequence diagram", dark: true, captures: [{ file: "fallback-sequence.webp", alt: "Four participant lifelines showing an order authorization, primary processor timeout, optional alternate authorization with a backup processor and confirmed order response.", caption: "Participants, ordered messages, returns and an optional fallback fragment." }] }],
  },
  {
    kind: "Process",
    title: "A returned device becomes stock again",
    description: "A service desk records the return, a repair lab determines whether it can be restored, and inventory receives a recertified device or recovered materials.",
    payoff: "Make handoffs, decisions, responsibility and exceptions visible across teams.",
    source: "circular-return.yaml",
    authoring: "Create an Atlas process diagram with Service desk, Repair lab and Inventory swimlanes and the Receive, Restore and Resolve phases. Show the repair decision and its two outcomes and preserve the phase and lane assignments. Validate the process and return the editable asset link.",
    views: [{ label: "Swimlane process", captures: [{ file: "circular-return.webp", alt: "Swimlane process with three teams and three phases. A device return moves through condition recording, diagnosis and the repair-viability decision, leading either to repair and verification for resale or to material recovery.", caption: "A cross-functional process with a decision, separate lanes and defined end states." }] }],
  },
  {
    kind: "Data model",
    title: "The battery passport data model",
    description: "Battery packs have modules, safety inspections and lifecycle states. Every service event refers to a module. Keys and cardinalities preserve traceability across the product’s life.",
    payoff: "Design database tables, understand dependencies and review relationships before implementation.",
    source: "battery-passport.yaml",
    authoring: "Create a native Atlas ERD for a fictional battery passport. Include all five entities, fields, primary keys, foreign keys and many-to-one relationships from the source. Preserve SQL-like types and show the column details. Validate the result.",
    views: [{ label: "Entity relationship model", captures: [{ file: "battery-passport.webp", alt: "Entity relationship diagram for Battery pack, Module, Safety inspection, Service event and Lifecycle status, with column types, keys and many-to-one connections.", caption: "Five related entities, inspectable columns, primary keys and foreign keys." }] }],
  },
  {
    kind: "Tree",
    title: "Where does the peak demand come from?",
    description: "Break a factory’s peak demand into production equipment, building services and site utilities. Each leaf identifies a specific reduction action worth investigating.",
    payoff: "Decompose a complex problem into a hierarchy people can understand and explore.",
    source: "energy-tree.yaml",
    authoring: "Build a top-down Atlas tree diagram for a factory peak-demand investigation. Keep the three branches and six concrete improvement actions. The leaves are hypotheses for exploration, so do not fabricate measured savings. Return the editable hierarchy.",
    views: [{ label: "Hierarchy", captures: [{ file: "energy-tree.webp", alt: "A hierarchy branches from factory peak demand into production equipment, building services and site utilities, then into drives, process heat, cooling, lighting, compressed air and pumps.", caption: "A root question, three branches and six investigation opportunities." }] }],
  },
  {
    kind: "Capability map",
    title: "Operating model for circular products",
    description: "Design for repairability, maintain products while they are in service, and recover value at end of use. A shared governance foundation makes that model operational.",
    payoff: "Give leaders an understandable strategic picture of capabilities before discussing implementation details.",
    source: "circular-capabilities.yaml",
    authoring: "Create an Atlas marketecture diagram organized into Design to last, Use and maintain, and Recover the value. Keep the six capabilities, the shared data and governance band, the direction chevrons, and the highlighted refurbishment capability. Validate the diagram and provide the editable asset.",
    views: [{ label: "Marketecture", dark: true, captures: [{ file: "circular-capabilities.webp", alt: "A three-column capability map with six capabilities and a highlighted refurbishment capability, above a shared foundation of asset identity, service history, material provenance and quality evidence.", caption: "A presentation-oriented capability map, organized by lifecycle stage." }] }],
  },
  {
    kind: "Cloud catalog",
    title: "A governed shipment analytics platform",
    description: "Fleet telemetry enters a Kinesis stream, lands in an S3 data lake, and is curated through Glue and Redshift for operational reporting. Each cloud service uses its catalog entry and shipped vendor icon.",
    payoff: "Document infrastructure with named, reusable technology entries and consistent service icons.",
    source: "cloud-catalog.yaml",
    authoring: "Create a native architecture diagram in my Personal Atlas workspace. Resolve the four AWS service references against the Atlas catalog, retaining the source names, manual placement, cloud account boundary and labeled data flows. If an entry is unavailable, request the equivalent catalog ID rather than substituting an invented icon. Validate and share the editable diagram. This is an illustrative architecture, not a deployed infrastructure plan.",
    views: [{ label: "Catalog-backed architecture", captures: [{ file: "cloud-catalog.webp", alt: "An icon-style AWS analytics architecture connecting fleet telemetry through Kinesis, S3, Glue and Redshift to operations reporting.", caption: "Catalog-resolved services with native vendor icons and a cloud account boundary." }] }],
  },
  {
    kind: "Component reuse",
    title: "One clearance gate, two shipping channels",
    description: "Parcel shipping and freight shipping refer to the same reusable clearance gate. The gate’s own diagram is maintained once, with the validation, assessment and release logic kept together.",
    payoff: "Replace copied component drawings with reusable, separately maintained Atlas references.",
    source: "reusable-clearance.yaml",
    dependencies: ["clearance-gate.yaml"],
    authoring: "In my Personal Atlas workspace, create the reusable clearance-gate component from the dependency source first. Then create the two-channel diagram and replace each placeholder ws/clearance-gate.yaml reference with the actual workspace reference for that component. Keep both instances linked to the one saved component. Validate both assets and return their links.",
    views: [
      { label: "Consuming diagram", captures: [{ file: "reusable-clearance.webp", alt: "Parcel shipping and freight shipping each link to a reusable risk clearance gate diagram between order intake and dispatch.", caption: "Two references to a single reusable diagram in separate shipping channels." }] },
      { label: "Referenced component", source: "clearance-gate.yaml", authoring: "Create the reusable risk clearance gate as its own Atlas component. Validate it, preserve its title and the three linked stages, and return its saved workspace reference so other diagrams can reuse it.", captures: [{ file: "clearance-gate.webp", alt: "The shared clearance component shows Validate, highlighted Assess risk, and Decide connected in order.", caption: "One component source, maintained independently of the consuming diagrams." }] },
    ],
  },
  {
    kind: "Versioned architecture",
    title: "Build resilience into checkout",
    description: "The same native architecture moves from one processor to a reviewed fallback route. Existing nodes retain their authored positions; the introduced backup processor is emphasized.",
    payoff: "Show an exact diagram change to your reviewers and reference the correct revision wherever it is used.",
    source: "checkout-v2.yaml",
    authoring: "Create the resilient checkout architecture using the source. The diagram adds a backup processor on timeout while keeping the storefront, checkout API, payment router, primary processor and order ledger stable. Inspect the validated result before publishing or sharing it.",
    views: [
      { label: "With backup", captures: [{ file: "checkout-v2.webp", alt: "Resilient checkout diagram with a highlighted backup processor and alternate timeout route from the payment router.", caption: "Revision 2 · The backup processor and timeout route are visible." }] },
      { label: "Original revision", source: "checkout-v1.yaml", authoring: "Create the original checkout architecture as revision 1. Keep the five source nodes, their manual positions and the four flow labels. Validate it and return the editable asset link. The backup processor has not yet been added in this revision.", captures: [{ file: "checkout-v1.webp", alt: "The original checkout diagram shows storefront, checkout API, payment router, primary processor and order ledger, without a backup processor.", caption: "Revision 1 · Exactly the same existing nodes without the alternate route." }] },
    ],
  },
];

/** Pixel sizes of the captures that are not 1600 × 937, so the frame is reserved before an image loads. */
const captureSizes: Record<string, [width: number, height: number]> = {
  "battery-passport.webp": [1458, 1000],
  "checkout-v1.webp": [1600, 648],
  "checkout-v2.webp": [1600, 648],
  "circular-capabilities.webp": [1600, 946],
  "circular-return.webp": [1600, 946],
  "clearance-gate.webp": [1600, 408],
  "cloud-catalog.webp": [1600, 686],
  "energy-tree.webp": [1600, 660],
  "fallback-sequence.webp": [1600, 946],
};

export function DiagramGallery() {
  const uid = useId();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [viewIndex, setViewIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [sourceText, setSourceText] = useState("");
  const [sourceError, setSourceError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const sample = diagrams[selectedIndex];
  const view = sample.views[viewIndex];
  const capture = view.captures[stepIndex];
  const [captureWidth, captureHeight] = captureSizes[capture.file] ?? [1600, 937];
  const source = view.source ?? sample.source;

  useEffect(() => {
    const controller = new AbortController();
    setSourceText("");
    setSourceError(false);
    setCopied(false);
    const sources = [...new Set([...sample.dependencies ?? [], source])];
    Promise.all(sources.map(async (file) => {
      const response = await fetch(assetRoot + file, { signal: controller.signal });
      if (!response.ok) throw new Error("Unable to load the sample source.");
      const text = await response.text();
      return `${sources.length > 1 ? `Source file: ${file}\n` : ""}\n\`\`\`yaml\n${text.trim()}\n\`\`\``;
    })).then(parts => {
      if (!controller.signal.aborted) setSourceText(parts.join("\n\n"));
    }).catch(() => {
      if (!controller.signal.aborted) setSourceError(true);
    });
    return () => controller.abort();
  }, [sample, source]);

  const authoring = view.authoring ?? sample.authoring;
  const prompt = `${authoring}\n\n${sourceText}`;
  const selectSample = (index: number) => {
    setSelectedIndex(index);
    setViewIndex(0);
    setStepIndex(0);
    setShowPrompt(false);
  };
  const selectView = (index: number) => {
    setViewIndex(index);
    setStepIndex(0);
  };
  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
    } catch {
      setShowPrompt(true);
    }
  };

  return <section className="diagram-gallery" aria-labelledby={uid + "-heading"}>
    <div className="dg-intro">
      <h3 id={uid + "-heading"}>Diagram forms</h3>
      <span className="dg-count"><Network size={17} aria-hidden="true" /> {diagrams.length} examples</span>
    </div>
    <div className="dg-selector" role="group" aria-label="Diagram examples">
      {diagrams.map((diagram, index) => <Button type="button" key={diagram.kind} size="sm" variant={index === selectedIndex ? "default" : "outline"} aria-pressed={index === selectedIndex} onClick={() => selectSample(index)}>{diagram.kind}</Button>)}
    </div>
    <div className="dg-workspace">
      <div className="dg-workspace-heading">
        <div className="dg-heading-text"><span className="dg-type">{sample.kind} <span aria-hidden="true">/</span> Native Atlas diagram</span><h4>{sample.title}</h4><p>{sample.description}</p></div>
        <div className="dg-workspace-actions" role="group" aria-label="Create this diagram">
          <Button type="button" onClick={copyPrompt} disabled={!sourceText} size="sm"><span>{copied ? <Check size={16} /> : <Clipboard size={16} />}</span>{copied ? "Copied" : "Copy authoring prompt"}</Button>
          <Button variant="outline" size="sm" asChild><a href={assetRoot + source} download><ArrowDownToLine size={16} /> YAML</a></Button>
        </div>
      </div>
      <div className="dg-canvas-toolbar">
        <div className="dg-lens-switch" role="group" aria-label="Diagram view">
          {sample.views.map((option, index) => <button type="button" key={option.label} className="dg-view-button" aria-pressed={index === viewIndex} onClick={() => selectView(index)}>{option.label}</button>)}
        </div>
        <div className="dg-provenance"><span aria-hidden="true" /> Actual Atlas viewer output · fictional system</div>
      </div>
      <figure className={`dg-canvas ${view.dark ? "dg-canvas-dark" : ""}`}>
        <img key={capture.file} src={assetRoot + capture.file} alt={capture.alt} width={captureWidth} height={captureHeight} loading="eager" decoding="async" />
        <Dialog>
          <DialogTrigger asChild><Button type="button" variant="secondary" size="sm" className="dg-inspect"><Maximize2 size={16} /> Inspect diagram</Button></DialogTrigger>
          <DialogContent className="dg-dialog">
            <DialogHeader><DialogTitle>{sample.title}</DialogTitle><DialogDescription>{capture.caption} Native Atlas viewer capture of a fictional system. Scroll horizontally on smaller screens to inspect every label.</DialogDescription></DialogHeader>
            <div className={`dg-dialog-picture ${view.dark ? "dg-canvas-dark" : ""}`} tabIndex={0} aria-label="Full-resolution diagram; scroll to inspect"><img src={assetRoot + capture.file} alt={capture.alt} /></div>
            <Button asChild size="sm" variant="outline"><a href={assetRoot + capture.file} download><ArrowDownToLine size={16} /> Download diagram image</a></Button>
          </DialogContent>
        </Dialog>
      </figure>
      {view.captures.length > 1 ? <div className="dg-walk-controls" aria-label="Diagram walkthrough">
        <Button type="button" variant="outline" size="icon" aria-label="Previous diagram step" disabled={stepIndex === 0} onClick={() => setStepIndex(stepIndex - 1)}><ChevronLeft size={18} /></Button>
        <div aria-live="polite"><strong>{capture.caption}</strong><span>Step {stepIndex + 1} of {view.captures.length} · Captured from the Atlas walkthrough</span></div>
        <Button type="button" variant="outline" size="icon" aria-label="Next diagram step" disabled={stepIndex === view.captures.length - 1} onClick={() => setStepIndex(stepIndex + 1)}><ChevronRight size={18} /></Button>
      </div> : <div className="dg-caption"><span>{capture.caption}</span></div>}
      <div className="dg-use-case"><div><span>Why use this form?</span><p>{sample.payoff}</p></div><Button type="button" variant="ghost" size="sm" aria-expanded={showPrompt} aria-controls={uid + "-authoring"} onClick={() => setShowPrompt(!showPrompt)}><BookOpen size={16} /> {showPrompt ? "Hide authoring details" : "How to create it"}<ArrowRight size={14} aria-hidden="true" /></Button></div>
      {showPrompt && <div id={uid + "-authoring"} className="dg-prompt"><h5>Author this diagram with your AI assistant</h5><p>Paste the prompt into an AI client connected to Atlas. The source is included so the result can be checked against the same diagram.</p><textarea aria-label="Copyable diagram authoring prompt" readOnly value={sourceError ? authoring + " Download the YAML source above." : sourceText ? prompt : "Loading the editable source…"}/>{sample.dependencies?.map(file => <a key={file} href={assetRoot + file} download>Download {file}</a>)}</div>}
      <span className="dg-sr-only" role="status">{copied ? "Authoring prompt copied to clipboard." : sourceError ? "Source could not be loaded for copying. Download the YAML file instead." : ""}</span>
    </div>
  </section>;
}
