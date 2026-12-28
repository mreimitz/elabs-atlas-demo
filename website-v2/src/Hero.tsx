import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@elabs-ai/components-ui";
import { links } from "./content";
import { HeroStudio } from "./HeroStudio";
import "./hero-opening.css";

export function Hero() {
  return <section className="ownership-hero" aria-labelledby="hero-title">
    <div className="page-width hero-opening-grid">
      <div className="hero-opening-message">
        <p className="hero-eyebrow">Atlas by Elabs AI · Open-source MCP workspace</p>
        <h1 id="hero-title"><span>Stop losing</span>{" "}<span>good work inside</span>{" "}<span>chat threads.</span></h1>
        <p className="hero-opening-lead">
          <span>Atlas by Elabs AI is an open-source, self-hosted MCP workspace.</span>
          <span>People and AI assistants keep diagrams, charts, documents and stories.</span>
        </p>
        <div className="hero-opening-actions">
          <Button asChild size="lg" className="hero-opening-primary"><a href="#how-it-works">See how it works <ArrowRight size={20} /></a></Button>
          <Button variant="outline" size="lg" asChild className="hero-opening-secondary"><a href={`${links.getStarted}#local`}>Try Atlas locally <ArrowUpRight size={18} /></a></Button>
        </div>
        <p className="hero-clients">Works with <span>Claude Code</span> · <span>Any MCP client with static bearer auth</span></p>
        <p className="hero-opening-note">Self-hosted · Explore without an account</p>
      </div>
      <HeroStudio />
    </div>
  </section>;
}
