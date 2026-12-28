import { useId, type CSSProperties } from "react";
import { Bot, UserRound, GitBranch, FileText, Presentation, LayoutGrid, Check } from "lucide-react";
import { exposures, temperatures, thermalRuns, passMark } from "./MissionChart";
import { BASE } from "./base";

const ink = "var(--primary-foreground)";
const accent = "var(--primary)";
const paper = "var(--background)";
const mutedInk = "var(--foreground-2)";

function HeatMap({ x, y, width, height, detailed = false, dark = false }: { x: number; y: number; width: number; height: number; detailed?: boolean; dark?: boolean }) {
  const labelWidth = detailed ? 31 : 0;
  const headerHeight = detailed ? 19 : 0;
  const cellWidth = (width - labelWidth) / 6;
  const cellHeight = (height - headerHeight) / 5;
  return <g transform={`translate(${x} ${y})`}>
    {detailed && exposures.map((exposure, index) => <text key={exposure} x={labelWidth + (index + .5) * cellWidth} y={12} fontSize={11} fill={accent} textAnchor="middle">{exposure}s</text>)}
    {thermalRuns.map((row, index) => <g key={index} transform={`translate(0 ${headerHeight + index * cellHeight})`}>
      {detailed && <text x={0} y={cellHeight * .67} fontSize={10} fill={accent}>{temperatures[index]}°</text>}
      {row.map((value, column) => {
        const intensity = value >= passMark ? .92 : value >= 108 ? .46 : .23;
        return <g key={column} transform={`translate(${labelWidth + column * cellWidth} 0)`}>
          <rect width={cellWidth - 2} height={cellHeight - 2} rx={1.4} fill={dark ? accent : ink} opacity={intensity}/>
          {detailed && <text x={(cellWidth - 2) / 2} y={cellHeight * .68} fontSize={10} fontWeight={650} textAnchor="middle" fill={value >= passMark ? ink : accent}>{value}</text>}
        </g>;
      })}
      {detailed && <rect className="landscape-heat-row" x={labelWidth} width={width - labelWidth - 2} height={cellHeight - 2} rx={1} fill={accent} opacity={0} style={{ "--row-delay": `${index * .13}s` } as CSSProperties}/>}
    </g>)}
    {detailed && <rect x={labelWidth + cellWidth * 2 - 1} y={headerHeight - 1} width={cellWidth} height={height - headerHeight} stroke={accent} strokeWidth={1.3} fill="none" rx={2}/>}
  </g>;
}

function Collaborator({ x, y, label, human = false, delay }: { x: number; y: number; label: string; human?: boolean; delay: number }) {
  const Icon = human ? UserRound : Bot;
  return <g transform={`translate(${x} ${y})`} style={{ "--flow-delay": `${delay}s` } as CSSProperties}>
    <rect width={132} height={42} rx={5} fill={paper} stroke={ink} strokeOpacity={.55} />
    <rect className="landscape-contributor" width={132} height={42} rx={5} fill={accent} opacity={0}/>
    <rect x={7} y={8} width={26} height={26} rx={4} fill={ink} fillOpacity={.05} stroke={ink} strokeOpacity={.32}/>
    <Icon x={12} y={13} width={16} height={16} stroke={ink} strokeWidth={1.6}/>
    <text fill={ink} x={43} y={26} fontSize={14} fontWeight={650}>{label}</text>
    <path d="M-6 21H0m132 0h6" stroke={ink} strokeOpacity={.45}/>
  </g>;
}

function SourceSlip() {
  return <g transform="translate(130 153) rotate(-7 100 56)">
    <rect x={5} y={5} width={207} height={112} rx={4} fill={ink} opacity={.055}/>
    <rect width={207} height={112} rx={4} fill={paper} stroke={ink} strokeOpacity={.45}/>
    <path d="M0 25H207" stroke={ink} strokeOpacity={.25}/>
    <rect className="landscape-source-active" x={10} y={80} width={185} height={19} rx={2} fill={accent} opacity={.28}/>
    <text x={11} y={17} fontSize={12} fontWeight={670} fill={ink}>thermal-tests.csv</text>
    <GitBranch x={181} y={5} width={15} height={15} stroke={mutedInk}/>
    <g fontFamily="var(--font-mono), monospace" fontSize={11} fill={mutedInk}>
      <text x={11} y={43}>°C, .5, 1, 2, 4, 8, 12</text><text x={11} y={60}>−15,101,109,118,118,…</text><text x={11} y={77}>+15,103,110,119,111,…</text><text x={11} y={94} fill={ink}>+25,98,104,116,104,…</text>
    </g>
    <path className="landscape-caret" d="M195 82v16" stroke={ink} strokeWidth={1.5}/>
    <text x={3} y={132} fontSize={12} fontWeight={620} fill={mutedInk}>Editable source</text>
  </g>;
}

function ChartPlane() {
  return <g transform="translate(345 225) rotate(-3 168 105)">
    <rect x={12} y={14} width={332} height={212} rx={8} fill={ink} fillOpacity={.075}/>
    <rect x={-8} y={-8} width={348} height={228} rx={9} fill="none" stroke={ink} strokeOpacity={.52} strokeDasharray="5 5" className="landscape-selection"/>
    <rect width={332} height={212} rx={7} fill={ink} className="landscape-chart-body"/>
    <rect x={13} y={13} width={96} height={21} rx={3} fill={accent}/><text x={22} y={27.5} fontWeight={670} fontSize={11} fill={ink}>SHARED CHART</text>
    <text x={318} y={28} textAnchor="end" fontSize={11} fill={accent}>Approved · v2</text>
    <text x={17} y={59} fill={accent} fontSize={23} fontWeight={720} letterSpacing="-.6">Camera qualification</text>
    <HeatMap x={17} y={68} width={298} height={113} detailed dark/>
    <path d="M17 189H315" stroke={accent} strokeOpacity={.3}/>
    <GitBranch x={17} y={194} width={13} height={13} stroke={accent}/><text x={35} y={204} fill={accent} fontSize={11.5}>Source + revision history</text>
    <Check x={213} y={193} width={15} height={15} stroke={accent}/><text x={235} y={204} fill={accent} fontSize={11.5}>5/5 tests passed</text>
    {[-8, 340].map(cx => [-8, 220].map(cy => <rect key={`${cx}-${cy}`} x={cx - 3} y={cy - 3} width={6} height={6} fill={paper} stroke={ink} strokeWidth={1.1}/>))}
    <g className="landscape-editor-cursor" transform="translate(316 171)"><path d="M0 0 4 23 10 14 20 11Z" fill={accent} stroke={ink} strokeWidth={1.2}/></g>
  </g>;
}

function ArchitecturePlane() {
  return <g transform="translate(698 118) rotate(6 105 72)">
    <rect x={5} y={5} width={217} height={143} rx={4} fill={ink} opacity={.06}/>
    <rect width={217} height={143} rx={4} fill={paper} stroke={ink} strokeOpacity={.47}/>
    <text x={13} y={20} fontWeight={670} fontSize={12} fill={ink}>Imaging pipeline</text>
    <path d="M0 29H217" stroke={ink} strokeOpacity={.2}/>
    <rect x={76} y={39} width={77} height={88} rx={4} fill="none" stroke={ink} strokeOpacity={.45} strokeDasharray="4 3"/>
    <text x={84} y={51} fontSize={9} fontWeight={650} fill={mutedInk}>PROCESS</text>
    <g fill={paper} stroke={ink} strokeOpacity={.72}>
      <rect x={9} y={66} width={55} height={29} rx={3}/><rect x={84} y={62} width={61} height={22} rx={3}/><rect x={84} y={95} width={61} height={22} rx={3} fill={accent}/><rect x={165} y={78} width={43} height={31} rx={3}/>
    </g>
    <g fontSize={10} fontWeight={640} fill={ink} textAnchor="middle"><text x={36} y={84}>Capture</text><text x={114} y={76}>Calibrate</text><text x={114} y={109}>Validate</text><text x={186} y={96}>Publish</text></g>
    <g fill="none" stroke={ink} strokeWidth={1.25} strokeLinejoin="round"><path d="M64 80h12v-7h8m-4-3 4 3-4 3M114 84v11m-3-4 3 4 3-4M145 106h12V94h8m-4-3 4 3-4 3"/></g>
    <g transform="translate(0 164)" fill={mutedInk}><GitBranch x={0} y={-11} width={14} height={14} stroke={mutedInk}/><text x={20} y={1} fontSize={12} fontWeight={640}>Diagram</text></g>
  </g>;
}

/** Fine exploded technical linework in the visual language of the Atlas illustration editor. */
function PayloadDrawing() {
  return <g transform="translate(735 269)" fill="none" stroke={ink} strokeLinejoin="round" strokeLinecap="round">
    <path d="M42 12v134M120 17v133M0 90l88 53 108-53" strokeOpacity={.35} strokeDasharray="4 5"/>
    <g className="landscape-payload-bottom" transform="translate(0 75)">
      <path d="m13 30 75-35 98 43-78 37L13 30Z" fill={paper} strokeWidth={1.4}/>
      <path d="M13 30v12l95 45 78-36V38M108 75v12" strokeWidth={1.2}/>
      <path d="m27 30 61-28 81 36-62 28-80-36ZM28 44l21 10m14 7 21 10m45 1 36-17" strokeOpacity={.52}/>
      <path d="m58 28 27-12 39 18-27 12Zm42 18 21-9 17 8-21 10Z" fill={ink} fillOpacity={.1}/>
    </g>
    <g className="landscape-payload-middle" transform="translate(0 39)">
      <path d="m25 28 64-30 82 36-64 32-82-38Z" fill={paper} strokeWidth={1.4}/>
      <path d="M25 28v8l82 38 64-32v-8M107 66v8" strokeWidth={1.1}/>
      <path d="m61 27 32-15 42 19-33 15-41-19Z" fill={accent} strokeWidth={1.35}/>
      <path d="m71 27 23-11 32 15-23 11-32-15Z" strokeOpacity={.55}/>
      <path d="M137 31h59m-5-4 5 4-5 4" strokeOpacity={.55}/>
    </g>
    <g className="landscape-payload-top">
      <path d="m35 44 54-21 69 28-55 26-68-33Z" fill={paper} strokeWidth={1.4}/>
      <path d="M35 44v8l68 33 55-26v-8M103 77v8" strokeWidth={1.15}/>
      <ellipse cx={96} cy={19} rx={34} ry={15} fill={paper} strokeWidth={1.5}/>
      <ellipse cx={96} cy={19} rx={24} ry={9} strokeWidth={1.1}/>
      <path d="M62 19v22c0 8 15 15 34 15s34-7 34-15V19M70 30v11m9-8v13m9-12v15m10-14v15m10-16v14m10-17v12" fill={paper} fillOpacity={.54} strokeWidth={1.1}/>
      <path d="M131 19h64m-5-4 5 4-5 4" strokeOpacity={.55}/>
    </g>
    <path d="M18 122h-23v12h-15M156 133h39" strokeOpacity={.45}/>
    <g transform="translate(28 183)" stroke="none" fill={mutedInk}><text fontSize={13} fontWeight={660}>Imaging payload</text><text y={16} fontSize={11}>Illustration</text></g>
  </g>;
}

function DocumentPlane() {
  return <g transform="translate(186 477) rotate(-9 92 105)">
    <g className="landscape-reference-sheet" style={{ "--flow-delay": "0s" } as CSSProperties}>
      <path d="M8 8H157L188 39V209H8Z" fill={ink} opacity={.075}/>
      <path d="M0 0H149L180 31V201H0Z" fill={paper} stroke={ink} strokeOpacity={.65} strokeWidth={1.25}/>
      <path d="M149 0V31H180" fill={accent} fillOpacity={.4} stroke={ink} strokeOpacity={.45}/>
      <path d="M14 19h56" stroke={accent} strokeWidth={4}/>
      <text x={14} y={38} fontSize={10} fontWeight={670} fill={mutedInk}>FIRST LIGHT / REPORT</text>
      <text x={14} y={56} fontSize={17} fontWeight={730} fill={ink}>Ready for</text><text x={14} y={73} fontSize={17} fontWeight={730} fill={ink}>first light?</text>
      <path d="M14 83h150M14 88h119" stroke={ink} strokeOpacity={.28}/>
      <rect x={14} y={99} width={150} height={61} rx={2} fill={ink} fillOpacity={.035} stroke={ink} strokeOpacity={.2}/>
      <HeatMap x={21} y={107} width={136} height={46}/>
      <rect className="landscape-ref-tint" x={14} y={99} width={150} height={61} rx={2} fill={accent} opacity={0}/>
      <text x={14} y={172} fontSize={10} fontWeight={650} fill={mutedInk}>Fig. 1 · Qualification chart</text>
      <path d="M14 182h150M14 188h92" stroke={ink} strokeOpacity={.27}/>
      <g transform="translate(15 222)" fill={mutedInk}><FileText x={-1} y={-12} width={15} height={15} stroke={mutedInk}/><text x={20} fontSize={13} fontWeight={650}>Document</text></g>
    </g>
  </g>;
}

function StoryPlane({ shade }: { shade: string }) {
  return <g transform="translate(687 482) rotate(7 115 66)">
    <g className="landscape-reference-sheet" style={{ "--flow-delay": ".55s" } as CSSProperties}>
      <rect x={6} y={7} width={241} height={138} rx={4} fill={ink} opacity={.09}/>
      <rect width={241} height={138} rx={4} fill={paper} stroke={ink} strokeOpacity={.66}/>
      <rect x={7} y={7} width={227} height={109} rx={2} fill={ink}/>
      <image href={`${BASE}assets/mission/first-light.webp`} x={7} y={7} width={227} height={109} opacity={.73} preserveAspectRatio="xMidYMid slice"/>
      <path d="M7 7h132v109H7Z" fill={`url(#${shade})`} />
      <text x={16} y={25} fontSize={10} fill={accent} fontWeight={650}>FIRST LIGHT</text>
      <text x={16} y={59} fontSize={36} fontWeight={760} fill={accent}>2s</text>
      <text x={16} y={76} fontSize={12} fontWeight={710} fill={paper}>Ready across</text><text x={16} y={90} fontSize={12} fontWeight={710} fill={paper}>the test range.</text>
      <HeatMap x={170} y={77} width={56} height={31} dark/>
      <rect className="landscape-ref-tint" x={167} y={74} width={62} height={37} rx={2} fill={accent} opacity={0}/>
      <path d="M110 126h18m5 0h6m5 0h6" stroke={ink} strokeOpacity={.45} strokeWidth={2.7}/>
      <g transform="translate(14 157)" fill={mutedInk}><Presentation x={0} y={-11} width={15} height={15} stroke={mutedInk}/><text x={21} y={1} fontSize={13} fontWeight={650}>Story</text></g>
    </g>
  </g>;
}

function BoardPlane() {
  return <g transform="translate(420 543) rotate(-3 118 65)">
    <g className="landscape-reference-sheet" style={{ "--flow-delay": ".27s" } as CSSProperties}>
      <rect x={7} y={7} width={228} height={119} rx={4} fill={ink} opacity={.055}/>
      <rect width={228} height={119} rx={4} fill={paper} stroke={ink} strokeOpacity={.55} strokeDasharray="4 3"/>
      <rect x={11} y={13} width={132} height={89} rx={3} fill={paper} stroke={ink} strokeOpacity={.65}/>
      <text x={20} y={27} fill={ink} fontWeight={650} fontSize={10}>Thermal qualification</text>
      <HeatMap x={20} y={35} width={114} height={59}/>
      <rect className="landscape-ref-tint" x={15} y={31} width={124} height={67} rx={3} fill={accent} opacity={0}/>
      <path d="M143 55h12v-22h7m-7 22v28h7" fill="none" stroke={ink} strokeOpacity={.7}/>
      <rect x={162} y={13} width={54} height={42} rx={2} fill={accent} fillOpacity={.8} stroke={ink} strokeOpacity={.4}/>
      <text x={169} y={28} fontSize={11} fontWeight={700} fill={ink}>2s</text><text x={169} y={41} fontSize={9} fill={ink}>Qualified</text>
      <rect x={162} y={67} width={54} height={35} rx={2} fill={paper} stroke={ink} strokeOpacity={.4}/><path d="M169 76h39m-39 6h29m-29 6h35" stroke={ink} strokeOpacity={.4}/>
      <g transform="translate(14 138)" fill={mutedInk}><LayoutGrid x={0} y={-11} width={15} height={15} stroke={mutedInk}/><text x={21} y={1} fontSize={13} fontWeight={650}>Whiteboard</text></g>
    </g>
  </g>;
}

const inputRoutes = ["M253 142V175H400V224", "M488 84V224", "M660 101V170H600V224", "M337 211H341V316H345"];
const outputRoutes = ["M510 441V462H280V477", "M518 441V522H535V543", "M678 341H695V455H803V482"];

function Routes({ marker }: { marker: string }) {
  return <g fill="none" strokeLinejoin="round" strokeLinecap="round">
    {[...inputRoutes, ...outputRoutes].map((d, index) => {
      const outgoing = index >= inputRoutes.length;
      const delay = outgoing ? (index - inputRoutes.length) * .27 : index * .18;
      return <g key={d} className={outgoing ? "landscape-route landscape-route-out" : "landscape-route landscape-route-in"} style={{ "--flow-delay": `${delay}s` } as CSSProperties}>
        <path d={d} stroke={ink} strokeOpacity={.58} strokeWidth={1.35} markerEnd={`url(#${marker})`}/>
        <path className="landscape-route-halo" d={d} stroke={accent} strokeWidth={7} strokeDasharray="18 90" opacity={0}/>
        <path className="landscape-route-trace" d={d} stroke="var(--primary-text)" strokeWidth={2.4} strokeDasharray="18 90" opacity={0}/>
        <circle className={`living-particle ${outgoing ? "living-particle-out" : "living-particle-in"}`} r={5.4} fill={accent} stroke={ink} strokeWidth={1.25} style={{ offsetPath: `path("${d}")`, "--flow-delay": `${delay}s` } as CSSProperties}/>
      </g>;
    })}
  </g>;
}

function Register({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`} stroke={ink} strokeOpacity={.26} fill="none" strokeWidth={.85}><circle r={7}/><circle r={2}/><path d="M-15 0h9m12 0h9M0-15v9m0 12v9"/></g>;
}

export function HeroLandscape() {
  const marker = useId();
  const grid = useId();
  const gridMask = useId();
  const gridFade = useId();
  const glow = useId();
  const storyShade = useId();
  return <svg className="living-drawing living-drawing-wide" viewBox="0 0 960 725" aria-hidden="true" fill={ink}>
    <defs>
      <marker id={marker} viewBox="0 0 8 8" refX={6.2} refY={4} markerWidth={5} markerHeight={5} orient="auto-start-reverse"><path d="M0 0 8 4 0 8Z" fill={ink}/></marker>
      <pattern id={grid} width="100" height="100" patternUnits="userSpaceOnUse">
        <path d="M20 0v100M40 0v100M60 0v100M80 0v100M0 20h100M0 40h100M0 60h100M0 80h100" stroke={ink} strokeOpacity={.065} strokeWidth={.7}/>
        <path d="M0 100V0H100" fill="none" stroke={ink} strokeOpacity={.12} strokeWidth={.8}/>
      </pattern>
      <radialGradient id={gridFade} cx="57%" cy="48%" r="53%"><stop offset="0" stopColor="white"/><stop offset="63%" stopColor="white" stopOpacity=".8"/><stop offset="100%" stopColor="white" stopOpacity="0"/></radialGradient>
      <mask id={gridMask} x={0} y={0} width={960} height={725} maskUnits="userSpaceOnUse"><rect width={960} height={725} fill={`url(#${gridFade})`}/></mask>
      <radialGradient id={glow}><stop offset="0" stopColor={accent} stopOpacity=".34"/><stop offset="48%" stopColor={accent} stopOpacity=".16"/><stop offset="100%" stopColor={accent} stopOpacity="0"/></radialGradient>
      <linearGradient id={storyShade}><stop stopColor={ink}/><stop offset="1" stopColor={ink} stopOpacity="0"/></linearGradient>
    </defs>
    <ellipse cx={530} cy={350} rx={344} ry={275} fill={`url(#${glow})`}/>
    <rect x={0} y={0} width={960} height={725} fill={`url(#${grid})`} mask={`url(#${gridMask})`}/>
    <g stroke={ink} fill="none" strokeOpacity={.17} strokeWidth={.9} strokeDasharray="4 5"><path d="M110 180H927M130 465H928M335 160v497M687 192v483"/><path d="M312 178h358V455H312Z"/></g>
    <Register x={145} y={179}/><Register x={909} y={462}/><Register x={336} y={690}/>
    <text x={180} y={87} fontSize={11} fontWeight={650} fill={mutedInk} letterSpacing="1.2">PEOPLE &amp; AI</text>
    <Routes marker={marker}/>
    <Collaborator label="AI agent A" x={187} y={100} delay={0}/>
    <Collaborator label="You" x={422} y={42} delay={.25} human/>
    <Collaborator label="AI agent B" x={594} y={59} delay={.5}/>
    <SourceSlip/>
    <ArchitecturePlane/>
    <PayloadDrawing/>
    <ChartPlane/>
    <DocumentPlane/>
    <BoardPlane/>
    <StoryPlane shade={storyShade}/>
  </svg>;
}
