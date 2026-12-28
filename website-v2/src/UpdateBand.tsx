import { useEffect, useState } from "react";
import { ArrowUpRight, ChartNoAxesCombined, FileText, Presentation } from "lucide-react";
import { Button } from "@elabs-ai/components-ui";
import { ThermalChart, type MissionRevision } from "./MissionChart";
import { links } from "./content";
import { BASE } from "./base";

const revisions: { revision: MissionRevision; label: string; detail: string }[] = [
  { revision: 1, label: "v1", detail: "(24 runs)" },
  { revision: 2, label: "v2", detail: "(30 runs, hot test)" },
];

const evidence = {
  1: {
    score: "4/4",
    scoreLabel: "completed temperatures passed at 2 s",
    reportTitle: "One test remains.",
    report: "Keep the 2 s exposure provisional. The final +25 °C result is still pending.",
    storyTitle: "The leading exposure candidate.",
    story: "+25 °C pending",
    status: "Revision 1 in all three views. 24 runs recorded, the +25 °C test is pending.",
  },
  2: {
    score: "5/5",
    scoreLabel: "temperatures passed at 2 s",
    reportTitle: "The 2-second setting qualifies.",
    report: "Select a 2 s exposure. It meets the ≥114 usable-frame threshold at all five test temperatures.",
    storyTitle: "Ready across every test temperature.",
    story: "−15 °C to +25 °C",
    status: "Revision 2 in all three views. 30 runs recorded, 2 s passes at every temperature.",
  },
} as const;

/** The homepage's one product story: a new revision of a chart reaches the report and the story. */
export function UpdateBand() {
  const [revision, setRevision] = useState<MissionRevision>(1);
  const [ripple, setRipple] = useState(0);
  const content = evidence[revision];
  useEffect(() => { setRipple(value => value + 1); }, [revision]);
  return <section id="how-it-works" className="update-band" data-theme="dark" aria-labelledby="update-heading">
    <div className="page-width update-inner">
      <div className="update-intro">
        <div>
          <p className="section-index">01 / LIVE SYNC</p>
          <h2 id="update-heading">Edit a source once and update every live view</h2>
          <p>The First Light camera chart starts with 24 test runs. Publish the six hot-test runs, and the report and the story show all 30.</p>
        </div>
        <fieldset className="update-toggle">
          <legend>Chart revision</legend>
          {revisions.map(item => <label key={item.revision}>
            <input type="radio" name="first-light-revision" value={item.revision} checked={revision === item.revision} onChange={() => setRevision(item.revision)} />
            <span><strong>{item.label}</strong> {item.detail}</span>
          </label>)}
        </fieldset>
      </div>
      <div className="update-stage" data-revision={revision} data-ripple={ripple}>
        <article className="update-view update-source" aria-label="First Light source chart">
          <header><span><ChartNoAxesCombined size={16} aria-hidden="true" /> Source chart</span><span className="update-revision">v{revision}</span></header>
          <div className="update-chart"><ThermalChart revision={revision} variant="embedded" interactive={false} /></div>
        </article>
        <article className="update-view update-report" aria-label="First Light report">
          <header><span><FileText size={16} aria-hidden="true" /> Report</span><span className="update-revision">v{revision}</span></header>
          <div className="update-paper" data-theme="light">
            <p className="update-paper-mark">First Light / Results</p>
            <h3>{content.reportTitle}</h3>
            <div className="update-score"><strong>{content.score}</strong><span>{content.scoreLabel}</span></div>
            <p className="update-conclusion">{content.report}</p>
          </div>
        </article>
        <article className="update-view update-story" aria-label="First Light story slide">
          <header><span><Presentation size={16} aria-hidden="true" /> Story</span><span className="update-revision">v{revision}</span></header>
          <div className="update-slide">
            <img src={`${BASE}assets/mission/first-light.webp`} alt="" width={1440} height={810} />
            <div><span className="update-stat" aria-hidden="true">2s</span><h3>{content.storyTitle}</h3><p>{content.score} thermal tests passed · {content.story}</p></div>
          </div>
        </article>
      </div>
      <p className="update-status" role="status">{content.status}</p>
      <div className="update-footer">
        <p>Fictional data. Live views follow the latest source; saved views keep their pin until republish.</p>
        <Button variant="outline" asChild><a href={`${links.examples}#shared-asset`}>Take the full First Light tour <ArrowUpRight size={16} /></a></Button>
      </div>
    </div>
  </section>;
}
