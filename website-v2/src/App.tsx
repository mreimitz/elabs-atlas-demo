import { ArrowRight, ArrowUpRight, Box, Github } from "lucide-react";
import { Button } from "@elabs-ai/components-ui";
import { CTASection } from "@elabs-ai/components-marketing";
import { Hero } from "./Hero";
import { AtlasArchitectureBlueprint, DraftingSheet } from "./DraftingSheet";
import { Header, Footer } from "./SiteChrome";
import { UpdateBand } from "./UpdateBand";
import { ThemeBand } from "./ThemeBand";
import { faq, type FaqItem } from "./faq";
import { atlasRelease, exampleThumbnail, links } from "./content";
import "./home.css";

const artifacts = [
  { name: "Diagram", image: "orbit-architecture.jpg", height: 285, alt: "Atlas architecture diagram of an imaging pipeline from spacecraft to science catalogue, with the quality gate highlighted", text: "Architecture, process, sequence and data models from editable source.", caption: "First Light imaging pipeline, drawn in Atlas" },
  { name: "Chart", image: "orbit-thermal-grid.jpg", height: 397, alt: "Atlas heat grid of usable frames by exposure and temperature, where a two-second exposure passes every test", text: "Data, chart form and written finding in one reusable asset.", caption: "First Light thermal tests, drawn in Atlas" },
  { name: "Document", image: "first-light-document-preview.png", height: 578, alt: "Two-page First Light readiness report with the imaging payload illustration and the thermal chart as figures", text: "Designed pages with your diagrams and charts as live figures.", caption: "First Light readiness report, website preview" },
  { name: "Story", image: "first-light-story-preview.png", height: 405, alt: "First Light story slide reading: 2 s, ready across every test temperature, over a satellite above Earth", text: "Slides, live scenes and optional detours from the same assets.", caption: "First Light mission briefing, website preview" },
];

function Artifacts() {
  return <section id="artifacts" className="artifact-band" aria-labelledby="artifact-heading">
    <div className="page-width band-inner">
      <div className="band-heading">
        <div>
          <p className="section-index">02 / ASSET TYPES</p>
          <h2 id="artifact-heading">Diagrams, charts, documents and stories in Atlas</h2>
        </div>
        <Button size="lg" variant="outline" asChild><a href={links.examples}>Explore examples <ArrowRight size={18} /></a></Button>
      </div>
      <div className="artifact-grid">
        {artifacts.map(item => <article className="artifact-tile" data-kind={item.name} key={item.name}>
          <div className="artifact-copy"><h3>{item.name}</h3><p>{item.text}</p></div>
          <figure>
            <div className="artifact-frame" data-kind={item.name}><img src={exampleThumbnail(item.image)} width={720} height={item.height} alt={item.alt} /></div>
            <figcaption>{item.caption}</figcaption>
          </figure>
        </article>)}
      </div>
    </div>
  </section>;
}

const principles = [
  {
    title: "Swappable AI clients",
    detail: "Connect compatible MCP clients that support a static bearer header. Atlas makes no model calls itself. Authorized content may be sent to your chosen assistant.",
    label: "Connect a compatible AI client",
    href: `${links.getStarted}#connect`,
    vignette: "clients",
  },
  {
    title: "Self-hosted permissions",
    detail: "Share folders, keep drafts private, and review and publish revisions with their history. AI clients act within their API key owner's permissions and allowed tool groups.",
    label: "Permissions and policy",
    href: links.policy,
    vignette: "permissions",
  },
  {
    title: "Open and portable files",
    detail: "Download structured source such as YAML. Export supported published views as self-contained HTML, SVG or PNG. Apache 2.0 licensed.",
    label: "Read the Apache 2.0 license",
    href: `${links.github}/blob/main/LICENSE`,
    vignette: "files",
  },
] as const;

function OwnershipVignette({ kind }: { kind: typeof principles[number]["vignette"] }) {
  if (kind === "clients") return <div className="ownership-vignette ownership-vignette-clients" data-theme="dark" aria-hidden="true">
    <p className="ownership-mcp-line"><span>Authorization:</span> Bearer atlas_…</p>
    <p className="ownership-mcp-badge">Claude Code · verified</p>
  </div>;
  if (kind === "permissions") return <div className="ownership-vignette ownership-vignette-permissions" aria-hidden="true">
    <div className="ownership-gov-strip">
      <span>Private draft</span>
      <i />
      <span>Review</span>
      <i />
      <span data-live="true">Published</span>
      <em>rev 2</em>
    </div>
  </div>;
  return <div className="ownership-vignette ownership-vignette-files" aria-hidden="true">
    <span>YAML</span><span>HTML</span><span>SVG</span><span>PNG</span>
    <em>Apache 2.0</em>
  </div>;
}

function Ownership() {
  return <section id="ownership" className="ownership-band" aria-labelledby="ownership-heading">
    <div className="page-width band-inner">
      <div className="band-heading">
        <div>
          <p className="section-index">03 / OWNERSHIP</p>
          <h2 id="ownership-heading">Self-hosted permissions, portable files, swappable AI clients</h2>
        </div>
      </div>
      <div className="ownership-grid">
        {principles.map(item => <article className="ownership-card" key={item.title}>
          <OwnershipVignette kind={item.vignette} />
          <h3>{item.title}</h3>
          <p>{item.detail}</p>
          <a className="evidence-link" href={item.href}>{item.label} <ArrowUpRight size={14} /></a>
        </article>)}
      </div>
    </div>
  </section>;
}

function Answer({ item }: { item: FaqItem }) {
  if (!item.link) return <p>{item.answer}</p>;
  const [before, after] = item.answer.split(item.link.text);
  return <p>{before}<a href={item.link.href}>{item.link.text}</a>{after}</p>;
}

function Faq() {
  return <section id="faq" className="faq-band" aria-labelledby="faq-heading">
    <div className="page-width faq-layout">
      <div className="faq-intro">
        <p className="section-index">05 / FAQ</p>
        <h2 id="faq-heading">Questions, answered.</h2>
        <p>Frequently asked questions about Atlas by Elabs AI. Direct facts on the workspace, MCP clients, hosting and export.</p>
      </div>
      <div className="faq-accordion">
        {faq.map((item, index) => <details className="faq-item" id={item.id} key={item.id} open={index === 0}>
          <summary>
            <h3>{item.question}</h3>
            <span className="faq-icon" aria-hidden="true" />
          </summary>
          <Answer item={item} />
        </details>)}
      </div>
    </div>
  </section>;
}

function GetStarted() {
  return <section className="start-section" id="get-started">
    <div className="page-width">
      <div className="closing-drafting-layout">
        <DraftingSheet />
        <CTASection animate={false} className="closing-band" title="Install Atlas and create the first asset" description={`Make Atlas yours. Evaluate release candidate ${atlasRelease.version} on Docker Desktop, connect a compatible AI assistant and keep what you create.`} actions={<>
          <Button variant="outline" size="lg" asChild className="closing-install"><a href={`${links.getStarted}#local`}><Box size={20} /> Start the guided setup <ArrowRight size={20} /></a></Button>
          <Button variant="outline" size="lg" asChild className="closing-deploy"><a href={`${links.getStarted}#team`}>Self-host for your team <ArrowUpRight size={16} /></a></Button>
          <Button variant="link" size="lg" asChild><a href={links.github}><Github size={20} /> View on GitHub <ArrowUpRight size={16} /></a></Button>
          <a className="closing-release-link" href={links.release}>Release notes and current limitations <ArrowUpRight size={15} /></a>
        </>} />
        <AtlasArchitectureBlueprint />
      </div>
    </div>
  </section>;
}

export function App() {
  return <>
    <a href="#main" className="skip-link">Skip to content</a>
    <div id="top" />
    <Header />
    <main id="main">
      <Hero />
      <UpdateBand />
      <Artifacts />
      <Ownership />
      <ThemeBand />
      <Faq />
      <GetStarted />
    </main>
    <Footer />
  </>;
}
