import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@elabs-ai/components-ui";
import { ImagePreview } from "./AssetLibrary";
import { links, type Example } from "./content";
import "./featured-examples.css";

const repairChart: Example = {
  title: "Repair time bridge",
  kind: "Chart",
  image: "repair-time-bridge-dark.jpg",
  alt: "Atlas waterfall chart comparing a 48-minute baseline repair with a 30-minute pilot repair and showing the contribution of each change",
  detail: "A fictional product team traces its 18-minute saving to specific process and hardware changes.",
};

const storyLayouts: Example = {
  title: "One story, nine scene formats",
  kind: "Story",
  image: "readme-story-layouts.png",
  alt: "Nine native Atlas story scenes: a cover, key metrics, a callout, a section introduction, a quote, a comparison, a timeline, an isometric illustration and a data platform diagram",
  detail: "The Northwind data platform story mixes native diagrams and illustrations with themed slides.",
};

const reportFigure: Example = {
  title: "Architecture figure inside a document",
  kind: "Document",
  image: "readme-reuse-document.png",
  alt: "The Northwind data platform technical document with a linked architecture diagram embedded and captioned as Figure 1",
  detail: "The document references the same standalone architecture diagram used in the Northwind presentation.",
};

function RecipeLink({ recipe, children }: { recipe: string; children: React.ReactNode }) {
  return <a className="featured-example-link focus-ring" href={`${links.examples}?example=${recipe}`}>{children}<ArrowUpRight size={17} aria-hidden="true" /></a>;
}

export function FeaturedExamples() {
  return <section id="projects" className="featured-examples section-space" aria-labelledby="featured-examples-heading">
    <div className="page-width">
      <div className="featured-examples-heading">
        <div><h2 id="featured-examples-heading">What will you create?</h2><p>Go from evidence to a designed report or an audience-ready story. These are actual Atlas examples, made with fictional data.</p></div>
        <Button variant="outline" size="lg" asChild><a href={links.examples}>Browse all examples <ArrowRight size={19} aria-hidden="true" /></a></Button>
      </div>
      <article className="featured-chart">
        <ImagePreview item={repairChart} className="featured-example-media featured-chart-media" />
        <div className="featured-chart-copy">
          <span className="featured-example-kind">Chart · Product improvement</span>
          <h3>Find the design change that matters.</h3>
          <div className="featured-chart-metric" aria-label="18 minutes less per repair">−18 <span>min</span></div>
          <p>Explain how a modular charging port and a redesigned repair process cut the time per device. The waterfall makes every contributing change visible.</p>
          <RecipeLink recipe="repair-chart">Build the repair-time chart</RecipeLink>
        </div>
      </article>
      <div className="featured-examples-pair">
        <article className="featured-example">
          <ImagePreview item={storyLayouts} className="featured-example-media featured-story-media" />
          <div className="featured-example-copy">
            <span className="featured-example-kind">Story · Executive briefing</span>
            <h3>A story with room to explore.</h3>
            <p>Combine designed scenes, metrics, diagrams and illustrations. Present live, or follow a detour into the evidence before returning to the main story.</p>
            <RecipeLink recipe="orbit-story">Try a story with a detour</RecipeLink>
          </div>
        </article>
        <article className="featured-example">
          <ImagePreview item={reportFigure} className="featured-example-media featured-report-media" />
          <div className="featured-example-copy">
            <span className="featured-example-kind">Document · Technical handoff</span>
            <h3>One report, connected to its sources.</h3>
            <p>Place reusable Atlas figures among your paragraphs, give them context and design a clear document for the screen or printed page.</p>
            <RecipeLink recipe="orbit-document">Build a report with linked figures</RecipeLink>
          </div>
        </article>
      </div>
    </div>
  </section>;
}
