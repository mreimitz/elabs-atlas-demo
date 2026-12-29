import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, Download, LayoutGrid, Link2, Maximize2, Minimize2, Search } from "lucide-react";
import {
  Button, Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
  Input, Textarea,
} from "@elabs-ai/components-ui";
import { DraftingSheet } from "./DraftingSheet";
import { Header, Footer } from "./SiteChrome";
import { example, exampleThumbnail, links, setupForExample } from "./content";
import rawRecipes from "./examples-data.json";
import "./examples-guide.css";
import { AssetLibrary } from "./AssetLibrary";
import { WorkflowFilm } from "./WorkflowFilm";
import { LiveWorkflow } from "./LiveWorkflow";
import { MissionTour } from "./MissionTour";
import { BASE } from "./base";

type Workflow = "all" | "decision" | "system" | "project";
type Family = "all" | "diagram" | "chart" | "illustration" | "document" | "story" | "whiteboard" | "image" | "workspace" | "design" | "tables";
type RecipeImage = { file: string; name: string; alt: string; reference: boolean; source?: "public-tour" };
type Recipe = { id: string; group: Exclude<Workflow, "all">; kindLabel: string; title: string; description: string; prompt: string; previews: RecipeImage[]; detour?: RecipeImage };
type Filters = { workflow: Workflow; family: Family; query: string };
type OpenState = { filters: Filters; recipe: Recipe | undefined };

const recipes = rawRecipes as Recipe[];
const families: { id: Family; label: string; kinds: string[]; terms?: string[] }[] = [
  { id: "all", label: "All asset types", kinds: [] },
  { id: "diagram", label: "Diagrams", kinds: ["Architecture", "Sequence", "Data model", "Tree", "Process", "Marketecture"], terms: ["diagram", "diagrams", "flowchart", "flowcharts", "erd"] },
  { id: "chart", label: "Charts", kinds: ["Chart"], terms: ["chart", "charts", "graph", "graphs"] },
  { id: "illustration", label: "Illustrations", kinds: ["Illustration"], terms: ["illustration", "illustrations", "isometric"] },
  { id: "document", label: "Documents", kinds: ["Document"], terms: ["document", "documents"] },
  { id: "story", label: "Stories", kinds: ["Story"], terms: ["story", "stories", "presentation", "presentations", "slides"] },
  { id: "whiteboard", label: "Whiteboards", kinds: ["Whiteboard"], terms: ["whiteboard", "whiteboards"] },
  { id: "image", label: "Images", kinds: ["Image"], terms: ["image", "images", "photo", "photos"] },
  { id: "workspace", label: "Workspace", kinds: ["Component", "Catalog entry", "Project", "Product"] },
  { id: "design", label: "Designs", kinds: ["Theme", "Document design", "Story design"] },
  { id: "tables", label: "Tables (on the roadmap)", kinds: [] },
];

const paths = [
  {
    id: "system", title: "Explain a system", project: "From orbit to first light",
    image: "imaging-payload.jpg",
    detail: "Qualify an imaging payload, combine its evidence in a report and whiteboard, and present the mission briefing.",
    steps: [
      { id: "orbit-payload", label: "Show the instrument" },
      { id: "orbit-architecture", label: "Map the system" },
      { id: "orbit-chart", label: "Verify thermal tests" },
      { id: "orbit-board", label: "Review shared evidence" },
      { id: "orbit-document", label: "Build the report" },
      { id: "orbit-story", label: "Present the briefing" },
    ],
  },
  {
    id: "project", title: "Hand off a project", project: "A second life for devices",
    image: "repair-teardown-dark.jpg",
    detail: "Connect a product design, operating process, results and delivery plan.",
    steps: [
      { id: "repair-teardown", label: "Explain the design" },
      { id: "repair-flow", label: "Map the process" },
      { id: "repair-chart", label: "Show the results" },
      { id: "repair-project", label: "Plan the handoff" },
    ],
  },
  {
    id: "decision", title: "Make a decision", project: "The 06:00 decision",
    image: "rail-cover-art.jpg",
    detail: "Follow the evidence into a decision that can be shared and reviewed.",
    steps: [
      { id: "rail-chart", label: "Gather evidence" },
      { id: "rail-board", label: "Compare options" },
      { id: "rail-document", label: "Record the decision" },
      { id: "rail", label: "Present it" },
    ],
  },
] as const;

const prerequisiteNotes: Record<string, string> = {
  rail: "An optional station photograph and related evidence assets can enrich the result.",
  "rail-board": "Reuse the readiness chart if available; the prompt also includes a standalone alternative.",
  "rail-document": "Reuse the readiness chart if available; the prompt also includes a standalone alternative.",
  "rail-image": "Prepare a photograph you have permission to use, along with its credit.",
  "rail-design": "Design access is required to save a design draft. The prompt includes a brief as an alternative.",
  "orbit-story": "Reuse the camera qualification chart, imaging payload illustration and architecture diagram when available. The prompt can create missing sources. Review their publication and sharing before publishing the story.",
  "orbit-document": "The prompt can create missing native sources before embedding them. A custom page design may require design permissions.",
  "orbit-board": "Use the Approved tile resolution when the chart has a publication. The prompt includes a draft alternative while review is pending.",
  "orbit-catalog": "Catalog permissions and source information may be needed. The prompt includes a proposal as an alternative.",
  "repair-capabilities": "The existing repair process and pilot plan are optional reference assets.",
  "repair-project": "An existing process and brief are optional; the prompt can create them if needed.",
  "repair-product": "Existing capability, process and pilot assets are optional references.",
  "repair-theme": "Design access is required to save a theme draft. The prompt includes a design brief as an alternative.",
  "repair-design": "Design access is required to save a custom design draft. The prompt includes a document and brief as an alternative.",
};

function recipeFamily(recipe: Recipe) {
  return families.find(family => family.kinds.includes(recipe.kindLabel));
}

function matchesQuery(recipe: Recipe, query: string) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const family = recipeFamily(recipe);
  const searchable = `${recipe.title} ${recipe.kindLabel} ${recipe.description} ${recipe.prompt} ${family?.label ?? ""} ${family?.terms?.join(" ") ?? ""}`.toLowerCase();
  return terms.every(term => searchable.includes(term));
}

function readLocation(): OpenState {
  const params = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
  const workflow = paths.find(path => path.id === params.get("workflow"))?.id ?? "all";
  const family = families.find(item => item.id === params.get("type"))?.id ?? "all";
  return {
    filters: { workflow, family, query: params.get("q") ?? "" },
    recipe: recipes.find(recipe => recipe.id === params.get("example")),
  };
}

function guideLocation(filters: Filters, recipe?: Recipe) {
  const url = new URL(window.location.href);
  const params = url.searchParams;
  const values = { workflow: filters.workflow === "all" ? "" : filters.workflow, type: filters.family === "all" ? "" : filters.family, q: filters.query, example: recipe?.id ?? "" };
  for (const [key, value] of Object.entries(values)) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
  return url;
}

const corridorData = [
  { name: "North", checks: [6,8,8,8,8,8,8,8,8,8] },
  { name: "West", checks: [2,3,4,6,8,8,8,8,8,8] },
  { name: "Central", checks: [2,3,4,4,5,6,7,8,8,8] },
  { name: "East", checks: [2,3,4,4,5,6,6,6,6,6] },
];
const checkpoints = Array.from({ length: 10 }, (_, index) => `05:${String(5 + index * 5).padStart(2, "0")}`);

function RailDataPreview() {
  const [checkpoint, setCheckpoint] = useState(9);
  return <section className="guide-data-preview" aria-labelledby="guide-data-title">
    <div className="guide-data-heading"><div><h3 id="guide-data-title">Explore the fictional chart data</h3><p>Same ten checkpoints as the detailed chart above.</p></div><a href={`${BASE}assets/data/rail-readiness.csv`} download="rail-readiness.csv" className="guide-full-image focus-ring"><Download size={15} /> CSV</a></div>
    <div className="guide-data-time"><label htmlFor="rail-checkpoint">Checkpoint</label><output htmlFor="rail-checkpoint">{checkpoints[checkpoint]}</output></div>
    <input id="rail-checkpoint" className="guide-data-range" type="range" min={0} max={9} step={1} value={checkpoint} aria-valuetext={checkpoints[checkpoint]} onChange={event => setCheckpoint(Number(event.target.value))} />
    <div className="guide-data-axis"><span>05:05</span><span>05:50</span></div>
    <div role="group" aria-label={`Corridor checks at ${checkpoints[checkpoint]}`} className="guide-data-bars">
      {corridorData.map(corridor => <div className="guide-data-row" key={corridor.name}>
        <span>{corridor.name}</span><span className="guide-data-track" aria-hidden="true"><span data-complete={corridor.checks[checkpoint] === 8} style={{ width: `${corridor.checks[checkpoint] / 8 * 100}%` }} /></span><strong>{corridor.checks[checkpoint]}/8</strong>
      </div>)}
    </div>
    <p>Eight checks are required to clear a corridor. This is a read-only sample, separate from Atlas.</p>
  </section>;
}

function workflowForRecipe(recipe: Recipe) {
  const path = paths.find(item => item.id === recipe.group)!;
  const primaryIds: string[] = path.steps.map(step => step.id);
  const ordered = [...primaryIds, ...recipes.filter(item => item.group === recipe.group && !primaryIds.includes(item.id)).map(item => item.id)];
  return { path, ordered, index: ordered.indexOf(recipe.id) };
}

function RecipeDetail({ recipe, navigateRecipe }: { recipe: Recipe; navigateRecipe: (recipe: Recipe) => void }) {
  const images = recipe.detour ? [...recipe.previews, recipe.detour] : recipe.previews;
  const [activeImage, setActiveImage] = useState(0);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "manual">("idle");
  const [linkStatus, setLinkStatus] = useState<"idle" | "copied" | "manual">("idle");
  const [enlarged, setEnlarged] = useState(false);
  const promptRef = useRef<HTMLTextAreaElement>(null);
  const active = images[activeImage];
  const workflow = workflowForRecipe(recipe);
  const previous = recipes.find(item => item.id === workflow.ordered[workflow.index - 1]);
  const following = recipes.find(item => item.id === workflow.ordered[workflow.index + 1]);

  async function copyPrompt() {
    setLinkStatus("idle");
    try {
      await navigator.clipboard.writeText(recipe.prompt);
      setCopyStatus("copied");
    } catch {
      promptRef.current?.focus();
      promptRef.current?.select();
      setCopyStatus("manual");
    }
  }

  async function copyLink() {
    setCopyStatus("idle");
    const direct = new URL(window.location.pathname, window.location.origin);
    direct.searchParams.set("example", recipe.id);
    try {
      await navigator.clipboard.writeText(direct.href);
      setLinkStatus("copied");
    } catch {
      setLinkStatus("manual");
    }
  }

  const feedback = linkStatus === "copied" ? "Example link copied."
    : linkStatus === "manual" ? "Copy this example’s address from your browser."
    : copyStatus === "copied" ? "Ready to paste into your assistant."
    : copyStatus === "manual" ? "The prompt is selected. Copy the selected text."
    : "";

  return <>
    <DialogHeader className="guide-dialog-header">
      <span className="recipe-kind">{recipe.kindLabel} · Fictional example</span>
      <DialogTitle tabIndex={-1}>{recipe.title}</DialogTitle>
      <DialogDescription>{recipe.description}</DialogDescription>
    </DialogHeader>
    <DialogBody className="guide-dialog-body">
      <div className="guide-dialog-grid">
        <div className="guide-preview">
          <div className="guide-preview-frame" data-theme="dark">
            <div className={`guide-detail-image${enlarged ? " is-enlarged" : ""}`} tabIndex={enlarged ? 0 : undefined} role={enlarged ? "region" : undefined} aria-label={enlarged ? "Enlarged output, scroll to explore" : undefined}><img key={active.file} src={example(active.file)} alt={active.alt} /></div>
            <div className="guide-view-caption"><span>{active.name}</span><span>{activeImage + 1} / {images.length}</span></div>
            {active.reference && <p className="recipe-reference">{active.source === "public-tour" ? "Public tour design preview" : "Related Atlas reference view"}</p>}
            {images.length > 1 && <div className="guide-variants" role="group" aria-label="Example views">{images.map((item, index) => <Button key={`${item.file}-${index}`} size="sm" variant={activeImage === index ? "default" : "outline"} aria-pressed={activeImage === index} onClick={() => { setActiveImage(index); setEnlarged(false); }}>{item.name}</Button>)}</div>}
          </div>
          <div className="guide-preview-actions">
            <Button size="sm" variant="outline" aria-pressed={enlarged} onClick={() => setEnlarged(!enlarged)}>{enlarged ? <Minimize2 size={16} /> : <Maximize2 size={16} />}{enlarged ? "Fit preview" : "Enlarge preview"}</Button>
            <a className="guide-full-image focus-ring" href={example(active.file)} target="_blank" rel="noreferrer">Inspect full-size output <ArrowUpRight size={15} /></a>
          </div>
          {recipe.id === "rail-chart" && <RailDataPreview />}
        </div>
        <div className="guide-prompt-pane">
          <h3 id={`prompt-title-${recipe.id}`}>Build it with your AI</h3>
          <p>Starting prompt for a compatible assistant connected to your Atlas workspace. The generated result can vary.</p>
          <div className="guide-prerequisites">
            <strong>Before you start</strong>
            {prerequisiteNotes[recipe.id] && <p>{prerequisiteNotes[recipe.id]}</p>}
            <div><a href={setupForExample(recipe.id)}>Set up Atlas and connect your AI <ArrowUpRight size={13} /></a></div>
          </div>
          <Textarea ref={promptRef} readOnly value={recipe.prompt} aria-label={`Prompt for ${recipe.title}`} className="guide-prompt" spellCheck={false} />
        </div>
      </div>
      <nav className="guide-recipe-navigation" aria-label="Example workflow">
        <div><strong>{workflow.path.title}</strong><span>{workflow.index + 1} of {workflow.ordered.length} examples in this workflow</span></div>
        <div className="guide-recipe-nav-actions">
          {previous && <Button variant="outline" onClick={() => navigateRecipe(previous)}><ArrowLeft size={16} /> <span>Previous: {previous.title}</span></Button>}
          {following && <Button variant="outline" onClick={() => navigateRecipe(following)}><span>Next: {following.title}</span> <ArrowRight size={16} /></Button>}
        </div>
      </nav>
    </DialogBody>
    <DialogFooter className="guide-dialog-footer">
      <div className="guide-dialog-status" role="status">{feedback}</div>
      <Button type="button" variant="outline" onClick={copyLink}>{linkStatus === "copied" ? <Check size={18} /> : <Link2 size={18} />}{linkStatus === "copied" ? "Link copied" : "Copy link"}</Button>
      <Button type="button" onClick={copyPrompt} className="guide-copy-prompt">{copyStatus === "copied" ? <Check size={18} /> : <Copy size={18} />}{copyStatus === "copied" ? "Copied to clipboard" : "Copy prompt"}</Button>
    </DialogFooter>
  </>;
}

function RecipeCard({ recipe, openRecipe, featured = false }: { recipe: Recipe; openRecipe: (recipe: Recipe, trigger: HTMLElement) => void; featured?: boolean }) {
  const preview = recipe.previews[0];
  return <button id={`guide-recipe-${recipe.id}`} type="button" className={`recipe-card guide-recipe-card focus-ring${featured ? " guide-recipe-featured" : ""}`} aria-label={`Explore ${recipe.title}`} aria-haspopup="dialog" onClick={event => openRecipe(recipe, event.currentTarget)}>
    <span className={`guide-card-image${recipe.kindLabel === "Image" ? " guide-card-photo" : ""}`}><img src={exampleThumbnail(preview.file, 720)} srcSet={`${exampleThumbnail(preview.file, 360)} 360w, ${exampleThumbnail(preview.file, 720)} 720w`} sizes={featured ? "(max-width: 620px) calc(100vw - 36px), (max-width: 850px) 55vw, 43vw" : "(max-width: 620px) 135px, (max-width: 850px) 45vw, 30vw"} alt="" loading="lazy" /></span>
    <span className="guide-card-content"><span className="recipe-kind">{featured ? "Start here · " : ""}{recipe.kindLabel}{preview.source === "public-tour" ? " · Public tour design preview" : ""}</span><strong>{recipe.title}</strong><span className="guide-card-summary">{recipe.description}</span><span className="guide-card-action">View example &amp; prompt <ArrowRight size={17} /></span></span>
  </button>;
}

export function ExamplesPage() {
  const [initial] = useState(readLocation);
  const [filters, setFilters] = useState(initial.filters);
  const [selected, setSelected] = useState(initial.recipe);
  const [lastRecipe, setLastRecipe] = useState(initial.recipe);
  const triggerRef = useRef<HTMLElement | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function restoreLocation() {
      const state = readLocation();
      setFilters(state.filters);
      setSelected(state.recipe);
      if (state.recipe) {
        triggerRef.current = null;
        setLastRecipe(state.recipe);
      }
    }
    window.addEventListener("popstate", restoreLocation);
    return () => window.removeEventListener("popstate", restoreLocation);
  }, []);

  function updateFilters(next: Filters) {
    setFilters(next);
    window.history.replaceState(window.history.state, "", guideLocation(next));
  }

  function openRecipe(recipe: Recipe, trigger: HTMLElement) {
    triggerRef.current = trigger;
    setLastRecipe(recipe);
    setSelected(recipe);
    window.history.pushState({ ...window.history.state, atlasGuideRecipe: true }, "", guideLocation(filters, recipe));
  }

  function navigateRecipe(recipe: Recipe) {
    setLastRecipe(recipe);
    setSelected(recipe);
    window.history.replaceState(window.history.state, "", guideLocation(filters, recipe));
    requestAnimationFrame(() => {
      const title = document.querySelector<HTMLElement>(".guide-dialog [data-slot=dialog-title]");
      title?.focus();
      document.querySelector<HTMLElement>(".guide-dialog-body")?.scrollTo({ top: 0 });
    });
  }

  function closeRecipe() {
    setSelected(undefined);
    if (window.history.state?.atlasGuideRecipe === true) {
      window.history.back();
    } else {
      window.history.replaceState(window.history.state, "", guideLocation(filters));
    }
  }

  function restoreFocus(event: Event) {
    event.preventDefault();
    const trigger = triggerRef.current;
    const card = lastRecipe ? document.getElementById(`guide-recipe-${lastRecipe.id}`) : null;
    const target = trigger?.isConnected ? trigger : card ?? searchRef.current;
    target?.focus({ preventScroll: false });
  }

  const activePath = paths.find(path => path.id === filters.workflow);
  const filtered = recipes.filter(recipe =>
    (filters.workflow === "all" || recipe.group === filters.workflow)
    && (filters.family === "all" || recipeFamily(recipe)?.id === filters.family)
    && matchesQuery(recipe, filters.query)
  );

  const hasFilters = filters.workflow !== "all" || filters.family !== "all" || Boolean(filters.query);
  const clearFilters = () => {
    updateFilters({ workflow: "all", family: "all", query: "" });
    searchRef.current?.focus();
  };
  const chooseWorkflow = (workflow: Workflow) => updateFilters({ ...filters, workflow });

  return <div className="fable">
    <a href="#main" className="skip-link">Skip to content</a>
    <Header page="examples" />
    <main id="main" className="examples-page guide-page">
      <section className="guide-intro page-width" aria-labelledby="guide-title">
        <DraftingSheet />
        <div>
          <h1 id="guide-title">What will you make next?</h1>
          <p>Explore the assets Atlas ships today: diagrams, charts, illustrations, documents, stories and whiteboards. Tables, linked tables, workbooks, forms and design systems are on the roadmap. Copy a prompt or follow a whole workflow.</p>
        </div>
        <div className="guide-setup"><strong>New to Atlas?</strong><div><Button size="lg" asChild className="guide-starter-action"><a href={`${links.getStarted}#first-asset`}>Build your first asset <ArrowRight size={17} /></a></Button></div><p>Get connected and try a small example. <a href="#example-library">Jump to project recipes</a> or <a href="#shared-asset">take the First Light tour</a>.</p></div>
      </section>

      <AssetLibrary />
      <div className="page-width guide-recipe-title"><h2>Explore complete projects and recipes.</h2><p>Take the next step with a guided authoring prompt and related assets.</p></div>
      <section id="example-library" className="guide-library page-width" aria-labelledby="library-heading">
        <div className="guide-discovery">
          <div className="guide-search-wrap">
            <label htmlFor="guide-search">Find examples</label>
            <div className="guide-search"><Search size={20} aria-hidden="true" /><Input id="guide-search" ref={searchRef} type="search" aria-label="Search examples" placeholder="Search examples…" value={filters.query} onChange={event => updateFilters({ ...filters, query: event.target.value })} /></div>
          </div>
          <div className="guide-type-wrap">
            <label htmlFor="guide-type">Asset type</label>
            <select id="guide-type" className="guide-type-select focus-ring" value={filters.family} onChange={event => updateFilters({ ...filters, family: event.target.value as Family })}>
              {families.map(family => <option key={family.id} value={family.id}>{family.label}</option>)}
            </select>
          </div>
        </div>

        <div className="guide-workflows" role="group" aria-label="Filter examples by workflow">
          <button type="button" aria-pressed={filters.workflow === "all"} onClick={() => chooseWorkflow("all")} className="guide-workflow guide-workflow-all focus-ring"><LayoutGrid size={22} aria-hidden="true" /><span><strong>All examples</strong><small>{recipes.length} prompts</small></span></button>
          {paths.map(path => <button key={path.id} type="button" className="guide-workflow focus-ring" aria-label={path.title} aria-pressed={filters.workflow === path.id} onClick={() => chooseWorkflow(path.id)}><img src={exampleThumbnail(path.image, 360)} alt="" /><span><strong>{path.title}</strong><small>{path.project}</small></span></button>)}
        </div>

        {activePath && <div className="guide-workflow-detail">
          <div><h2>{activePath.project}</h2><p>{activePath.detail}</p></div>
          <ol aria-label="Suggested workflow steps">{activePath.steps.map((step, index) => {
            const recipe = recipes.find(item => item.id === step.id)!;
            return <li key={step.id}><button type="button" className="guide-step focus-ring" onClick={event => openRecipe(recipe, event.currentTarget)}><span>{index + 1}</span>{step.label}<ArrowRight size={15} aria-hidden="true" /></button></li>;
          })}</ol>
        </div>}

        <div className="guide-result-heading">
          <div><h2 id="library-heading">{filters.family === "tables" ? "Tables" : "Examples"}</h2><p className="example-results" role="status">{filters.family === "tables" ? "On the roadmap · Not in this release" : <>{filtered.length} {filtered.length === 1 ? "example" : "examples"}{activePath ? ` · ${activePath.title}` : ""}{filters.family !== "all" ? ` · ${families.find(family => family.id === filters.family)?.label}` : ""}</>}</p></div>
          {hasFilters && <Button type="button" variant="outline" onClick={clearFilters} className="guide-clear">Clear filters</Button>}
        </div>
        {filters.family === "tables" ? <div className="guide-table-concept">
          <div><span className="recipe-kind">On the roadmap</span><h3>Explore the planned user table</h3><p>Try sorting and filtering fictional First Light camera qualification records. User tables are not part of 0.1.0-rc.5, and this preview has no released recipe.</p></div>
          <Button asChild><a href={`${links.examples}?asset=tables#assets`}>View planned table preview <ArrowRight size={17} /></a></Button>
        </div> : filtered.length ? !hasFilters ? <div className="guide-example-groups">
          {paths.map(path => <section key={path.id} aria-labelledby={`guide-group-${path.id}`} className="guide-example-group">
            <div className="guide-group-heading"><div><h3 id={`guide-group-${path.id}`}>{path.project}</h3><p>{path.detail}</p></div><Button variant="outline" size="sm" onClick={() => chooseWorkflow(path.id)}>Follow workflow <ArrowRight size={16} /></Button></div>
            <div className="guide-example-grid">{workflowForRecipe(filtered.find(recipe => recipe.group === path.id)!).ordered.map((id, index) => <RecipeCard key={id} recipe={recipes.find(recipe => recipe.id === id)!} featured={index === 0} openRecipe={openRecipe} />)}</div>
          </section>)}
        </div> : <div className="guide-example-grid">{filtered.map(recipe => <RecipeCard key={recipe.id} recipe={recipe} openRecipe={openRecipe} />)}</div> : <div className="guide-empty"><Search size={30} aria-hidden="true" /><h3>No examples match your search.</h3><p>Try another asset type, topic or workflow.</p></div>}

        {filters.family !== "tables" && <div className="guide-tables"><div><h3>Looking for user tables?</h3><p>Tables are on the roadmap and are not available in this release. The preview is marked as planned.</p></div><Button variant="outline" asChild><a href={`${links.examples}?asset=tables#assets`}>View planned table preview <ArrowRight size={17} /></a></Button></div>}
      </section>

      <MissionTour />
      <WorkflowFilm />
      <LiveWorkflow />

      <section className="guide-start" aria-labelledby="examples-start-heading" data-theme="dark"><div className="page-width"><div><h2 id="examples-start-heading">Make the next asset yours.</h2><p>Connect a compatible assistant and create in a workspace you own.</p></div><div><Button size="lg" asChild><a href={links.getStarted}>Get started <ArrowRight size={18} /></a></Button><Button variant="outline" asChild><a href={`${links.getStarted}#connect`}>Connect your AI <ArrowUpRight size={16} /></a></Button></div></div></section>
    </main>
    <Footer page="examples" />
    <Dialog open={Boolean(selected)} onOpenChange={open => { if (!open) closeRecipe(); }}>
      {lastRecipe && <DialogContent className="guide-dialog" onCloseAutoFocus={restoreFocus} onOpenAutoFocus={event => {
        const title = document.querySelector<HTMLElement>(".guide-dialog [data-slot=dialog-title]");
        if (title) { event.preventDefault(); title.focus(); }
      }}><RecipeDetail key={lastRecipe.id} recipe={lastRecipe} navigateRecipe={navigateRecipe} /></DialogContent>}
    </Dialog>
  </div>;
}
