import { useId, useState, type CSSProperties } from "react";
import { Bot, UserRound, Pause, Play } from "lucide-react";
import { Button } from "@elabs-ai/components-ui";
import "./living-asset-diagram.css";
import { HeroLandscape } from "./HeroLandscape";
import { thermalRuns, passMark } from "./MissionChart";

const ink = "currentColor";
const paper = "var(--background)";
const accent = "var(--primary)";
function HeatGrid({ width, height, dark = false }: { width: number; height: number; dark?: boolean }) {
  const cellWidth = width / 6;
  const cellHeight = height / 5;
  return <g>
    {thermalRuns.map((row, index) => <g key={index} transform={`translate(0 ${index * cellHeight})`}>
      {row.map((value, column) => <rect key={column} x={column * cellWidth} width={Math.max(2, cellWidth - 2)} height={Math.max(2, cellHeight - 1.6)} rx={.8} fill={dark ? accent : ink} opacity={value >= passMark ? .91 : value >= 108 ? .46 : .22} />)}
    </g>)}
  </g>;
}

function Contributor({ x, y, width, height, person, delay, human = false }: { x: number; y: number; width: number; height: number; person: string; delay: number; human?: boolean }) {
  const Icon = human ? UserRound : Bot;
  return <g transform={`translate(${x} ${y})`} style={{ "--flow-delay": `${delay}s` } as CSSProperties}>
    <rect width={width} height={height} rx={5} fill={paper} stroke={ink} strokeOpacity={.8} />
    <rect className="living-contribution-mark" width={width} height={height} rx={5} fill={ink} opacity={0} />
    <rect x={7} y={(height - 24) / 2} width={24} height={24} rx={4} fill={ink} fillOpacity={.07} stroke={ink} strokeOpacity={.4} />
    <Icon x={11} y={(height - 16) / 2} width={16} height={16} strokeWidth={1.6} />
    <text x={38} y={height / 2 + 4.5} fontSize={11.6} fontWeight={650}>{person}</text>
  </g>;
}

function ArchitectureDrawing() {
  return <g stroke={ink} strokeWidth={1.2} fill="none" strokeLinejoin="round">
    <rect x={0} y={12} width={24} height={20} rx={3} fill={ink} fillOpacity={.08} />
    <path d="M5 18h14m-14 4h14m-14 4h14M24 22h12m-4-3 4 3-4 3" />
    <rect x={36} y={4} width={30} height={36} rx={3} strokeDasharray="3 3" />
    <rect x={41} y={14} width={20} height={16} rx={3} fill={ink} fillOpacity={.15} />
    <path d="M46 22h10m10 0h9v-12h10m-4-3 4 3-4 3M75 22v12h10m-4-3 4 3-4 3" />
    <rect x={85} y={3} width={21} height={14} rx={2} fill={ink} fillOpacity={.07} />
    <rect x={85} y={27} width={21} height={14} rx={2} fill={ink} fillOpacity={.07} />
  </g>;
}

function IllustrationDrawing() {
  return <g fill="none" stroke={ink} strokeWidth={1.1} strokeLinejoin="round">
    <path d="M53 1v53M8 31l45 24 45-24" strokeDasharray="3 3" opacity={.5} />
    <path d="m27 11 26-10 26 10-26 12-26-12v7l26 12 26-12v-7M53 23v7" fill={paper} />
    <path d="m27 24 26-11 26 11-26 12-26-12v7l26 12 26-12v-7M53 36v7" fill={paper} />
    <path d="m27 38 26-11 26 11-26 12-26-12v8l26 12 26-12v-8M53 50v8" fill={paper} />
    <path d="m35 11 18-7 18 7-18 8-18-8Z" fill={ink} fillOpacity={.14} />
    <path d="M80 11h22M80 24h22M80 38h22" opacity={.5}/>
  </g>;
}

function SecondaryAsset({ x, y, kind }: { x: number; y: number; kind: "Diagram" | "Illustration" }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect width={130} height={31} rx={4} fill={paper} stroke={ink} strokeOpacity={.55} />
    <g transform="translate(6 5) scale(.32)">{kind === "Diagram" ? <ArchitectureDrawing /> : <IllustrationDrawing />}</g>
    <text x={43} y={20} fontSize={11.5} fontWeight={600}>{kind}</text>
  </g>;
}

function SelectedChart({ x, y }: { x: number; y: number }) {
  const width = 174;
  const height = 100;
  return <g transform={`translate(${x} ${y})`}>
    <rect x={-5} y={-5} width={width + 10} height={height + 10} rx={7} fill="none" stroke={ink} strokeDasharray="4 4" className="living-selection" />
    <rect width={width} height={height} rx={6} fill={ink} />
    <text x={13} y={19} fill={accent} fontSize={11} fontWeight={650}>Shared chart · approved</text>
    <text x={13} y={35} fill={accent} fontSize={13.3} fontWeight={700}>Camera qualification</text>
    <g transform="translate(13 45)"><HeatGrid width={width - 26} height={35} dark /></g>
    <text x={13} y={height - 9} fontSize={10.5} fill={accent}>Editable source + history</text>
    {[-5, width + 5].map(cx => [-5, height + 5].map(cy => <rect key={`${cx}-${cy}`} x={cx - 2.8} y={cy - 2.8} width={5.6} height={5.6} fill={paper} stroke={ink} />))}
    <path className="living-editor-cursor" d={`M${width - 1} ${height - 6}l3 17 4-6 7-1Z`} fill={accent} stroke={ink} strokeWidth={1.1}/>
  </g>;
}

/** Each reference uses the same chart values, but its own native asset form. */
function ReferencePreview({ center, y, kind, delay }: { center: number; y: number; kind: "Document" | "Story" | "Whiteboard"; delay: number }) {
  return <g transform={`translate(${center} ${y})`}>
    <g className="living-reference-preview" style={{ "--flow-delay": `${delay}s` } as CSSProperties} transform="scale(.76)" fill={paper} stroke={ink} strokeWidth={1.25} strokeLinejoin="round">
      {kind === "Document" && <>
        <path d="M-42 1H25L42 18V67H-42Z" />
        <path d="M25 1v17h17M-30 14H12M-30 21H4M-30 56H28M-30 61H14" fill="none" strokeOpacity={.65} />
        <g transform="translate(-30 29)" stroke="none"><HeatGrid width={58} height={24} /></g>
      </>}
      {kind === "Story" && <>
        <rect x={-63} y={1} width={126} height={66} rx={4} />
        <rect x={-63} y={1} width={126} height={12} rx={3} fill={ink} fillOpacity={.1} />
        <path d="M-53 21h39m-39 6h25m-25 29h31" fill="none" strokeOpacity={.7} />
        <g transform="translate(1 22)" stroke="none"><HeatGrid width={48} height={33} /></g>
        <path d="M-17 61h10m5 0h6m5 0h6" strokeOpacity={.65} />
      </>}
      {kind === "Whiteboard" && <>
        <rect x={-65} y={1} width={130} height={66} rx={4} strokeDasharray="3 3" />
        <rect x={-55} y={11} width={72} height={45} rx={2} />
        <path d="M-48 18h37" strokeOpacity={.7} />
        <g transform="translate(-48 24)" stroke="none"><HeatGrid width={54} height={27} /></g>
        <path d="M17 33h11v-13h4m-15 13h11v17h4" fill="none" strokeOpacity={.6} />
        <path d="M32 9h24v23H32zm0 32h24v18H32z" fill={ink} fillOpacity={.08}/>
        <path d="M37 15h14m-14 5h11m-11 27h14m-14 5h10" strokeOpacity={.6} />
      </>}
    </g>
    <text x={0} y={68} textAnchor="middle" fontSize={12} fontWeight={650}>{kind}</text>
  </g>;
}

/** A reflowed, readable version of the same asset paths for narrow screens. */
function CompactDrawing() {
  const arrow = useId();
  const centers = [60, 175, 290];
  const inputRoutes = centers.map((node, index) => `M${node} 65V82H${175 + (index - 1) * 25}V120`);
  const outputRoutes = centers.map(node => `M175 234V309H${node}V322`);
  return <svg className="living-drawing living-drawing-compact" viewBox="0 0 350 410" aria-hidden="true" fill={ink}>
    <defs><marker id={arrow} viewBox="0 0 8 8" refX={6.5} refY={4} markerWidth={5.5} markerHeight={5.5} orient="auto-start-reverse"><path d="M0 0 8 4 0 8Z" fill={ink} /></marker></defs>
    <text x={12} y={17} className="living-drawing-label">People &amp; AI assistants</text>
    <rect x={9} y={100} width={332} height={302} rx={7} stroke={ink} strokeOpacity={.35} strokeDasharray="5 5" fill="none" />
    <text x={19} y={116} className="living-drawing-label">Your workspace</text>
    {[...inputRoutes, ...outputRoutes].map((d, index) => {
      const outgoing = index >= inputRoutes.length;
      const delay = (outgoing ? index - inputRoutes.length : index) * .25;
      return <g key={d} className={outgoing ? "landscape-route landscape-route-out" : "landscape-route landscape-route-in"} fill="none" style={{ "--flow-delay": `${delay}s` } as CSSProperties}>
        <path d={d} stroke={ink} strokeWidth={1.35} strokeLinejoin="round" strokeOpacity={.84} markerEnd={`url(#${arrow})`} />
        <path d={d} className="landscape-route-halo" stroke={accent} strokeWidth={4.5} strokeDasharray="18 90" strokeLinecap="round" opacity={0}/>
        <path d={d} className="landscape-route-trace" stroke="var(--primary-text)" strokeWidth={1.8} strokeDasharray="18 90" strokeLinecap="round" opacity={0}/>
        <circle className={`living-particle ${outgoing ? "living-particle-out" : "living-particle-in"}`} r={3.5} fill={accent} stroke={ink} strokeWidth={.85} style={{ offsetPath: `path("${d}")`, "--flow-delay": `${delay}s` } as CSSProperties} />
      </g>;
    })}
    <Contributor x={8} y={30} width={104} height={35} person="AI agent A" delay={0} />
    <Contributor x={123} y={30} width={104} height={35} person="You" human delay={.25} />
    <Contributor x={238} y={30} width={104} height={35} person="AI agent B" delay={.5} />
    <SecondaryAsset x={20} y={244} kind="Diagram" />
    <SecondaryAsset x={200} y={244} kind="Illustration" />
    <SelectedChart x={88} y={127} />
    <path d="M18 284H332" fill="none" stroke={ink} strokeOpacity={.3} strokeDasharray="3 4" />
    <text x={19} y={302} className="living-drawing-label">Reused in other assets</text>
    <ReferencePreview center={centers[0]} y={326} kind="Document" delay={0} />
    <ReferencePreview center={centers[1]} y={326} kind="Story" delay={.23} />
    <ReferencePreview center={centers[2]} y={326} kind="Whiteboard" delay={.46} />
  </svg>;
}

export function LivingAssetDiagram() {
  const [paused, setPaused] = useState(false);
  return <figure className="hero-artwork living-asset-diagram" data-paused={paused}>
    <div className="living-blueprint" role="img" aria-label="A living Atlas blueprint. Two AI agents and a person contribute to the same camera qualification chart in a workspace containing diagrams and illustrations. Approved chart revisions can be placed in documents, stories and whiteboards.">
      <HeroLandscape />
      <CompactDrawing />
    </div>
    <figcaption className="living-diagram-caption">
      <div><strong>One shared asset. Many reusable views.</strong></div>
      <Button variant="ghost" size="icon" type="button" className="living-motion-control" aria-label={paused ? "Play blueprint animation" : "Pause blueprint animation"} onClick={() => setPaused(value => !value)} title={paused ? "Play animation" : "Pause animation"}>
        {paused ? <Play size={17} /> : <Pause size={17} />}
      </Button>
    </figcaption>
  </figure>;
}
