import { ArrowRight, ArrowUpRight, Box, Download, Github, LockKeyhole, Sparkles } from "lucide-react";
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
        <h2 id="artifact-heading">Diagrams, charts, documents and stories in Atlas</h2>
        <Button size="lg" variant="outline" asChild><a href={links.examples}>Explore examples <ArrowRight size={18} /></a></Button>
      </div>
      <div className="artifact-grid">
        {artifacts.map(item => <article className="artifact-tile" key={item.name}>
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
  { icon: Sparkles, title: "Swappable AI clients", detail: "Connect compatible MCP clients that support a static bearer header. Atlas makes no model calls itself. Authorized content may be sent to your chosen assistant.", label: "Connect a compatible AI client", href: `${links.getStarted}#connect` },
  { icon: LockKeyhole, title: "Self-hosted permissions", detail: "Share folders, keep drafts private, and review and publish revisions with their history. AI clients act within their API key owner's permissions and allowed tool groups.", label: "Permissions and policy", href: links.policy },
  { icon: Download, title: "Open and portable files", detail: "Download structured source such as YAML. Export supported published views as self-contained HTML, SVG or PNG. Apache 2.0 licensed.", label: "Read the Apache 2.0 license", href: `${links.github}/blob/main/LICENSE` },
];

function Ownership() {
  return <section id="ownership" className="ownership-band" aria-labelledby="ownership-heading">
    <div className="page-width band-inner">
      <div className="band-heading"><h2 id="ownership-heading">Self-hosted permissions, portable files, swappable AI clients</h2></div>
      <div className="ownership-grid">
        {principles.map(item => <article key={item.title}>
          <item.icon size={26} aria-hidden="true" />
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
    <div className="page-width">
      <h2 id="faq-heading">Frequently asked questions about Atlas by Elabs AI</h2>
      <div className="faq-grid">
        {faq.map(item => <article id={item.id} key={item.id}><h3>{item.question}</h3><Answer item={item} /></article>)}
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
