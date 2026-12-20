import { ArrowRight, ArrowUpRight, Box, Code2, Download, MessageSquare, GitBranch, Github, Layers3, LockKeyhole, Maximize2, Sparkles } from "lucide-react";
import { Button, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@elabs-ai/components-ui";
import { CTASection } from "@elabs-ai/components-marketing";
import { Hero } from "./Hero";
import { AtlasArchitectureBlueprint, DraftingSheet } from "./DraftingSheet";
import { Header, Footer } from "./SiteChrome";
import { AssetLibrary } from "./AssetLibrary";
import { FeaturedExamples } from "./FeaturedExamples";
import { MissionTour } from "./MissionTour";
import { atlasRelease, example, links } from "./content";

const proof = (filename: string) => `/assets/example-proof/${filename}`;

const yamlExcerpt = `zones:
  - id: cloud
    owner: saas
    title: AWS account
    children:
      - id: etl
        ref: catalog/aws/glue
        subtitle: Nightly jobs
      - id: lake
        type: datastore
        title: Data lake
flows:
  - etl -> lake: { label: Writes }`;

function HowItWorks() {
  return <section id="how-it-works" className="how-section page-width section-space" aria-labelledby="how-heading">
    <div className="section-heading narrative-heading"><h2 id="how-heading">Describe the idea.<br />Atlas lays it out.</h2><p>Ask your AI assistant, write structured source or edit visually. Atlas renders the result in your organization's design.</p></div>
    <div className="authoring-proof">
      <div className="authoring-prompt">
        <div className="authoring-prompt-identity"><MessageSquare size={23} /><div><strong>Ask in your own words</strong><small>Illustrative prompt</small></div></div>
        <p>“Create an architecture diagram of an AWS account where AWS Glue runs nightly jobs and writes to a data lake.”</p>
      </div>
      <div className="authoring-source" data-theme="dark">
        <div className="authoring-label"><Code2 size={18} /><strong>Structured source</strong><span>YAML excerpt</span></div>
        <pre tabIndex={0} aria-label="YAML source excerpt for the AWS diagram"><code>{yamlExcerpt}</code></pre>
      </div>
      <div className="authoring-output">
        <div className="authoring-label"><GitBranch size={18} /><strong>Atlas renders the diagram</strong></div>
        <div className="authoring-image"><img src={proof("rendered-diagram.png")} alt="Actual Atlas-rendered AWS account diagram showing AWS Glue writing to a data lake" width={577} height={333} loading="lazy" /></div>
        <a className="evidence-link" href={`${links.github}/blob/${atlasRelease.commit}/README.md#how-it-works`}>See the complete source example <ArrowUpRight size={15} /></a>
      </div>
    </div>
    <div className="authoring-benefits">
      <div><Sparkles size={22} /><h3>Focus on content.</h3><p>Atlas handles layouts, icons and styling. Your AI can focus on content.</p></div>
      <div><Code2 size={22} /><h3>Edit your way.</h3><p>Use YAML, Markdown or visual editing. The source stays accessible.</p></div>
      <div><GitBranch size={22} /><h3>Build on existing work.</h3><p>Reuse supported assets by reference and publish reviewed revisions.</p></div>
    </div>
    <div className="authoring-next"><Button asChild><a href={`${links.getStarted}#first-asset`}>Create your first Atlas asset <ArrowRight size={17} /></a></Button><a className="evidence-link" href={links.examples}>See real prompts and outputs <ArrowUpRight size={15} /></a></div>
  </section>;
}

function DesignProof() {
  return <div className="organization-design">
    <div className="organization-design-copy">
      <Layers3 size={27} />
      <h3>One design.<br />Every kind of work.</h3>
      <p>Set colors, typography and visual identity once. Documents, slides, diagrams and illustrations follow your organization's design.</p>
      <figure className="theme-setting">
        <img src={proof("theme-accent.png")} width={578} height={63} loading="lazy" alt="Atlas theme editor with a muted-green accent override and a 6.8 to 1 graphics contrast check" />
        <figcaption>Actual theme editor · Accent setting</figcaption>
      </figure>
    </div>
    <Dialog>
      <figure className="organization-design-preview">
        <img src={proof("theme-preview.png")} alt="Four previews of the same theme in Atlas: slide, document page, diagram and illustration, all with the muted-green accent" width={818} height={522} loading="lazy" />
        <DialogTrigger asChild><Button variant="secondary" size="icon" className="theme-expand" aria-label="Expand Atlas theme editor"><Maximize2 size={18} /></Button></DialogTrigger>
        <figcaption>The same theme, applied to four distinct assets.</figcaption>
      </figure>
      <DialogContent className="preview-dialog">
        <DialogHeader className="preview-dialog-header"><DialogTitle>One theme across different assets</DialogTitle><DialogDescription>Actual Atlas theme editor with a muted-green accent. The four previews update from the same design roles.</DialogDescription></DialogHeader>
        <img className="dialog-preview-image" src={example("repair-theme.jpg")} alt="Atlas theme editor showing the selected color roles and all four content previews" />
      </DialogContent>
    </Dialog>
  </div>;
}

function Ownership() {
  const principles = [
    { icon: LockKeyhole, title: "Access, review and publication.", detail: "Share folders, keep drafts private, and review and publish revisions with their history. AI clients act within their API key owner's permissions and allowed tool groups.", label: "Permissions and policy", href: links.policy },
    { icon: Sparkles, title: "Use the AI clients you choose.", detail: "Connect compatible MCP clients that support a static bearer header. Atlas makes no model calls itself. Authorized content may be sent to your chosen assistant.", label: "Connect a compatible AI client", href: `${links.getStarted}#connect` },
    { icon: Download, title: "Portable work, open source.", detail: "Download structured source. Export supported published views as self-contained HTML, SVG or PNG. Apache 2.0 licensed.", label: "Read the Apache 2.0 license", href: `${links.github}/blob/main/LICENSE` },
  ];
  return <section className="ownership-section" aria-labelledby="ownership-heading">
    <div className="page-width section-space ownership-content">
      <div className="ownership-narrative">
        <div className="ownership-story">
          <h2 id="ownership-heading">Your workspace.<br /><span>Your rules.</span></h2>
          <p>Host Atlas yourself and decide who can use your shared assets. Keep your work available for the next person, project or assistant.</p>
        </div>
        <div className="ownership-claims">
          {principles.map(item => <article className="ownership-claim" key={item.title}>
            <item.icon size={25} />
            <div><h3>{item.title}</h3><p>{item.detail}</p><a className="evidence-link" href={item.href}>{item.label} <ArrowUpRight size={14} /></a></div>
          </article>)}
        </div>
      </div>
      <DesignProof />
    </div>
  </section>;
}

function GetStarted() {
  return <section className="start-section" id="get-started">
    <div className="page-width">
      <div className="closing-drafting-layout">
        <DraftingSheet />
        <CTASection animate={false} className="closing-band" title="Make Atlas yours." description={`Evaluate release candidate ${atlasRelease.version} on Docker Desktop, connect a compatible AI assistant and create your first editable asset.`} actions={<>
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
      <MissionTour />
      <FeaturedExamples />
      <AssetLibrary />
      <HowItWorks />
      <Ownership />
      <GetStarted />
    </main>
    <Footer />
  </>;
}
