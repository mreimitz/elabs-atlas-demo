import { useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, GitBranch, CornerDownRight, ScanLine, Presentation, Link2 } from "lucide-react";
import { Button } from "@elabs-ai/components-ui";
import { ThermalChart, passMark, temperatures, thermalRuns, type MissionRevision } from "./MissionChart";
import "./mission-story.css";
import { BASE } from "./base";

const storyScenes = ["The decision", "The evidence", "The first image"] as const;
type Detour = "exposure" | "camera";

const twoSeconds = thermalRuns.map(row => row[2]);
const fourSeconds = thermalRuns.map(row => row[3]);

/** A second view of the qualification data, derived from the same fictional tests. */
function ExposureComparison({ revision }: { revision: MissionRevision }) {
  const titleId = useId();
  const descriptionId = useId();
  const tested = revision === 1 ? 4 : 5;
  const x = (index: number) => 63 + index * 113;
  const y = (value: number) => 208 - ((value - 100) / 20) * 172;
  const points = (values: number[]) => values.slice(0, tested).map((value, index) => `${x(index)},${y(value)}`).join(" ");
  const series = [
    { label: "2 seconds", values: twoSeconds, className: "mission-line-two" },
    { label: "4 seconds", values: fourSeconds, className: "mission-line-four" },
  ];

  return <figure className="mission-comparison">
    <div className="mission-line-legend"><span><i className="mission-line-swatch mission-line-two" />2 seconds</span><span><i className="mission-line-swatch mission-line-four" />4 seconds</span></div>
    <svg viewBox="0 0 553 252" role="img" aria-labelledby={`${titleId} ${descriptionId}`}>
      <title id={titleId}>Usable frames at two- and four-second exposures</title>
      <desc id={descriptionId}>{revision === 1 ? "Two seconds passes all four completed tests. Four seconds falls to 111 usable frames at 15 degrees. The final 25 degree test is pending." : "Two seconds stays above the 114-frame pass mark at all five temperatures. Four seconds falls to 111 at 15 degrees and 104 at 25 degrees."}</desc>
      {[100, 104, 108, 112, 116, 120].map(value => <g key={value}>
        <line className="mission-line-grid" x1={x(0)} x2={x(4)} y1={y(value)} y2={y(value)} />
        <text className="mission-axis-label" x={x(0) - 12} y={y(value) + 5} textAnchor="end">{value}</text>
      </g>)}
      {revision === 1 && <rect className="mission-line-pending" x={x(3) + 38} y="36" width="76" height="172" />}
      <line className="mission-line-threshold" x1={x(0)} x2={x(4)} y1={y(passMark)} y2={y(passMark)} />
      <text className="mission-threshold-label" x={x(4)} y={y(passMark) + 15} textAnchor="end">Pass mark · 114</text>
      {series.map(item => <g key={item.label} className={item.className}>
        <polyline className="mission-series-path" points={points(item.values)} />
        {item.values.slice(0, tested).map((value, index) => <circle className="mission-series-point" key={index} cx={x(index)} cy={y(value)} r="4.5" />)}
      </g>)}
      {temperatures.map((temperature, index) => <text key={temperature} className="mission-axis-label" x={x(index)} y="232" textAnchor="middle">{temperature}°C</text>)}
      <text className="mission-axis-heading" x="17" y="18">Usable frames / 120</text>
      {revision === 1 && <text className="mission-axis-label" x={x(4) - 21} y="197" textAnchor="middle">Pending</text>}
    </svg>
    <figcaption>Same qualification data, viewed as two exposure curves.</figcaption>
  </figure>;
}

export function MissionStory({ revision, onInspectChart }: { revision: MissionRevision; onInspectChart?: () => void }) {
  const [scene, setScene] = useState(0);
  const [detour, setDetour] = useState<Detour | null>(null);
  const story = useRef<HTMLElement>(null);
  const origin = useRef<Detour | null>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const completed = revision === 2;
  const tested = completed ? 5 : 4;
  const sectionName = detour === "exposure" ? "Why not four seconds?" : detour === "camera" ? "Inside the camera" : storyScenes[scene];

  useEffect(() => {
    if (detour) {
      backButton.current?.focus();
    } else if (origin.current) {
      story.current?.querySelector<HTMLButtonElement>(`[data-detour="${origin.current}"]`)?.focus();
      origin.current = null;
    }
  }, [detour]);

  function openDetour(kind: Detour) {
    origin.current = kind;
    setDetour(kind);
  }

  function closeDetour() {
    // Only the detour closes. The main story remains at its original scene.
    setDetour(null);
  }

  function detourButton(kind: Detour) {
    return <Button variant="outline" className="mission-story-detour-button" type="button" data-detour={kind} onClick={() => openDetour(kind)}>
      <CornerDownRight size={17} aria-hidden="true" />{kind === "exposure" ? "Why not 4 seconds?" : "Inside the camera"}<ArrowRight size={16} aria-hidden="true" />
    </Button>;
  }

  return <section ref={story} className="mission-story" aria-label="First Light story player">
    <div className="mission-story-meta"><span><Presentation size={17} aria-hidden="true" /> First Light · Story</span><span><Link2 size={15} aria-hidden="true" /> Qualification chart v{revision}</span></div>
    <div className={`mission-story-stage${detour ? " mission-story-stage-detour" : ""}`} data-theme="dark">
      {detour === "exposure" ? <article key="exposure" className="mission-scene mission-scene-exposure">
        <div className="mission-scene-exposure-copy"><span className="mission-scene-kicker">Evidence detour</span><h3>Longer isn't always better.</h3><p>At 15°C, four seconds drops below the 114 usable-frame threshold. {completed ? "At 25°C, only 104 frames are usable." : "The hottest run is still pending."}</p><div className="mission-detour-insight"><strong>2 seconds</strong><span>remains above the pass mark at {completed ? "all five temperatures" : "every tested temperature"}.</span></div></div>
        <ExposureComparison revision={revision} />
      </article> : detour === "camera" ? <article key="camera" className="mission-scene mission-scene-camera" data-theme="light">
        <div className="mission-scene-camera-copy"><span className="mission-scene-kicker">Engineering detour</span><h3>Inside the camera.</h3><p>From the lens and pixel array to the processor and downlink, every captured frame travels through the imaging payload.</p><dl className="mission-camera-spec"><div><dt>01</dt><dd>Gather light</dd></div><div><dt>02</dt><dd>Record pixels</dd></div><div><dt>03–04</dt><dd>Process and transmit</dd></div></dl><span className="mission-source-caption"><ScanLine size={15} aria-hidden="true" /> Illustration asset in Atlas</span></div>
        <figure className="mission-camera-drawing"><img src={`${BASE}assets/examples/imaging-payload-light.jpg`} alt="Actual Atlas exploded technical illustration of the imaging payload, annotated with lens, pixel array, frame processor and downlink ports" /></figure>
      </article> : scene === 0 ? <article key="decision" className="mission-scene mission-scene-decision">
        <div className="mission-scene-decision-art"><img src={`${BASE}assets/mission/first-light.webp`} alt="Illustration of the fictional First Light imaging satellite above Earth" /></div>
        <div className="mission-scene-decision-copy"><span className="mission-scene-kicker">First Light · Exposure decision</span><h3><span className="mission-story-stat">2<span>s</span></span><span className="mission-decision-title">{completed ? "Ready across every test temperature." : "The leading exposure candidate."}</span></h3><p>{completed ? "All five temperatures meet the qualification threshold at a two-second exposure." : "Four completed temperature runs meet the pass mark. The final +25°C test will confirm the setting."}</p><div className="mission-qualification-mark"><span>{tested}/5</span><div><strong>Thermal tests passed</strong><small>{completed ? "−15°C to +25°C" : "+25°C pending"}</small></div></div></div>
        <div className="mission-scene-actions">{detourButton("exposure")}{detourButton("camera")}</div>
      </article> : scene === 1 ? <article key="evidence" className="mission-scene mission-scene-evidence" data-theme="light">
        <header><span className="mission-scene-kicker">Qualification evidence</span><h3>{completed ? "Five temperatures. One setting." : "Four tests passed. One to go."}</h3><p>Each cell is a 120-frame run. Pass mark: {passMark} usable frames.</p></header>
        <div className="mission-story-chart"><ThermalChart revision={revision} variant="embedded" interactive={false} /></div>
        <footer><span className="mission-source-caption"><Link2 size={15} aria-hidden="true" /> Linked chart · v{revision}</span><div>{detourButton("exposure")}{onInspectChart && <Button variant="ghost" type="button" onClick={onInspectChart}>Inspect source chart <ArrowRight size={15} /></Button>}</div></footer>
      </article> : <article key="first-image" className="mission-scene mission-scene-architecture">
        <header><span className="mission-scene-kicker">From capture to catalogue</span><h3>A trustworthy first image.</h3><p>Capture, preserve, validate, publish. A quality gate checks every image and sends exceptions for review.</p></header>
        <figure className="mission-scene-architecture-figure"><img src={`${BASE}assets/examples/orbit-architecture.jpg`} alt="Actual Atlas architecture diagram showing the spacecraft, ground station, processing and science access, with the image quality gate highlighted" /></figure>
        <footer><span className="mission-source-caption"><GitBranch size={15} aria-hidden="true" /> Architecture diagram asset in Atlas</span>{detourButton("camera")}</footer>
      </article>}
    </div>
    <div className="mission-story-navigation" aria-live="off">
      {detour ? <><div className="mission-story-position"><CornerDownRight size={17} aria-hidden="true" /><div><strong>{sectionName}</strong><span>Optional detour from {storyScenes[scene].toLowerCase()}</span></div></div><Button ref={backButton} type="button" className="mission-story-return" onClick={closeDetour}><ArrowLeft size={17} />Back to story</Button></> : <><div className="mission-story-position"><Presentation size={18} aria-hidden="true" /><div><strong>{sectionName}</strong><span>Scene {scene + 1} of {storyScenes.length}</span></div></div><div className="mission-story-scene-index" role="group" aria-label="Story scenes">{storyScenes.map((name, index) => <button key={name} type="button" className="mission-story-index-button focus-ring" aria-label={`Scene ${index + 1}: ${name}`} aria-pressed={scene === index} onClick={() => setScene(index)}>{index + 1}<span>{name}</span></button>)}</div><div className="mission-story-arrows"><Button variant="outline" size="icon" type="button" aria-label="Previous story scene" disabled={scene === 0} onClick={() => setScene(current => Math.max(0, current - 1))}><ArrowLeft size={19} /></Button><Button variant="outline" size="icon" type="button" aria-label="Next story scene" disabled={scene === storyScenes.length - 1} onClick={() => setScene(current => Math.min(storyScenes.length - 1, current + 1))}><ArrowRight size={19} /></Button></div></>}
    </div>
    <span className="mission-story-announcement" aria-live="polite">{detour ? `Detour: ${sectionName}` : `Scene ${scene + 1} of ${storyScenes.length}: ${sectionName}`}</span>
  </section>;
}
