import { ArrowRight, ArrowUpRight, Box, Download, Github, Layers3, LockKeyhole, Maximize2, Sparkles } from "lucide-react";
import { Button, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@elabs-ai/components-ui";
import { CTASection } from "@elabs-ai/components-marketing";
import { Hero } from "./Hero";
import { AtlasArchitectureBlueprint, DraftingSheet } from "./DraftingSheet";
import { Header, Footer } from "./SiteChrome";
import { AssetLibrary } from "./AssetLibrary";
import { MissionTour } from "./MissionTour";
import { LiveWorkflow } from "./LiveWorkflow";
import { WorkflowFilm } from "./WorkflowFilm";
import { atlasRelease, example, links } from "./content";
import { BASE } from "./base";

const proof = (filename: string) => `${BASE}assets/example-proof/${filename}`;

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
      <WorkflowFilm />
      <LiveWorkflow />
      <AssetLibrary />
      <MissionTour />
      <Ownership />
      <GetStarted />
    </main>
    <Footer />
  </>;
}
