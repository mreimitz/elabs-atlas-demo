import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpRight, Maximize2, Share2, ZoomIn, ZoomOut } from "lucide-react";
import {
  Badge, Button, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Tabs, TabsContent, TabsList, TabsTrigger,
} from "@elabs-ai/components-ui";
import { assetKinds, example, exampleThumbnail, links, type AssetKind, type Example } from "./content";
import rawRecipes from "./examples-data.json";
import { exposures, passMark, temperatures, thermalRuns } from "./MissionChart";
import "./asset-library-rebuild.css";

type GalleryExample = Example & { src?: string; compactSrc?: string };

const northwindDiagram: GalleryExample = {
  title: "Northwind diagram", kind: "Diagram", image: "diagram.png", src: "/assets/plates/diagram.png", compactSrc: "/assets/example-proof/northwind-detail.png",
  alt: "The five-stage Northwind data platform architecture diagram",
  detail: "A standalone diagram maintained as one asset in the Atlas library.",
};
const northwindStory: GalleryExample = {
  title: "Northwind story scene", kind: "Story", image: "readme-audience.png",
  alt: "The Northwind data platform architecture displayed as an audience scene",
  detail: "The presentation displays the Northwind diagram by reference.",
};

const storyLayouts: GalleryExample = {
  title: "Story layouts", kind: "Story", image: "readme-story-layouts.png", src: example("readme-story-layouts.png"),
  alt: "Nine Atlas story scenes with editorial covers, metrics, comparison, timeline, illustration and architecture layouts.",
  detail: "Create different scenes within one coherent visual design, alongside live diagrams and illustrations.",
};
const repairPilot: GalleryExample = {
  title: "Repair pilot", kind: "Chart", image: "repair-pilot-dark.jpg",
  alt: "Two part-to-whole charts showing eighty devices and the sixty devices ready for reuse.",
  detail: "Compare the whole intake with the outcomes inside the ready-to-reuse group.",
};

const selectionOrder: Partial<Record<string, string[]>> = {
  diagrams: ["Architecture", "Visual view", "Sequence", "Data model"],
  charts: ["Repair time", "Thermal test", "Team performance"],
  illustrations: ["Repairable device", "Imaging payload"],
  documents: ["Northwind platform", "Solution design"],
  whiteboards: ["Mixed assets"],
  stories: ["Presenter view"],
};

const libraryCopy: Record<string, { title: string; description: string }> = {
  diagrams: { title: "Make systems understandable.", description: "Map architectures, processes, messages and relationships. Switch lenses and reuse diagrams as figures, scenes or linked details." },
  charts: { title: "Make your evidence visual.", description: "Build heat grids, trends, waterfalls and annotated data stories from CSV or spreadsheet data. Use the charts again in a report or briefing." },
  tables: { title: "Keep structured data in the library.", description: "The table concept preview uses the completed First Light camera runs. Sort the records and filter by pass or fail to find the evidence you need." },
  illustrations: { title: "Show how things work.", description: "Explore exploded technical assemblies and parts with structured, editable source and a shared visual style." },
  documents: { title: "Publish designed reports.", description: "Combine structured writing with references to diagrams, charts and illustrations. Read online or lay out designed pages." },
  whiteboards: { title: "Bring the evidence together.", description: "Arrange your existing charts, diagrams, documents and stories beside working notes and decisions." },
  stories: { title: "Present with a purpose.", description: "Compose styled slides, live visual scenes and optional detours. Present with speaker notes and a separate audience view." },
  images: { title: "Give your visuals a home.", description: "Keep the source imagery in Atlas with descriptive metadata and reuse it in stories, documents and whiteboards." },
};

function galleryExamples(kind: AssetKind): GalleryExample[] {
  const order = selectionOrder[kind.id];
  const items = order ? order.flatMap(title => kind.examples.filter(item => item.title === title)) : [...kind.examples];
  if (kind.id === "diagrams") return [...items, northwindDiagram];
  if (kind.id === "charts") return [...items, repairPilot];
  if (kind.id === "stories") return [storyLayouts, ...items, northwindStory];
  return items;
}

export function ImagePreview({ item, className = "" }: { item: GalleryExample; className?: string }) {
  const [zoomed, setZoomed] = useState(false);
  const imageSource = item.src ?? example(item.image);
  return <Dialog onOpenChange={open => { if (!open) setZoomed(false); }}>
    <div className={`atlas-image-preview ${className}`}>
      <picture>
        {item.compactSrc && <source media="(max-width: 620px)" srcSet={item.compactSrc} />}
        {!item.src && <source media="(max-width: 620px)" srcSet={`${exampleThumbnail(item.image, 360)} 360w, ${exampleThumbnail(item.image, 720)} 720w`} sizes="calc(100vw - 36px)" />}
        <img src={imageSource} alt={item.alt} loading="lazy" />
      </picture>
      {item.compactSrc && <span className="atlas-compact-image-label">Diagram detail · expand for full view</span>}
      <DialogTrigger asChild>
        <Button variant="secondary" size="icon" className="atlas-image-expand" aria-label={`Expand ${item.title}`}><Maximize2 size={18} /></Button>
      </DialogTrigger>
    </div>
    <DialogContent className="atlas-image-dialog">
      <DialogHeader className="atlas-image-dialog-header">
        <DialogTitle>{item.title}</DialogTitle>
        <DialogDescription>{item.detail} Fictional Atlas example.</DialogDescription>
      </DialogHeader>
      <div className="atlas-image-zoom-controls" role="group" aria-label="Image zoom">
        <Button variant={!zoomed ? "default" : "outline"} size="sm" aria-pressed={!zoomed} onClick={() => setZoomed(false)}><ZoomOut size={16} /> Fit image</Button>
        <Button variant={zoomed ? "default" : "outline"} size="sm" aria-pressed={zoomed} onClick={() => setZoomed(true)}><ZoomIn size={16} /> Inspect full size</Button>
      </div>
      <div className="atlas-image-viewport" data-zoomed={zoomed} tabIndex={zoomed ? 0 : undefined} role={zoomed ? "group" : undefined} aria-label={zoomed ? "Full size image, scroll to inspect" : undefined}>
        <img src={imageSource} alt={item.alt} />
      </div>
    </DialogContent>
  </Dialog>;
}

const qualificationRows = temperatures.flatMap((temperature, row) => exposures.map((exposure, column) => {
  const usable = thermalRuns[row][column];
  return { temperature, exposure, usable, passed: usable >= passMark };
}));

type SortField = "temperature" | "exposure" | "usable";
type SortState = { field: SortField; ascending: boolean };
type ResultFilter = "all" | "passed" | "failed";

// Keep the header and sorting control mounted so keyboard focus survives a sort.
function SortHeader({ field, label, sort, onSort }: { field: SortField; label: string; sort: SortState; onSort: (field: SortField) => void }) {
  return <TableHead aria-sort={sort.field === field ? sort.ascending ? "ascending" : "descending" : "none"}>
    <button className="atlas-table-sort focus-ring" type="button" onClick={() => onSort(field)}>{label}{sort.field === field && (sort.ascending ? <ArrowUp size={14} /> : <ArrowDown size={14} />)}</button>
  </TableHead>;
}

function TablePreview() {
  const [sort, setSort] = useState<SortState>({ field: "temperature", ascending: true });
  const [filter, setFilter] = useState<ResultFilter>("all");
  const passedCount = qualificationRows.filter(row => row.passed).length;
  const rows = qualificationRows.filter(row => filter === "all" || row.passed === (filter === "passed")).sort((a, b) => (a[sort.field] - b[sort.field]) * (sort.ascending ? 1 : -1));
  const changeSort = (field: SortField) => setSort(current => ({ field, ascending: current.field === field ? !current.ascending : true }));
  const filters = [
    { id: "all" as const, label: "All runs", count: qualificationRows.length },
    { id: "passed" as const, label: "Passed", count: passedCount },
    { id: "failed" as const, label: "Failed", count: qualificationRows.length - passedCount },
  ];

  return <div className="atlas-table-preview" data-theme="light">
    <div className="atlas-table-top">
      <div><h4>First Light · Qualification runs</h4><span>Revision 2 · Fictional data · Pass ≥{passMark}/120 usable frames</span></div>
      <Badge variant="outline">In development</Badge>
    </div>
    <div className="atlas-table-filter" role="group" aria-label="Filter qualification results">
      {filters.map(option => <Button key={option.id} size="sm" variant={filter === option.id ? "default" : "outline"} aria-pressed={filter === option.id} onClick={() => setFilter(option.id)}>{option.label} <span className="atlas-table-filter-count">{option.count}</span></Button>)}
    </div>
    <div className="atlas-table-viewport">
      <Table aria-label="First Light qualification runs">
        <TableHeader><TableRow><SortHeader field="temperature" label="Temperature" sort={sort} onSort={changeSort} /><SortHeader field="exposure" label="Exposure" sort={sort} onSort={changeSort} /><SortHeader field="usable" label="Usable frames" sort={sort} onSort={changeSort} /><TableHead>Result</TableHead></TableRow></TableHeader>
        <TableBody>{rows.map(row => <TableRow key={`${row.temperature}-${row.exposure}`}><TableCell className="font-medium">{row.temperature > 0 ? "+" : ""}{row.temperature} °C</TableCell><TableCell>{row.exposure} s</TableCell><TableCell>{row.usable} / 120</TableCell><TableCell><Badge variant={row.passed ? "success" : "warning"}>{row.passed ? "Passed" : "Failed"}</Badge></TableCell></TableRow>)}</TableBody>
      </Table>
    </div>
    <div className="atlas-table-footer" aria-live="polite">{rows.length} of {qualificationRows.length} runs · Interactive concept preview</div>
  </div>;
}

function relatedKind(use: string) {
  if (/^document/i.test(use)) return "documents";
  if (/^stor(y|ies)/i.test(use)) return "stories";
  if (/^whiteboard/i.test(use)) return "whiteboards";
  if (/^(linked diagrams|reusable diagrams|diagrams)/i.test(use)) return "diagrams";
  if (/^charts/i.test(use)) return "charts";
  if (/^images/i.test(use)) return "images";
  return undefined;
}

function isNorthwindReference(item: GalleryExample | undefined) {
  return item?.title === "Northwind platform" || item?.title === northwindStory.title || item?.title === "Presenter view";
}

function AssetDetails({ kind, selected, onSelect, onNavigate }: {
  kind: AssetKind;
  selected: number;
  onSelect: (index: number) => void;
  onNavigate: (id: string, title?: string) => void;
}) {
  const examples = galleryExamples(kind);
  const item = examples[selected];
  const copy = libraryCopy[kind.id] ?? kind;
  const northwindSource = item?.title === northwindDiagram.title;
  const northwindReference = isNorthwindReference(item);
  const matches = item ? rawRecipes.filter(recipe => recipe.previews.some(preview => preview.file === item.image)) : [];
  const primaryMatches = matches.filter(recipe => recipe.previews.some(preview => preview.file === item?.image && !preview.reference));
  const recipe = primaryMatches.length === 1 ? primaryMatches[0] : matches.length === 1 ? matches[0] : undefined;

  return <div className="atlas-asset-plate">
    <div className="atlas-asset-copy">
      <h3>{copy.title}</h3>
      <p>{copy.description}</p>
    </div>
    <div className="atlas-asset-media">
      {kind.preview ? <TablePreview /> : <>
        <ImagePreview item={item} className="atlas-library-image" />
        <div className="atlas-plate-caption" aria-live="polite"><span>{item.kind} · {item.title}</span><p>{item.detail}</p></div>
      </>}
    </div>
    {!kind.preview && <div className="atlas-example-choices" aria-label={`${kind.name} examples`} role="group">
      {examples.map((choice, index) => <Button key={choice.title} size="sm" variant={index === selected ? "default" : "outline"} aria-pressed={index === selected} onClick={() => onSelect(index)}>{choice.title}</Button>)}
    </div>}
    <div className="atlas-asset-connections">
      <div className="atlas-connections-title"><Share2 size={17} /><strong>{kind.preview ? "Planned capabilities" : northwindSource ? "Referenced in these assets" : northwindReference ? "Source: Northwind platform diagram" : "Use it in other assets"}</strong></div>
      {northwindReference && <Button className="atlas-source-return" size="sm" variant="outline" onClick={() => onNavigate("diagrams", northwindDiagram.title)}>View the source diagram <ArrowUpRight size={14} /></Button>}
      <div className="atlas-reference-actions">{kind.uses.map(use => {
        const target = relatedKind(use);
        const exactTitle = northwindSource && target === "documents" ? "Northwind platform" : northwindSource && target === "stories" ? northwindStory.title : undefined;
        return target && target !== kind.id && !kind.preview
          ? <Button key={use} size="sm" variant="outline" onClick={() => onNavigate(target, exactTitle)}>{use}<ArrowUpRight size={13} /></Button>
          : <span key={use}>{use}</span>;
      })}</div>
      {recipe && <Button asChild variant="link" className="atlas-library-recipe"><a href={`${links.examples}?example=${recipe.id}`}>View example and prompt <ArrowUpRight size={15} /></a></Button>}
      {kind.preview && <a className="atlas-library-recipe focus-ring" href={links.release}>Read released capability notes <ArrowUpRight size={15} /></a>}
    </div>
  </div>;
}

export function AssetLibrary() {
  const [activeKind, setActiveKind] = useState(() => {
    const requested = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search).get("asset");
    return assetKinds.find(kind => kind.id === requested)?.id ?? assetKinds[0].id;
  });
  const [selectedByKind, setSelectedByKind] = useState<Record<string, number>>({});
  const tabStrip = useRef<HTMLDivElement>(null);
  const navigateToKind = (id: string, title?: string) => {
    const target = assetKinds.find(kind => kind.id === id);
    if (target && title) {
      const index = galleryExamples(target).findIndex(item => item.title === title);
      if (index >= 0) setSelectedByKind(current => ({ ...current, [id]: index }));
    }
    setActiveKind(id);
    requestAnimationFrame(() => tabStrip.current?.querySelector<HTMLElement>('[role="tab"][data-state="active"]')?.focus());
  };

  return <section id="assets" className="atlas-asset-exhibit page-width section-space" aria-labelledby="asset-heading">
    <div className="atlas-asset-intro">
      <h2 id="asset-heading">More ways to build your knowledge.</h2>
      <p>Explore the visual and structured assets you can create in Atlas, each with its own editable source and identity.</p>
    </div>
    <Tabs value={activeKind} onValueChange={setActiveKind} className="atlas-asset-tabs">
      <TabsList ref={tabStrip} variant="underline" className="atlas-asset-index" aria-label="Asset types">
        {assetKinds.map(kind => <TabsTrigger key={kind.id} value={kind.id} className={`atlas-asset-index-tab${kind.preview ? " atlas-asset-index-preview" : ""}`}><kind.icon size={19} /><span>{kind.name}</span>{kind.preview && <Badge variant="outline">In development</Badge>}</TabsTrigger>)}
      </TabsList>
      {assetKinds.map(kind => <TabsContent value={kind.id} key={kind.id} className="atlas-asset-panel"><AssetDetails kind={kind} selected={selectedByKind[kind.id] ?? 0} onSelect={index => setSelectedByKind(current => ({ ...current, [kind.id]: index }))} onNavigate={navigateToKind} /></TabsContent>)}
    </Tabs>
  </section>;
}
