import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@elabs-ai/components-ui";
import { links } from "./content";
import { LivingAssetDiagram } from "./LivingAssetDiagram";
import "./hero-opening.css";

export function Hero() {
  return <section className="ownership-hero" aria-labelledby="hero-title">
    <div className="page-width hero-opening-grid">
      <div className="hero-opening-message">
        <h1 id="hero-title"><span>Stop losing</span>{" "}<span>good work inside</span>{" "}<span>chat threads.</span></h1>
        <p className="hero-opening-lead">Atlas by Elabs AI is an open-source, self-hosted MCP workspace. People and compatible AI assistants create, share and reuse diagrams, charts, documents and stories. The assets stay in Atlas when you change assistants.</p>
        <div className="hero-opening-actions">
          <Button asChild size="lg" className="hero-opening-primary"><a href="#how-it-works">See how it works <ArrowRight size={20} /></a></Button>
          <Button variant="outline" size="lg" asChild className="hero-opening-secondary"><a href={`${links.getStarted}#local`}>Try Atlas locally <ArrowUpRight size={18} /></a></Button>
        </div>
        <p className="hero-clients">Works with <span>Claude</span> · <span>ChatGPT</span> · <span>Cursor</span> · <span>Any MCP client</span></p>
        <p className="hero-opening-note">Self-hosted · Explore without an account</p>
      </div>
      <LivingAssetDiagram />
    </div>
  </section>;
}
