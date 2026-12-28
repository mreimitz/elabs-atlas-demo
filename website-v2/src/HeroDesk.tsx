import { useEffect, useRef, useState } from "react";
import { atlasRelease, links } from "./content";
import { mcpCall, passMark, sheetMeta, temperatures, thermalFrames, yamlSource, type SheetId } from "./drawing-office-data";
import { Sheet, TitleBlock } from "./Sheet";

type Phase = "rest6" | "rows" | "stroke" | "views" | "tick" | "settle" | "human" | "rest7";

const phases: Phase[] = ["rows", "stroke", "views", "tick", "settle", "human", "rest7"];

function framesFor(runs: number) {
  return runs >= 30 ? 5 : 4;
}

function SourceTable({ runs, fresh }: { runs: number; fresh: boolean }) {
  const extra = Math.max(0, runs - 24);
  return <div className="do-source">
    <table>
      <caption className="do-sr">thermal-runs sample rows</caption>
      <thead><tr><th>run</th><th>°C</th><th>2 s</th></tr></thead>
      <tbody>
        {thermalFrames.slice(0, 3).map((row, index) => <tr key={temperatures[index]}>
          <td>{String(index * 6 + 3).padStart(2, "0")}</td>
          <td>{temperatures[index]}</td>
          <td>{row[2]}</td>
        </tr>)}
        {extra > 0 && Array.from({ length: Math.min(extra, 3) }, (_, index) => <tr key={`new-${index}`} data-fresh={fresh || undefined}>
          <td>{String(25 + index).padStart(2, "0")}</td>
          <td>+25°C</td>
          <td>{thermalFrames[4][2]}</td>
        </tr>)}
        {runs > 30 && Array.from({ length: runs - 30 }, (_, index) => <tr key={`you-${index}`} data-fresh={fresh || undefined}>
          <td>{String(31 + index).padStart(2, "0")}</td>
          <td>+25°C</td>
          <td>{116 + index}</td>
        </tr>)}
      </tbody>
    </table>
    <p className="do-run-count">{runs} runs</p>
  </div>;
}

function ChartFace({ runs, fresh }: { runs: number; fresh: boolean }) {
  const tested = framesFor(runs);
  return <div className="do-chart">
    <p className="do-chart-kicker">usable frames, pass ≥{passMark}</p>
    <div className="do-heat" role="img" aria-label={`Thermal qualification chart, ${runs} runs`}>
      {thermalFrames.map((row, y) => <div key={temperatures[y]} className="do-heat-row">
        <span>{temperatures[y]}</span>
        {row.map((value, x) => y >= tested
          ? <i key={x} data-pending="true" />
          : <i key={x} data-pass={value >= passMark || undefined} data-fresh={fresh && y === 4 || undefined}>{value}</i>)}
      </div>)}
    </div>
    <p className="do-chart-foot">{runs} runs, 2 s {tested === 5 ? "5/5" : "4/4"}</p>
  </div>;
}

function ReportFace({ runs }: { runs: number }) {
  return <div className="do-report">
    <p>First Light readiness</p>
    <h3>{runs >= 30 ? "2-second exposure qualifies" : "One test remains"}</h3>
    <p className="do-report-count">{runs}</p>
    <p>runs recorded. The embedded chart stays live-linked to thermal-runs.</p>
    <div className="do-report-figure" aria-hidden="true">
      {thermalFrames.slice(0, framesFor(runs)).map((row, y) => <span key={y}>{row[2]}</span>)}
    </div>
  </div>;
}

function StoryFace({ runs }: { runs: number }) {
  return <div className="do-story">
    <p className="do-story-numeral">{runs}</p>
    <p>{runs >= 30 ? "5/5 temperatures passed at 2 s" : "4/4 completed temperatures passed at 2 s"}</p>
  </div>;
}

function DiagramFace() {
  return <div className="do-flow" role="img" aria-label="Imaging pipeline from Imaging to Calibrate to Quality gate to Publish">
    <span>Imaging</span><i />
    <span>Calibrate</span><i />
    <span>Quality gate</span><i />
    <span>Publish</span>
  </div>;
}

export function HeroDesk() {
  const desk = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<Phase>("rest6");
  const [runs, setRuns] = useState(24);
  const [presses, setPresses] = useState(0);
  const [flipped, setFlipped] = useState<SheetId | null>(null);
  const [tape, setTape] = useState(["sample workspace at rest", "thermal-runs  rev 6", "24 runs recorded", "awaiting the next revision"]);
  const [ready, setReady] = useState(false);
  const started = useRef(false);
  const redline = phase === "rows" || phase === "stroke" || phase === "views" || phase === "tick";
  const live = phase !== "rest6";
  const settledRuns = phase === "rest6" || phase === "rows" ? 24 : runs;
  const chartRev = phase === "rest6" || phase === "rows" || phase === "stroke" || phase === "views" ? 6 : 7;
  const diagramRev = phase === "human" || phase === "rest7" || presses > 0 ? 7 : 6;
  const sourceRev = chartRev + presses;
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const node = desk.current;
    if (!node) return;
    const play = () => {
      if (started.current) return;
      started.current = true;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const wait = reduce ? [80, 80, 80, 80, 120, 80, 80] : [700, 1800, 1200, 900, 1200, 900, 400];
      setTape([`tools/call ${mcpCall.tool}`, `verb ${mcpCall.verb}`, `operations ${mcpCall.operation} ×6`, "Claude Code"]);
      let elapsed = 0;
      phases.forEach((next, index) => {
        elapsed += wait[index];
        window.setTimeout(() => {
          setPhase(next);
          if (next === "rest7") setReady(true);
          if (next === "views" || next === "tick" || next === "settle" || next === "human" || next === "rest7") setRuns(30);
        }, elapsed);
      });
    };
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) play();
    }, { threshold: 0.35 });
    observer.observe(node);
    const fallback = window.setTimeout(play, 400);
    return () => { observer.disconnect(); window.clearTimeout(fallback); };
  }, []);

  function addRun() {
    if (!ready || presses >= 3) return;
    const next = 30 + presses + 1;
    setPresses(value => value + 1);
    setRuns(next);
    setPhase("rows");
    setTape([`tools/call ${mcpCall.tool}`, `verb ${mcpCall.verb}`, `operations ${mcpCall.operation} ×1`, "you"]);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => setPhase("settle"), reduce ? 160 : 900);
    window.setTimeout(() => setPhase("rest7"), reduce ? 280 : 2100);
  }

  const authors = {
    source: presses > 0 ? "you" : live && chartRev === 7 ? "Claude Code" : "Claude Code",
    diagram: diagramRev === 7 ? "Local owner" : "Local owner",
  };

  return <section className="do-hero" aria-labelledby="hero-title">
    <div className="do-hero-top">
      <h1 id="hero-title">Made in chat.<br />Lives in Atlas.</h1>
      <div className="do-hero-side">
        <p className="do-lead">Atlas is an open-source, self-hosted workspace where you and your AI assistant build diagrams, charts, documents and stories as real files. Change a source once and every live view follows.</p>
        <div className="do-hero-actions">
          <a className="do-solid" href={links.getStarted}>Run Atlas locally</a>
          <a className="do-text-link" href={links.examples}>Open the sample workspace</a>
        </div>
        <p className="do-machine">Release candidate {atlasRelease.version}</p>
      </div>
    </div>

    <figure className="do-desk" ref={desk} data-phase={phase} data-stroke={phase === "stroke" || (!reduced && (phase === "views" || phase === "tick")) || undefined}>
      <div className="do-desk-pin">
        {presses < 3
          ? <button type="button" className="do-key" onClick={addRun} disabled={!ready}>Add a run</button>
          : <a className="do-text-link" href={links.examples}>Open the sample workspace</a>}
      </div>
      <svg className="do-refs" viewBox="0 0 1200 420" aria-hidden="true">
        <path className="do-ref" data-redline={phase === "stroke" || undefined} d="M150 210 H310" />
        <path className="do-ref" data-redline={phase === "stroke" || phase === "views" || undefined} d="M560 210 H700" />
        <path className="do-ref" data-redline={phase === "views" || phase === "tick" || undefined} d="M700 210 V90 H860" />
        <path className="do-ref" data-redline={phase === "views" || phase === "tick" || undefined} d="M700 210 V330 H860" />
      </svg>
      <div className="do-rail" aria-hidden="true" />
      <div className="do-sheets">
        <Sheet className="do-sheet-source" flipped={flipped === "thermal-runs"} yaml={yamlSource["thermal-runs"]} onFlip={() => setFlipped(flipped === "thermal-runs" ? null : "thermal-runs")} title={<TitleBlock name={sheetMeta["thermal-runs"].name} kind={sheetMeta["thermal-runs"].kind} revision={`rev ${sourceRev}`} author={authors.source} expanded={flipped === "thermal-runs"} onToggle={() => setFlipped(flipped === "thermal-runs" ? null : "thermal-runs")} />} live={redline}>
          <SourceTable runs={presses ? runs : settledRuns} fresh={redline} />
        </Sheet>
        <Sheet className="do-sheet-chart" flipped={flipped === "chart"} yaml={yamlSource.chart} title={<TitleBlock name={sheetMeta.chart.name} kind={sheetMeta.chart.kind} revision={`rev ${sourceRev}`} author={authors.source} expanded={flipped === "chart"} onToggle={() => setFlipped(flipped === "chart" ? null : "chart")} />} live={redline}>
          <ChartFace runs={presses ? runs : settledRuns} fresh={redline} />
        </Sheet>
        <Sheet className="do-sheet-report" flipped={flipped === "report"} yaml={yamlSource.report} title={<TitleBlock name={sheetMeta.report.name} kind={sheetMeta.report.kind} revision={`rev ${sourceRev}`} author={authors.source} expanded={flipped === "report"} onToggle={() => setFlipped(flipped === "report" ? null : "report")} />} live={redline}>
          <ReportFace runs={presses ? runs : settledRuns} />
        </Sheet>
        <Sheet className="do-sheet-story" flipped={flipped === "story"} yaml={yamlSource.story} title={<TitleBlock name={sheetMeta.story.name} kind={sheetMeta.story.kind} revision={`rev ${sourceRev}`} author={authors.source} expanded={flipped === "story"} onToggle={() => setFlipped(flipped === "story" ? null : "story")} />} live={redline}>
          <StoryFace runs={presses ? runs : settledRuns} />
        </Sheet>
        <Sheet className="do-sheet-diagram" flipped={flipped === "diagram"} yaml={yamlSource.diagram} title={<TitleBlock name={sheetMeta.diagram.name} kind={sheetMeta.diagram.kind} revision={`rev ${diagramRev + presses}`} author={authors.diagram} expanded={flipped === "diagram"} onToggle={() => setFlipped(flipped === "diagram" ? null : "diagram")} />}>
          <DiagramFace />
        </Sheet>
      </div>
      <ol className="do-tape" aria-live="polite">
        {tape.map((line, index) => <li key={`${index}-${line}`}>{line}</li>)}
      </ol>
    </figure>

    <p className="do-caption">Sample workspace with fictional data. A recorded sequence, drawn from Atlas exports.</p>
    <dl className="do-spec">
      <div><dt>Licence</dt><dd>Apache 2.0</dd></div>
      <div><dt>Runs on</dt><dd>Your own host</dd></div>
      <div><dt>Clients</dt><dd>Claude Code, verified. Any MCP client that sends a static bearer header.</dd></div>
      <div><dt>Model calls</dt><dd>None. Atlas holds no model API key.</dd></div>
    </dl>
  </section>;
}
