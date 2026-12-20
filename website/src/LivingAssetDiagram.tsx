import { useId, useState, type CSSProperties } from "react";
import { Bot, UserRound, Pause, Play } from "lucide-react";
import { Button } from "@elabs-ai/components-ui";
import "./living-asset-diagram.css";
import { HeroLandscape } from "./HeroLandscape";
import { thermalRuns, temperatures, passMark } from "./MissionChart";

const ink = "currentColor";
const paper = "var(--background)";
const accent = "var(--primary)";
function HeatGrid({ width, height, dark = false, labels = false }: { width: number; height: number; dark?: boolean; labels?: boolean }) {
  const labelWidth = labels ? 29 : 0;
  const cellWidth = (width - labelWidth) / 6;
  const cellHeight = height / 5;
  return <g>
    {thermalRuns.map((row, index) => <g key={index} transform={`translate(0 ${index * cellHeight})`}>
      {labels && <text x={0} y={cellHeight * .78} fontSize={9} fill={accent}>{temperatures[index]}°</text>}
      {row.map((value, column) => <rect key={column} x={labelWidth + column * cellWidth} width={Math.max(2, cellWidth - 2)} height={Math.max(2, cellHeight - 1.6)} rx={.8} fill={dark ? accent : ink} opacity={value >= passMark ? .91 : value >= 108 ? .46 : .22} />)}
    </g>)}
    {labels && <rect x={labelWidth + cellWidth * 2 - 1} y={-1} width={cellWidth} height={height + 1} fill="none" stroke={accent} strokeWidth={.7} />}
  </g>;
}

function Contributor({ x, y, width, height, person, delay, human = false }: { x: number; y: number; width: number; height: number; person: string; delay: number; human?: boolean }) {
  const Icon = human ? UserRound : Bot;
  return <g transform={`translate(${x} ${y})`} style={{ "--flow-delay": `${delay}s` } as CSSProperties}>
    <rect width={width} height={height} rx={5} fill={paper} stroke={ink} strokeOpacity={.8} />
    <rect className="living-contribution-mark" width={width} height={height} rx={5} fill={ink} opacity={0} />
    <rect x={7} y={(height - 24) / 2} width={24} height={24} rx={4} fill={ink} fillOpacity={.07} stroke={ink} strokeOpacity={.4} />
    <Icon x={11} y={(height - 16) / 2} width={16} height={16} strokeWidth={1.6} />
    <text x={38} y={height / 2 + 4.5} fontSize={width < 120 ? 11.6 : 14} fontWeight={650}>{person}</text>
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

function SecondaryAsset({ x, y, kind, compact }: { x: number; y: number; kind: "Diagram" | "Illustration"; compact: boolean }) {
  return <g transform={`translate(${x} ${y})`}>
    {compact ? <>
      <rect width={130} height={31} rx={4} fill={paper} stroke={ink} strokeOpacity={.55} />
      <g transform="translate(6 5) scale(.32)">{kind === "Diagram" ? <ArchitectureDrawing /> : <IllustrationDrawing />}</g>
      <text x={43} y={20} fontSize={11.5} fontWeight={600}>{kind}</text>
    </> : <>
      <rect x={4} y={-4} width={144} height={100} rx={5} fill={paper} stroke={ink} strokeOpacity={.3} />
      <rect width={144} height={100} rx={5} fill={paper} stroke={ink} strokeOpacity={.7} />
      <rect width={144} height={100} rx={5} fill={ink} fillOpacity={.045} />
      <text x={12} y={20} fontSize={15} fontWeight={650}>{kind}</text>
      <path d="M0 28H144" stroke={ink} opacity={.35} />
      <g transform={kind === "Diagram" ? "translate(18 40)" : "translate(18 35)"}>{kind === "Diagram" ? <ArchitectureDrawing /> : <IllustrationDrawing />}</g>
    </>}
  </g>;
}

function SelectedChart({ x, y, compact }: { x: number; y: number; compact: boolean }) {
  const width = compact ? 174 : 244;
  const height = compact ? 100 : 128;
  return <g transform={`translate(${x} ${y})`}>
    <rect x={-5} y={-5} width={width + 10} height={height + 10} rx={7} fill="none" stroke={ink} strokeDasharray="4 4" className="living-selection" />
    <rect width={width} height={height} rx={6} fill={ink} />
    <text x={13} y={19} fill={accent} fontSize={compact ? 11 : 12} fontWeight={650}>Shared chart · approved</text>
    <text x={13} y={compact ? 35 : 39} fill={accent} fontSize={compact ? 13.3 : 17} fontWeight={700}>Camera qualification</text>
    <g transform={`translate(13 ${compact ? 45 : 50})`}><HeatGrid width={width - 26} height={compact ? 35 : 52} dark labels={!compact} /></g>
    <text x={13} y={height - 9} fontSize={compact ? 10.5 : 12} fill={accent}>Editable source + history</text>
    {[-5, width + 5].map(cx => [-5, height + 5].map(cy => <rect key={`${cx}-${cy}`} x={cx - 2.8} y={cy - 2.8} width={5.6} height={5.6} fill={paper} stroke={ink} />))}
    <path className="living-editor-cursor" d={`M${width - 1} ${height - 6}l3 17 4-6 7-1Z`} fill={accent} stroke={ink} strokeWidth={1.1}/>
  </g>;
}

/** Each reference uses the same chart values, but its own native asset form. */
function ReferencePreview({ center, y, kind, compact, delay }: { center: number; y: number; kind: "Document" | "Story" | "Whiteboard"; compact: boolean; delay: number }) {
  const scale = compact ? .76 : 1;
  return <g transform={`translate(${center} ${y})`}>
    <g className="living-reference-preview" style={{ "--flow-delay": `${delay}s` } as CSSProperties} transform={`scale(${scale})`} fill={paper} stroke={ink} strokeWidth={1.25} strokeLinejoin="round">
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
    <text x={0} y={compact ? 68 : 86} textAnchor="middle" fontSize={compact ? 12 : 15} fontWeight={650}>{kind}</text>
  </g>;
}

function Registration({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`} stroke={ink} opacity={.48} fill="none" strokeWidth={.8}>
    <circle r={6} /><circle r={1.7} /><path d="M-13 0h8m10 0h8M0 -13v8m0 10v8" />
  </g>;
}

function AssetFlowDrawing({ compact = false }: { compact?: boolean }) {
  const arrow = useId();
  const width = compact ? 350 : 660;
  const height = compact ? 410 : 462;
  const center = width / 2;
  const centers = compact ? [60, 175, 290] : [104, 330, 556];
  const contributorWidth = compact ? 104 : 150;
  const contributorY = compact ? 30 : 39;
  const contributorHeight = compact ? 35 : 43;
  const chartY = compact ? 127 : 154;
  const chartWidth = compact ? 174 : 244;
  const chartHeight = compact ? 100 : 128;
  const zoneY = compact ? 100 : 125;
  const zoneBottom = compact ? 284 : 295;
  const referenceY = compact ? 326 : 354;
  const upperTrack = compact ? 82 : 101;
  const lowerTrack = compact ? 309 : 324;
  const inputRoutes = centers.map((node, index) => {
    const port = center + (index - 1) * (compact ? 25 : 54);
    return `M${node} ${contributorY + contributorHeight}V${upperTrack}H${port}V${chartY - 7}`;
  });
  const outputRoutes = centers.map(node => `M${center} ${chartY + chartHeight + 7}V${lowerTrack}H${node}V${referenceY - 4}`);
  return <svg className={`living-drawing ${compact ? "living-drawing-compact" : "living-drawing-wide"}`} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" fill={ink}>
    <defs><marker id={arrow} viewBox="0 0 8 8" refX={6.5} refY={4} markerWidth={5.5} markerHeight={5.5} orient="auto-start-reverse"><path d="M0 0 8 4 0 8Z" fill={ink} /></marker></defs>
    {!compact && <><Registration x={18} y={18} /><Registration x={642} y={444} /></>}
    <text x={compact ? 12 : 36} y={compact ? 17 : 23} className="living-drawing-label">People &amp; AI assistants</text>
    <rect x={compact ? 9 : 24} y={zoneY} width={width - (compact ? 18 : 48)} height={(compact ? 402 : 451) - zoneY} rx={7} stroke={ink} strokeOpacity={.56} strokeDasharray="5 5" fill={ink} fillOpacity={.035} />
    <text x={compact ? 19 : 38} y={zoneY + (compact ? 16 : 20)} className="living-drawing-label">{compact ? "Your workspace" : "Your Atlas workspace"}</text>
    <g fill="none" stroke={ink} strokeWidth={1.35} strokeLinejoin="round" strokeOpacity={.84}>
      {inputRoutes.map((d, index) => <path key={index} d={d} markerEnd={`url(#${arrow})`} />)}
      {outputRoutes.map((d, index) => <path key={index} d={d} markerEnd={`url(#${arrow})`} />)}
    </g>
    <g className="living-particles">
      {inputRoutes.map((d, index) => <circle key={`in-${index}`} className="living-particle living-particle-in" r={compact ? 2.6 : 3.4} fill={ink} style={{ offsetPath: `path("${d}")`, "--flow-delay": `${index * .25}s` } as CSSProperties} />)}
      {outputRoutes.map((d, index) => <circle key={`out-${index}`} className="living-particle living-particle-out" r={compact ? 2.6 : 3.4} fill={ink} style={{ offsetPath: `path("${d}")`, "--flow-delay": `${index * .23}s` } as CSSProperties} />)}
    </g>
    <Contributor x={centers[0] - contributorWidth / 2} y={contributorY} width={contributorWidth} height={contributorHeight} person="AI agent A" delay={0} />
    <Contributor x={centers[1] - contributorWidth / 2} y={contributorY} width={contributorWidth} height={contributorHeight} person="You" human delay={.25} />
    <Contributor x={centers[2] - contributorWidth / 2} y={contributorY} width={contributorWidth} height={contributorHeight} person="AI agent B" delay={.5} />
    <SecondaryAsset x={compact ? 20 : 40} y={compact ? 244 : 174} kind="Diagram" compact={compact} />
    <SecondaryAsset x={compact ? 200 : 476} y={compact ? 244 : 174} kind="Illustration" compact={compact} />
    <SelectedChart x={center - chartWidth / 2} y={chartY} compact={compact} />
    <path d={`M${compact ? 18 : 37} ${zoneBottom}H${width - (compact ? 18 : 37)}`} fill="none" stroke={ink} strokeOpacity={.32} strokeDasharray="3 4" />
    <text x={compact ? 19 : 38} y={zoneBottom + (compact ? 18 : 21)} className="living-drawing-label">Reused in other assets</text>
    <ReferencePreview center={centers[0]} y={referenceY} kind="Document" compact={compact} delay={0} />
    <ReferencePreview center={centers[1]} y={referenceY} kind="Story" compact={compact} delay={.23} />
    <ReferencePreview center={centers[2]} y={referenceY} kind="Whiteboard" compact={compact} delay={.46} />
  </svg>;
}

export function LivingAssetDiagram() {
  const [paused, setPaused] = useState(false);
  return <figure className="hero-artwork living-asset-diagram" data-paused={paused}>
    <div className="living-blueprint" role="img" aria-label="A living Atlas blueprint. Two AI agents and a person contribute to the same camera qualification chart in a workspace containing diagrams and illustrations. Approved chart revisions can be placed in documents, stories and whiteboards.">
      <HeroLandscape />
      <AssetFlowDrawing compact />
    </div>
    <figcaption className="living-diagram-caption">
      <div><strong>One shared asset. Many reusable views.</strong></div>
      <Button variant="ghost" size="icon" type="button" className="living-motion-control" aria-label={paused ? "Play blueprint animation" : "Pause blueprint animation"} onClick={() => setPaused(value => !value)} title={paused ? "Play animation" : "Pause animation"}>
        {paused ? <Play size={17} /> : <Pause size={17} />}
      </Button>
    </figcaption>
  </figure>;
}
