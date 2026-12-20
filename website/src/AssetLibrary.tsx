import { useRef, useState } from "react";
import { ArrowUpRight, Maximize2, Share2, ZoomIn, ZoomOut } from "lucide-react";
import {
  Badge, Button, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
  Tabs, TabsContent, TabsList, TabsTrigger,
} from "@elabs-ai/components-ui";
import { assetKinds, example, exampleThumbnail, links, type AssetKind, type Example } from "./content";
import rawRecipes from "./examples-data.json";
import "./asset-library-rebuild.css";
import { ChartGallery } from "./ChartGallery";
import { DiagramGallery } from "./DiagramGallery";
import { DocumentGallery, StoryGallery, TableGallery } from "./ArtifactGallery";

type GalleryExample = Example & { src?: string; compactSrc?: string };

const libraryCopy: Record<string, { title: string; description: string }> = {
  illustrations: { title: "Show how things work.", description: "Explore exploded technical assemblies and parts with structured, editable source and a shared visual style." },
  whiteboards: { title: "Bring the evidence together.", description: "Arrange your existing charts, diagrams, documents and stories beside working notes and decisions." },
  images: { title: "Give your visuals a home.", description: "Keep the source imagery in Atlas with descriptive metadata and reuse it in stories, documents and whiteboards." },
};

function galleryExamples(kind: AssetKind): GalleryExample[] {
  const preferred = kind.id === "illustrations" ? "Repairable device" : kind.id === "whiteboards" ? "Mixed assets" : undefined;
  return preferred ? [...kind.examples.filter(item => item.title === preferred), ...kind.examples.filter(item => item.title !== preferred)] : kind.examples;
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

function relatedKind(use: string) {
  if (/^document/i.test(use)) return "documents";
  if (/^stor(y|ies)/i.test(use)) return "stories";
  if (/^whiteboard/i.test(use)) return "whiteboards";
  if (/^(linked diagrams|reusable diagrams|diagrams)/i.test(use)) return "diagrams";
  if (/^charts/i.test(use)) return "charts";
  if (/^images/i.test(use)) return "images";
  return undefined;
}

function AssetDetails({ kind, selected, onSelect, onNavigate }: {
  kind: AssetKind;
  selected: number;
  onSelect: (index: number) => void;
  onNavigate: (id: string) => void;
}) {
  const examples = galleryExamples(kind);
  const item = examples[selected];
  const copy = libraryCopy[kind.id] ?? kind;
  const matches = rawRecipes.filter(recipe => recipe.previews.some(preview => preview.file === item.image));
  const primaryMatches = matches.filter(recipe => recipe.previews.some(preview => preview.file === item.image && !preview.reference));
  const recipe = primaryMatches.length === 1 ? primaryMatches[0] : matches.length === 1 ? matches[0] : undefined;
  return <div className="atlas-asset-plate">
    <div className="atlas-asset-copy"><h3>{copy.title}</h3><p>{copy.description}</p></div>
    <div className="atlas-asset-media"><ImagePreview item={item} className="atlas-library-image"/><div className="atlas-plate-caption" aria-live="polite"><span>{item.kind} · {item.title}</span><p>{item.detail}</p></div></div>
    <div className="atlas-example-choices" aria-label={`${kind.name} examples`} role="group">{examples.map((choice, index) => <Button key={choice.title} size="sm" variant={index === selected ? "default" : "outline"} aria-pressed={index === selected} onClick={() => onSelect(index)}>{choice.title}</Button>)}</div>
    <div className="atlas-asset-connections"><div className="atlas-connections-title"><Share2 size={17}/><strong>Use it in other assets</strong></div><div className="atlas-reference-actions">{kind.uses.map(use => {
      const target = relatedKind(use);
      return target && target !== kind.id ? <Button key={use} size="sm" variant="outline" onClick={() => onNavigate(target)}>{use}<ArrowUpRight size={13}/></Button> : <span key={use}>{use}</span>;
    })}</div>{recipe && <Button asChild variant="link" className="atlas-library-recipe"><a href={`${links.examples}?example=${recipe.id}`}>View example and prompt <ArrowUpRight size={15}/></a></Button>}</div>
  </div>;
}

const expandedGalleries = { diagrams: DiagramGallery, charts: ChartGallery, documents: DocumentGallery, stories: StoryGallery, tables: TableGallery } as const;

export function AssetLibrary({ catalog = false }: { catalog?: boolean } = {}) {
  const [activeKind, setActiveKind] = useState(() => {
    const requested = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search).get("asset");
    return assetKinds.find(kind => kind.id === requested)?.id ?? assetKinds[0].id;
  });
  const [selectedByKind, setSelectedByKind] = useState<Record<string, number>>({});
  const tabStrip = useRef<HTMLDivElement>(null);
  const navigateToKind = (id: string) => {
    setActiveKind(id);
    requestAnimationFrame(() => tabStrip.current?.querySelector<HTMLElement>('[role="tab"][data-state="active"]')?.focus());
  };

  return <section id="assets" data-catalog={catalog} className="atlas-asset-exhibit page-width section-space" aria-labelledby="asset-heading">
    {catalog ? <h2 id="asset-heading" className="atlas-gallery-sr">Visual asset examples</h2> : <div className="atlas-asset-intro">
      <h2 id="asset-heading">What will you create with Atlas?</h2>
      <p>Explore native diagram and chart forms, designed documents, interactive stories and structured table previews. Each asset can have its own source and identity.</p>
    </div>}
    <Tabs value={activeKind} onValueChange={setActiveKind} className="atlas-asset-tabs">
      <TabsList ref={tabStrip} variant="underline" className="atlas-asset-index" aria-label="Asset types">
        {assetKinds.map(kind => <TabsTrigger key={kind.id} value={kind.id} className={`atlas-asset-index-tab${kind.preview ? " atlas-asset-index-preview" : ""}`}><kind.icon size={19} /><span>{kind.name}</span>{kind.preview && <Badge variant="outline">In development</Badge>}</TabsTrigger>)}
      </TabsList>
      {assetKinds.map(kind => {
        const Gallery = expandedGalleries[kind.id as keyof typeof expandedGalleries];
        return <TabsContent value={kind.id} key={kind.id} className="atlas-asset-panel">
          {Gallery ? <><Gallery /><div className="atlas-gallery-reuse"><div><Share2 size={18}/><strong>{kind.preview ? "Structured knowledge, shared" : "Use these assets in connected work"}</strong></div><div className="atlas-reference-actions">{kind.uses.map(use => {
            const target = relatedKind(use);
            return target && target !== kind.id && !kind.preview ? <Button key={use} variant="outline" size="sm" onClick={() => navigateToKind(target)}>{use}<ArrowUpRight size={14}/></Button> : <span key={use}>{use}</span>;
          })}</div>{kind.id === "documents" && <a className="atlas-gallery-evidence" href={example("readme-reuse-document.png")} target="_blank" rel="noreferrer">View the actual Atlas document reader <ArrowUpRight size={15}/></a>}{kind.id === "stories" && <a className="atlas-gallery-evidence" href={example("readme-presenter.png")} target="_blank" rel="noreferrer">View the actual Atlas presenter <ArrowUpRight size={15}/></a>}</div></> : <AssetDetails kind={kind} selected={selectedByKind[kind.id] ?? 0} onSelect={index => setSelectedByKind(current => ({ ...current, [kind.id]: index }))} onNavigate={navigateToKind} />}
        </TabsContent>;
      })}
    </Tabs>
  </section>;
}
