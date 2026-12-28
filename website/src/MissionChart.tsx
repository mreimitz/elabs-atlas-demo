import { useState } from "react";
import { Check, ChevronDown, FlaskConical } from "lucide-react";
import "./mission-chart.css";

export type MissionRevision = 1 | 2;
export const temperatures = [-15, -5, 5, 15, 25];
export const exposures = [.5, 1, 2, 4, 8, 12];
export const thermalRuns = [
  [101, 109, 118, 118, 107, 98],
  [105, 112, 119, 119, 110, 97],
  [108, 113, 120, 117, 108, 95],
  [103, 110, 119, 111, 102, 93],
  [98, 104, 116, 104, 98, 90],
];
export const passMark = 114;

function heatBand(value: number) {
  if (value === 120) return 5;
  if (value >= 117) return 4;
  if (value >= passMark) return 3;
  if (value >= 108) return 2;
  if (value >= 99) return 1;
  return 0;
}

/** All previews read the same source revision. The last row arrives in v2. */
export function ThermalChart({ revision, variant = "full", interactive = variant === "full" }: { revision: MissionRevision; variant?: "full" | "embedded"; interactive?: boolean }) {
  const [selected, setSelected] = useState(2);
  const compact = variant === "embedded";
  const tested = revision === 1 ? 4 : 5;
  const selectedExposure = compact ? 2 : selected;
  const passed = thermalRuns.slice(0, tested).filter(row => row[selectedExposure] >= passMark).length;
  const label = `${exposures[selectedExposure]} s`;
  return <div className="thermal-chart" data-variant={variant} data-revision={revision}>
    {!compact && <header className="thermal-header">
      <div><p className="thermal-kicker"><FlaskConical size={16} /> First Light · Camera qualification</p><h3>Find the right exposure.</h3><p>Usable science frames out of 120 per run</p></div>
      <div className="thermal-result"><strong>{label}</strong><span>{passed}/{tested} tested temperatures pass</span></div>
    </header>}
    {compact && <div className="thermal-embed-heading"><strong>Thermal qualification</strong><span>v{revision} · {passed}/{tested} pass at 2 s</span></div>}
    <div className="thermal-table-wrap">
      <table className="thermal-matrix" aria-label={`Thermal qualification heat map, revision ${revision}`}>
        <caption className="thermal-visually-hidden">Usable camera frames out of 120. Pass mark is 114. {revision === 1 ? "The 25 degree Celsius test is pending." : "All 30 runs are recorded."}</caption>
        <thead><tr><th scope="col">°C / s</th>{exposures.map((exposure, index) => <th key={exposure} scope="col" data-selected={selectedExposure === index}>
          {interactive ? <button type="button" onClick={() => setSelected(index)} aria-pressed={selectedExposure === index} aria-label={`Inspect ${exposure} second exposure`} className="thermal-exposure focus-ring">{exposure}{selectedExposure === index && <ChevronDown size={12} aria-hidden="true" />}</button> : <span>{exposure}</span>}
        </th>)}</tr></thead>
        <tbody>{temperatures.map((temperature, row) => <tr key={temperature} data-new-row={revision === 2 && row === 4}>
          <th scope="row">{temperature > 0 ? `+${temperature}` : String(temperature).replace("-", "−")}</th>
          {thermalRuns[row].map((count, col) => row === 4 && revision === 1
            ? <td key={col} data-pending="true" data-selected={selectedExposure === col} aria-label={`${temperature} degrees Celsius, ${exposures[col]} seconds, pending`}>–</td>
            : <td key={col} data-band={heatBand(count)} data-pass={count >= passMark} data-selected={selectedExposure === col} title={`${temperature}°C · ${exposures[col]} s · ${count}/120 · ${count >= passMark ? "Pass" : "Below threshold"}`}>
              {count}{!compact && count >= passMark && <Check className="thermal-cell-check" size={12} aria-hidden="true" />}<span className="thermal-visually-hidden"> {count >= passMark ? "pass" : "below threshold"}</span>
            </td>)}
        </tr>)}</tbody>
      </table>
    </div>
    {!compact && <div className="thermal-legend"><div className="thermal-scale"><span>90</span><i data-band="0"/><i data-band="1"/><i data-band="2"/><i data-band="3"/><i data-band="4"/><i data-band="5"/><span>120</span></div><span><Check size={14}/> Pass ≥114 frames</span>{revision === 1 && <span>– Pending test</span>}</div>}
    <p className="thermal-insight" aria-live={interactive ? "polite" : undefined}>{revision === 1 ? (passed === tested ? `${label} passes all four completed tests. Await the final +25°C run.` : `${label} passes ${passed} of four completed tests. The +25°C run is pending.`) : (passed === 5 ? `${label} passes across the entire tested temperature range.` : `${label} falls short at ${tested - passed} of five temperatures.`)}</p>
  </div>;
}
