import { useId, type ReactNode } from "react";
import { Bot, Check, FileText, GitBranch, Link2, LockKeyhole, Presentation, UserRound, ChartNoAxesCombined } from "lucide-react";
import { BASE } from "./base";

const ink = "var(--primary-foreground)";
const paper = "var(--card)";
const lime = "var(--primary)";
const muted = "var(--foreground-2)";
const blue = "var(--chart-2)";
const diagram = (revision: 1 | 2) => `${BASE}assets/gallery/diagrams/checkout-v${revision}.webp`;
const chart = `${BASE}assets/gallery/charts/checkout-replay.webp`;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const beat = (t: number, start: number, end: number) => {
  const p = clamp((t - start) / (end - start));
  return p * p * (3 - 2 * p);
};

type Point = [number, number];

function Trace({ points, amount = 1, color = ink, dashed = false, width = 2.2 }: { points: Point[]; amount?: number; color?: string; dashed?: boolean; width?: number }) {
  const id = useId();
  const path = points.map(([x, y]) => `${x},${y}`).join(" ");
  const lengths = points.slice(1).map((point, i) => Math.hypot(point[0] - points[i][0], point[1] - points[i][1]));
  let remaining = lengths.reduce((a, b) => a + b, 0) * clamp(amount);
  let tip = points[0];
  let angle = 0;
  for (let i = 0; i < lengths.length; i++) {
    const length = lengths[i];
    if (remaining <= length || i === lengths.length - 1) {
      const ratio = length ? clamp(remaining / length) : 0;
      tip = [points[i][0] + ratio * (points[i + 1][0] - points[i][0]), points[i][1] + ratio * (points[i + 1][1] - points[i][1])];
      angle = Math.atan2(points[i + 1][1] - points[i][1], points[i + 1][0] - points[i][0]) * 180 / Math.PI;
      break;
    }
    remaining -= length;
  }
  return <g fill="none" strokeLinejoin="round" strokeLinecap="round">
    <defs><mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={920} height={540}><polyline points={path} pathLength={1} stroke="white" strokeWidth={width + 8} strokeDasharray="1" strokeDashoffset={1 - clamp(amount)} /></mask></defs>
    <polyline points={path} stroke={color} strokeWidth={width} strokeDasharray={dashed ? "5 7" : undefined} mask={`url(#${id})`} />
    {amount > .01 && <path d="M-7 -5L0 0L-7 5" transform={`translate(${tip[0]} ${tip[1]}) rotate(${angle})`} stroke={color} strokeWidth={width} />}
  </g>;
}

function Appear({ value, x = 0, y = 0, children, drift = 20 }: { value: number; x?: number; y?: number; children: ReactNode; drift?: number }) {
  return <g opacity={value} transform={`translate(${x} ${y + (1 - value) * drift})`}>{children}</g>;
}

function Handles({ x, y, w, h, color = ink }: { x: number; y: number; w: number; h: number; color?: string }) {
  return <g stroke={color} strokeWidth={1.2} fill={paper}>{[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([cx,cy], index) => <rect key={index} x={cx-3} y={cy-3} width={6} height={6}/>)}</g>;
}

function Label({ x, y, children, color = ink, size = 15 }: { x: number; y: number; children: ReactNode; color?: string; size?: number }) {
  return <text x={x} y={y} fill={color} fontWeight={670} fontSize={size} letterSpacing={size <= 14 ? ".03em" : "-.015em"}>{children}</text>;
}

function Person({ x, y, name, human = false, active = false }: { x: number; y: number; name: string; human?: boolean; active?: boolean }) {
  const Icon = human ? UserRound : Bot;
  return <g transform={`translate(${x} ${y})`}>
    <rect x={3} y={4} width={50} height={50} rx={7} fill={ink} opacity={.045} />
    <rect width={50} height={50} rx={7} fill={active ? lime : paper} stroke={ink} strokeWidth={1.4} />
    <Icon x={12} y={11} width={27} height={27} stroke={ink} strokeWidth={1.65}/>
    <Label x={64} y={30} size={17}>{name}</Label>
  </g>;
}

function Drawing({ x, y, w, h, revision = 1, update = 0, selected = false, dark = false }: { x: number; y: number; w: number; h: number; revision?: 1 | 2; update?: number; selected?: boolean; dark?: boolean }) {
  const mask = useId();
  return <g transform={`translate(${x} ${y})`}>
    <rect x={5} y={6} width={w} height={h} rx={5} fill={ink} opacity={.055}/>
    <rect width={w} height={h} rx={5} fill={paper} stroke={ink} strokeOpacity={.7} strokeWidth={1.3}/>
    <rect width={w} height={31} rx={5} fill={dark ? ink : paper}/>
    <path d={`M0 31H${w}`} stroke={ink} strokeOpacity={.25}/>
    <GitBranch x={11} y={7} width={18} height={17} stroke={dark ? lime : ink} strokeWidth={1.7}/>
    <Label x={36} y={21} color={dark ? lime : ink} size={Math.min(16, w / 20)}>Checkout routing</Label>
    <Label x={w-27} y={20} color={dark ? lime : muted} size={13}>v{revision}</Label>
    <image href={diagram(1)} x={4} y={35} width={w-8} height={h-39} preserveAspectRatio="xMidYMid meet"/>
    {revision === 2 && <><defs><clipPath id={mask}><rect x={4} y={35} width={(w-8)*clamp(update || 1)} height={h-39}/></clipPath></defs><image href={diagram(2)} x={4} y={35} width={w-8} height={h-39} preserveAspectRatio="xMidYMid meet" clipPath={`url(#${mask})`}/></>}
    {selected && <Handles x={0} y={0} w={w} h={h}/>}
  </g>;
}

function ChartSheet({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x={4} y={6} width={w} height={h} rx={5} fill={ink} opacity={.055}/>
    <rect width={w} height={h} rx={4} fill={paper} stroke={ink} strokeWidth={1.2}/>
    <ChartNoAxesCombined x={11} y={7} width={18} height={18} stroke={ink} strokeWidth={1.7}/>
    <Label x={35} y={21} size={14}>Recovery replay</Label>
    <path d={`M0 30H${w}`} stroke={ink} strokeOpacity={.25}/>
    <image href={chart} x={5} y={33} width={w-10} height={h-38} preserveAspectRatio="xMidYMid meet" />
  </g>;
}

/* The report and story use the identical native diagram image, not a separate copy of its geometry. */
function FigureDiagram({ x, y, w, h, revision }: { x: number; y: number; w: number; h: number; revision: 1 | 2 }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx={2} fill="var(--background)" stroke={muted} strokeOpacity={.25}/>
    <image href={diagram(revision)} x={x+3} y={y+2} width={w-6} height={h-4} preserveAspectRatio="xMidYMid meet" />
  </g>;
}

function ReportSheet({ x, y, w = 280, revision = 1, compact = false }: { x: number; y: number; w?: number; revision?: 1 | 2; compact?: boolean }) {
  const h = compact ? 166 : 325;
  return <g transform={`translate(${x} ${y})`}>
    <rect x={6} y={6} width={w} height={h} fill={ink} opacity={.05}/><path d={`M0 0H${w-20}L${w} 20V${h}H0Z`} fill={paper} stroke={ink} strokeWidth={1.3}/>
    <path d={`M${w-20} 0V20H${w}`} fill="none" stroke={ink}/>
    <FileText x={10} y={9} width={16} height={16} stroke={ink}/><Label x={32} y={21} size={13}>READINESS REPORT</Label>
    <path d={`M11 31H${w-12}`} stroke={muted} strokeOpacity={.35}/>
    <Label x={13} y={55} size={compact ? 20 : 21}>Keep checkout open.</Label>
    {compact ? <><FigureDiagram x={12} y={65} w={w-24} h={75} revision={revision}/><Label x={13} y={154} size={12} color={muted}>Figure 01 · Live diagram v{revision}</Label></> : <>
      <path d={`M13 70H${w-36}m-${w-49} 10H${w-40}`} stroke={muted} strokeOpacity={.22} strokeWidth={2} strokeLinecap="round"/>
      <FigureDiagram x={12} y={92} w={w-24} h={105} revision={revision}/><Label x={13} y={213} size={12} color={muted}>Figure 01 · Live diagram v{revision}</Label>
      <image href={chart} x={13} y={224} width={w-26} height={75} preserveAspectRatio="xMidYMid meet"/>
      <Label x={13} y={315} size={12} color={muted}>Figure 02 · Shared chart</Label>
    </>}
  </g>;
}

function StorySheet({ x, y, w = 330, revision = 1, detour = false }: { x: number; y: number; w?: number; revision?: 1 | 2; detour?: boolean }) {
  const h = w * .60;
  return <g transform={`translate(${x} ${y})`}>
    <rect x={5} y={7} width={w} height={h+31} rx={5} fill={ink} opacity={.055}/>
    <rect width={w} height={h+31} rx={5} fill={ink}/>
    <Presentation x={11} y={7} width={17} height={16} stroke={lime}/><Label x={35} y={21} size={13} color={lime}>STORY · KEEP CHECKOUT OPEN</Label>
    <rect x={5} y={31} width={w-10} height={h-24} rx={2} fill={paper}/>
    <Label x={14} y={53} size={Math.min(21, w / 16)}>{detour ? "Explore the outage" : "Where every payment flows"}</Label>
    {detour ? <image href={chart} x={12} y={62} width={w-24} height={h-71} preserveAspectRatio="xMidYMid meet"/> : <FigureDiagram x={12} y={62} w={w-24} h={h-71} revision={revision}/ >}
    <Label x={14} y={h+23} size={12} color={lime}>{detour ? "Detour · Recovery chart" : `Diagram scene · Live v${revision}`}</Label>
    <path d={`M${w-36} ${h+17}l6 5-6 5M${w-18} ${h+17}l6 5-6 5`} stroke={lime} fill="none" strokeWidth={1.7}/>
  </g>;
}

function CreateScene({ t }: { t: number }) {
  const source = beat(t,.11,.30), drawn = beat(t,.29,.57), chartIn = beat(t,.52,.79);
  return <>
    <Person x={42} y={51} name="You" human active />
    <g transform="translate(42 120)">
      <path d="M0 0H249V137H36L18 158V137H0Z" fill={paper} stroke={ink} strokeWidth={1.7} strokeLinejoin="round"/>
      <path d="M13 10H234" stroke={lime} strokeWidth={4} strokeLinecap="round"/>
      <text fill={ink} fontSize={22} fontWeight={730}><tspan x={16} y={48}>“How can we keep</tspan><tspan x={16} dy={31}>checkout running</tspan><tspan x={16} dy={31}>when payments fail?”</tspan></text>
    </g>
    <Trace points={[[291,186],[325,186],[325,118],[360,118]]} amount={beat(t,.05,.22)} color={blue}/>
    <Appear value={source} x={356} y={41}>
      <Person x={0} y={0} name="Your AI" active/>
      <g transform="translate(7 78) rotate(-3 104 75)">
        <rect x={7} y={6} width={205} height={163} rx={3} fill={ink} opacity={.07}/><rect width={205} height={163} rx={3} fill={paper} stroke={ink} strokeWidth={1.4}/>
        <Label x={12} y={23} size={14}>Editable source</Label><path d="M0 33H205" stroke={muted} strokeOpacity={.35}/>
        <g fontSize={13} fontFamily="var(--font-mono), monospace" fill={ink}><text x={12} y={54}>nodes:</text><text x={22} y={76}>- id: checkout</text><text x={22} y={97}>- id: payment</text><text x={12} y={119}>flows:</text><text x={22} y={141}>- checkout → payment</text></g><rect x={184} y={128} width={2} height={16} fill={ink} opacity={source}/>
      </g>
    </Appear>
    <Trace points={[[570,196],[597,196],[597,129],[622,129]]} amount={drawn} color={ink}/>
    <Trace points={[[453,289],[453,370],[591,370]]} amount={chartIn} color={blue}/>
    <Appear value={drawn} x={606} y={63}><Drawing x={0} y={0} w={277} h={182} selected dark/></Appear>
    <Appear value={chartIn} x={585} y={273}><ChartSheet x={0} y={0} w={297} h={208}/></Appear>
    <Appear value={beat(t,.72,.94)} x={44} y={425}>
      <path d="M0 0H412" stroke={ink} strokeOpacity={.3} strokeWidth={1.3}/>
      <Label x={0} y={29} size={22}>Two standalone assets.</Label><Label x={0} y={53} size={16} color={muted}>Editable inside the Atlas workspace.</Label>
    </Appear>
  </>;
}

function PublishScene({ t }: { t: number }) {
  const reviewed = beat(t,.12,.38), released = beat(t,.38,.58), shared = beat(t,.58,.9);
  return <>
    <g transform="translate(40 78)">
      <Person x={0} y={0} name="You review" human active/>
      <path d="M5 63v110h189" stroke={ink} strokeOpacity={.18} strokeDasharray="4 5" fill="none"/>
      <Label x={0} y={95} size={21}>Draft → reviewed</Label>
      <text x={0} y={126} fontSize={15} fill={muted}>Approve the work.</text>
      <g opacity={reviewed} transform="translate(0 177) rotate(-7 94 30)"><rect width={190} height={56} rx={4} stroke={ink} strokeWidth={3} fill={lime}/><Check x={12} y={13} width={30} height={30} stroke={ink} strokeWidth={2.2}/><Label x={49} y={35} size={21}>APPROVED</Label></g>
    </g>
    <Trace points={[[235,219],[275,219],[275,141],[307,141]]} amount={reviewed}/>
    <g transform="translate(292 43)">
      <path d="M0 18h134l16-18h264v432H0Z" fill="color-mix(in srgb, var(--primary) 8%, var(--background))" stroke={ink} strokeWidth={1.55}/>
      <LockKeyhole x={17} y={32} width={24} height={24} stroke={ink}/><Label x={53} y={53} size={24}>Your workspace</Label>
      <path d="M15 68H398" stroke={ink} strokeOpacity={.25}/>
      <Drawing x={20} y={87} w={374} h={167} selected={released > .4} dark/>
      <ChartSheet x={20} y={263} w={222} h={146}/>
      <g transform="translate(254 270)"><Label x={0} y={14} size={14} color={muted}>REVISION 01</Label><rect x={0} y={28} width={137} height={38} rx={4} fill={released > .4 ? lime : paper} stroke={ink}/><Label x={12} y={53} size={17}>{released > .4 ? "Published" : "Draft"}</Label><text fontSize={13} fill={muted}><tspan x={0} y={88}>Same source ID</tspan><tspan x={0} dy={19}>History retained</tspan></text></g>
    </g>
    <Trace points={[[706,203],[745,203],[745,126],[765,126]]} amount={shared} color={blue}/>
    <Trace points={[[706,203],[745,203],[745,291],[765,291]]} amount={shared} color={blue}/>
    <Appear value={shared} x={762} y={89}><Person x={0} y={0} name="Team" human/><Label x={0} y={76} size={16} color={muted}>Can read</Label></Appear>
    <Appear value={shared} x={762} y={257}><Person x={0} y={0} name="AI agent"/><Label x={0} y={76} size={16} color={muted}>Can reuse</Label></Appear>
    <Label x={42} y={470} size={22}>Publish a revision.</Label><Label x={42} y={495} size={16} color={muted}>Share access to the asset.</Label>
  </>;
}

function ReuseScene({ t }: { t: number }) {
  const reused = beat(t,.06,.27), story = beat(t,.2,.4);
  const opening = beat(t,.43,.55) * (1-beat(t,.75,.84));
  return <>
    <Label x={38} y={45} size={17} color={muted}>SHARED SOURCES</Label>
    <Drawing x={38} y={65} w={353} h={178} selected dark/>
    <ChartSheet x={72} y={266} w={289} h={196}/>
    <Trace points={[[391,157],[425,157],[425,86],[464,86]]} amount={reused} color={blue}/>
    <Trace points={[[360,363],[425,363],[425,413],[630,413],[630,324],[669,324]]} amount={story} color={blue}/>
    <Trace points={[[391,157],[425,157],[425,270],[669,270]]} amount={story} dashed color={ink}/>
    <Appear value={reused} x={460} y={54}><ReportSheet x={0} y={0} w={230}/></Appear>
    <Appear value={story} x={648} y={221}><StorySheet x={0} y={0} w={246}/></Appear>
    <Appear value={story} x={482} y={437}><Link2 x={0} y={0} width={17} height={17} stroke={ink}/><Label x={25} y={14} size={15}>One diagram · two placements</Label></Appear>
    {opening > .001 && <g opacity={opening}>
      <rect x={427} y={35} width={475} height={452} rx={8} fill={paper}/>
      <g transform={`translate(${474 - 18*opening} ${103 - 15*opening})`}>
        <Label x={0} y={0} size={16} color={muted}>STORY DETOUR</Label><StorySheet x={0} y={22} w={415} detour/>
        <Trace points={[[403,312],[403,336],[20,336],[20,307]]} amount={opening} color={ink} dashed/>
        <Label x={42} y={328} size={16}>Explore the evidence. Return to the story.</Label>
      </g>
    </g>}
  </>;
}

function UpdateScene({ t }: { t: number }) {
  const change = beat(t,.18,.39), a = beat(t,.46,.66), b = beat(t,.61,.83);
  const version = change > .04 ? 2 : 1;
  return <>
    <Person x={34} y={46} name="Second AI" active />
    <g transform="translate(35 112)"><path d="M0 0H167V85H27L11 100V85H0Z" stroke={ink} strokeWidth={1.35} fill={paper}/><text fontSize={18} fontWeight={650} fill={ink}><tspan x={12} y={28}>“Add a backup</tspan><tspan x={12} dy={24}>processor.”</tspan></text></g>
    <Trace points={[[205,151],[232,151],[232,107],[260,107]]} amount={beat(t,.03,.19)} color={blue}/>
    <Drawing x={257} y={23} w={624} h={231} revision={version} update={change} selected dark/>
    <g transform="translate(646 204)" opacity={beat(t,.28,.46)}><rect width={225} height={36} rx={3} fill={lime} stroke={ink}/><Check x={9} y={7} width={22} height={22} stroke={ink} strokeWidth={2}/><Label x={38} y={24} size={17}>v2 · backup added</Label></g>
    <Trace points={[[572,254],[572,288],[268,288],[268,321]]} amount={a} color={a > .8 ? "var(--primary-text)" : ink} width={3.2}/>
    <Trace points={[[572,254],[572,288],[698,288],[698,306]]} amount={b} color={b > .8 ? "var(--primary-text)" : ink} width={3.2}/>
    <ReportSheet x={52} y={319} w={380} revision={a>.7 ? 2 : 1} compact/>
    <StorySheet x={489} y={306} w={294} revision={b>.7 ? 2 : 1}/>
    <g opacity={beat(t,.74,.94)}><path d="M442 330v154" stroke={lime} strokeWidth={4} strokeLinecap="round"/><Label x={52} y={534} size={18} color="var(--primary-text)">Report figure ✓</Label><Label x={489} y={534} size={18} color="var(--primary-text)">Story scene ✓</Label><Label x={35} y={263} size={18}>Same asset.</Label><Label x={35} y={286} size={18}>New revision.</Label></g>
  </>;
}

function OwnScene({ t }: { t: number }) {
  const all = beat(t,.11,.54), synced = beat(t,.45,.8);
  return <>
    <g transform="translate(263 54)">
      <rect x={7} y={7} width={396} height={393} rx={7} fill={ink} opacity={.07}/>
      <rect width={396} height={393} rx={6} stroke={ink} strokeWidth={2} fill={paper}/><rect width={396} height={67} rx={6} fill={ink}/>
      <LockKeyhole x={16} y={20} width={29} height={29} stroke={lime}/><Label x={57} y={42} color={lime} size={27}>YOUR ATLAS</Label>
      <Drawing x={14} y={80} w={368} h={152} revision={2}/>
      <ChartSheet x={14} y={240} w={192} h={134}/>
      <g transform="translate(217 245)"><rect width={165} height={58} rx={3} stroke={ink} fill={paper}/><FileText x={10} y={14} width={26} height={26} stroke={ink}/><Label x={47} y={25} size={16}>Report</Label><Label x={47} y={45} color={muted} size={12}>Published</Label></g>
      <g transform="translate(217 312)"><rect width={165} height={59} rx={3} stroke={ink} fill={paper}/><Presentation x={10} y={14} width={26} height={26} stroke={ink}/><Label x={47} y={25} size={16}>Story</Label><Label x={47} y={45} color={muted} size={12}>Published</Label></g>
    </g>
    <Appear value={all} x={35} y={119}><Person x={0} y={0} name="AI 01"/><Label x={0} y={83} size={15} color={muted}>Draft and explore</Label></Appear>
    <Appear value={synced} x={35} y={314}><Person x={0} y={0} name="AI 02" active/><Label x={0} y={83} size={15} color={muted}>Improve the work</Label></Appear>
    <Trace points={[[185,144],[215,144],[215,190],[261,190]]} amount={all} color={blue}/>
    <Trace points={[[185,337],[212,337],[212,293],[261,293]]} amount={synced} color={ink}/>
    <Appear value={all} x={717} y={116}><Person x={0} y={0} name="You" human active/><Label x={0} y={82} size={15} color={muted}>Own the source</Label></Appear>
    <Appear value={synced} x={717} y={313}><Person x={0} y={0} name="Your team" human/><Label x={0} y={82} size={15} color={muted}>Use the work</Label></Appear>
    <Trace points={[[659,149],[689,149],[689,141],[713,141]]} amount={all}/>
    <Trace points={[[659,337],[689,337],[713,337]]} amount={synced} color={blue}/>
    <g transform="translate(266 477)" opacity={synced}><path d="M0 0H390" stroke={lime} strokeWidth={6} strokeLinecap="round"/><Label x={0} y={30} size={26}>The knowledge stays yours.</Label></g>
  </>;
}

export function WorkflowFilmArt({ chapter, progress }: { chapter: 0 | 1 | 2 | 3 | 4; progress: number }) {
  const grid = useId();
  const wash = useId();
  const t = clamp(progress);
  return <svg className="workflow-film-drawing" viewBox="0 0 920 540" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" style={{ display: "block", width: "100%", height: "auto", overflow: "hidden", fontFamily: "var(--site-display), sans-serif" }}>
    <defs><pattern id={grid} width={24} height={24} patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke={ink} strokeOpacity={.052} strokeWidth={.75}/></pattern><radialGradient id={wash} cx="48%" cy="50%" r="68%"><stop stopColor={lime} stopOpacity={.075}/><stop offset="100%" stopColor={lime} stopOpacity={0}/></radialGradient></defs>
    <rect width={920} height={540} fill={`url(#${grid})`}/><rect width={920} height={540} fill={`url(#${wash})`}/>
    <path d="M12 31V12h19m858 0h19v19m0 477v20h-19m-858 0H12v-20" fill="none" stroke={ink} strokeOpacity={.3} strokeWidth={1.3}/>
    {chapter === 0 ? <CreateScene t={t}/> : chapter === 1 ? <PublishScene t={t}/> : chapter === 2 ? <ReuseScene t={t}/> : chapter === 3 ? <UpdateScene t={t}/> : <OwnScene t={t}/>}
  </svg>;
}
