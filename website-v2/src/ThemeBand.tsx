import { useState, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { links } from "./content";

/**
 * Each accent carries the roles a theme needs: the fill, the ink on that fill, and rungs that stay
 * readable as text on paper and on charcoal. Lime is the default.
 */
const accents = [
  { id: "lime", name: "Lime", fill: "#D6EE54", hex: "#D6EE54", ink: "#1E1D24", paper: "oklch(0.44 0.14 116.5)", dark: "#D6EE54" },
  { id: "powder-blue", name: "Powder blue", fill: "oklch(0.76 0.075 241.8)", hex: "#86B8DD", ink: "#1E1D24", paper: "oklch(0.45 0.09 241.8)", dark: "oklch(0.8 0.075 241.8)" },
  { id: "forest", name: "Muted forest", fill: "oklch(0.48 0.075 155)", hex: "#386A4B", ink: "#FFFFFF", paper: "oklch(0.42 0.075 155)", dark: "oklch(0.78 0.08 155)" },
  { id: "amber", name: "Signal amber", fill: "oklch(0.79 0.155 70)", hex: "#F9A733", ink: "#1E1D24", paper: "oklch(0.47 0.11 60)", dark: "oklch(0.82 0.15 72)" },
] as const;

const ink = "var(--foreground)";
const line = "var(--border-strong)";
const fill = "var(--demo-fill)";
const onFill = "var(--demo-ink)";
const onPaper = "var(--demo-paper)";
const onDark = "var(--demo-dark)";

function SlideArt() {
  return <svg viewBox="0 0 320 180" aria-hidden="true">
    <rect width="320" height="180" fill="var(--sidebar)" />
    <rect x="20" y="22" width="44" height="5" fill={onDark} />
    <text x="20" y="84" fontSize="50" fontWeight="760" letterSpacing="-2" fill={onDark}>2s</text>
    <text x="20" y="110" fontSize="17" fontWeight="700" fill="white">Ready for first light</text>
    <text x="20" y="130" fontSize="11" fill="white" opacity=".78">Five of five temperatures passed</text>
    <g transform="translate(212 50)" fill={onDark}>
      <path d={[0, 1, 2, 3, 4].map(row => `M22 ${row * 17}h19v14h-19z`).join("")} />
      <path opacity=".34" d={[0, 1, 2, 3, 4].flatMap(row => [0, 44, 66].map(x => `M${x} ${row * 17}h19v14h-19z`)).join("")} />
    </g>
    <path d="M20 156H300" stroke="white" strokeOpacity=".25" />
  </svg>;
}

function DocumentArt() {
  return <svg viewBox="0 0 320 180" aria-hidden="true">
    <rect width="320" height="180" fill="var(--muted)" />
    <path d="M64 14H256V180H64Z" fill="var(--card)" stroke={line} strokeOpacity=".5" />
    <rect x="80" y="28" width="30" height="4" fill={fill} />
    <text x="80" y="52" fontSize="15" fontWeight="720" fill={ink}>Readiness report</text>
    <text x="80" y="70" fontSize="10" fontWeight="650" fill={onPaper}>Operating recommendation</text>
    <path d="M80 82H240M80 90H226M80 98H234" stroke={ink} strokeOpacity=".3" strokeWidth="2.4" />
    <rect x="80" y="110" width="160" height="17" fill={fill} />
    <text x="87" y="122" fontSize="9.5" fontWeight="650" fill={onFill}>Exposure</text><text x="192" y="122" fontSize="9.5" fontWeight="650" fill={onFill}>Result</text>
    <g fontSize="9.5" fill={ink}><text x="87" y="141">2 seconds</text><text x="192" y="141">5 / 5</text><text x="87" y="159">4 seconds</text><text x="192" y="159">3 / 5</text></g>
    <path d="M80 147H240M80 165H240" stroke={line} strokeOpacity=".5" />
  </svg>;
}

function DiagramArt() {
  return <svg viewBox="0 0 320 180" aria-hidden="true">
    <rect width="320" height="180" fill="var(--card)" />
    <rect x="112" y="24" width="98" height="132" rx="4" fill="none" stroke={onPaper} strokeDasharray="5 4" />
    <text x="122" y="41" fontSize="9.5" fontWeight="650" fill={onPaper}>Processing</text>
    <g fill="none" stroke={ink} strokeWidth="1.3"><path d="M86 90H100V68H121M161 82V108M201 122H216V90H232" /></g>
    <g fill={ink}><path d="M121 68l-7-3.5v7ZM161 109l-3.5-7h7ZM233 90l-7-3.5v7Z" /></g>
    <g stroke={ink} strokeOpacity=".7"><rect x="16" y="74" width="70" height="32" rx="3" fill="var(--card)" /><rect x="122" y="52" width="78" height="30" rx="3" fill="var(--card)" /><rect x="122" y="109" width="78" height="30" rx="3" fill={fill} /><rect x="234" y="74" width="70" height="32" rx="3" fill="var(--card)" /></g>
    <g fontSize="11.5" fontWeight="640" textAnchor="middle"><text x="51" y="94" fill={ink}>Capture</text><text x="161" y="71" fill={ink}>Calibrate</text><text x="161" y="128" fill={onFill}>Validate</text><text x="269" y="94" fill={ink}>Publish</text></g>
  </svg>;
}

function IllustrationArt() {
  const plate = "M0 30 70 0 140 30 70 60Z";
  return <svg viewBox="0 0 320 180" aria-hidden="true">
    <rect width="320" height="180" fill="var(--muted)" />
    <g transform="translate(66 14)" stroke={ink} strokeWidth="1.2" strokeLinejoin="round">
      <path d="M0 30V122M140 30V122M70 60V152" strokeOpacity=".35" strokeDasharray="4 4" fill="none" />
      <g transform="translate(0 86)"><path d="M0 30v8l70 30 70-30v-8" fill="var(--card)" /><path d={plate} fill="var(--card)" /><path d="M35 30 70 15l35 15-35 15Z" fill={ink} fillOpacity=".08" /></g>
      <g transform="translate(0 44)"><path d="M0 30v8l70 30 70-30v-8" fill={fill} /><path d={plate} fill={fill} /></g>
      <g><path d="M0 30v8l70 30 70-30v-8" fill="var(--card)" /><path d={plate} fill="var(--card)" /><ellipse cx="70" cy="30" rx="30" ry="13" fill="none" /><ellipse cx="70" cy="30" rx="20" ry="8" fill="none" /></g>
    </g>
    <g stroke={ink} strokeOpacity=".55"><path d="M206 48H232M206 92H232M206 134H232" /></g>
    <g fontSize="11" fontWeight="620" fill={ink}><text x="238" y="52">Lens</text><text x="238" y="96" fill={onPaper}>Detector</text><text x="238" y="138">Processor</text></g>
  </svg>;
}

const previews = [
  { name: "Slide", Art: SlideArt },
  { name: "Document", Art: DocumentArt },
  { name: "Diagram", Art: DiagramArt },
  { name: "Illustration", Art: IllustrationArt },
];

export function ThemeBand() {
  const [selected, setSelected] = useState<string>(accents[0].id);
  const accent = accents.find(item => item.id === selected) ?? accents[0];
  const roles = { "--demo-fill": accent.fill, "--demo-ink": accent.ink, "--demo-paper": accent.paper, "--demo-dark": accent.dark } as CSSProperties;
  return <section id="themes" className="theme-band" aria-labelledby="theme-heading">
    <div className="page-width theme-inner">
      <div className="theme-copy">
        <p className="section-index">04 / THEMING</p>
        <h2 id="theme-heading">One organization theme across every Atlas asset</h2>
        <p>Set colors, typography and visual identity once. Slides, documents, diagrams and illustrations follow your organization's design.</p>
        <fieldset className="theme-swatches">
          <legend>Try an accent</legend>
          <div className="theme-token-bar">
            {accents.map(item => <label key={item.id}>
              <input type="radio" name="theme-accent" value={item.id} checked={item.id === selected} onChange={() => setSelected(item.id)} />
              <span className="theme-swatch">
                <span className="theme-swatch-chip" style={{ background: item.fill }} aria-hidden="true" />
                {item.name}
              </span>
            </label>)}
          </div>
          <p className="theme-token-readout"><span>--atlas-accent:</span> {accent.hex}</p>
        </fieldset>
        <a className="evidence-link" href={`${links.examples}?example=repair-theme`}>See the actual Atlas theme editor <ArrowUpRight size={14} /></a>
      </div>
      <figure className="theme-demo" style={roles} data-accent={accent.id}>
        <div className="theme-previews" role="img" aria-label={`Slide, document, diagram and illustration with the ${accent.name.toLowerCase()} accent`}>
          {previews.map(({ name, Art }) => <div className="theme-preview" key={name}><Art /><span>{name}</span></div>)}
        </div>
        <figcaption>Website demonstration of an organization theme.</figcaption>
      </figure>
    </div>
  </section>;
}
