import { useEffect, useId, useState } from "react";
import { ArrowDownToLine, ArrowUpRight, Check, Copy, Maximize2 } from "lucide-react";
import { Button, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@elabs-ai/components-ui";
import "./chart-gallery.css";
import { BASE } from "./base";

type ChartExample = {
  id: string;
  form: string;
  group: string;
  label: string;
  title: string;
  description: string;
  insight: string;
  theme: string;
  library?: boolean;
  development?: boolean;
};

// Native ChartSheet captures from the pinned Atlas release. The component-only
// map preview and development chart sheets are marked separately.
const examples: ChartExample[] = [
  {"id": "checkout-replay", "form": "line", "group": "Trends", "label": "Line", "title": "Backup routing absorbed the checkout incident.", "description": "Successful checkouts out of 1,000 replayed requests, before and after adding backup routing.", "insight": "During the replay the backup path maintained at least 980 accepted checkouts, while the primary-only path fell to 903.", "theme": "light"},
  {"id": "area", "form": "area", "group": "Trends", "label": "Area", "title": "Subscriptions compound over the first year.", "description": "Active paid subscriptions at month end, in thousands.", "insight": "By December, the fictional service reaches 64,000 paid subscribers.", "theme": "dark"},
  {"id": "stacked-area", "form": "stacked-area", "group": "Trends", "label": "Stacked area", "title": "Clean generation takes a larger share.", "description": "Electricity generation by source, GWh per month.", "insight": "Solar rises from 4 to 42 GWh while gas output falls.", "theme": "dark"},
  {"id": "stream", "form": "stream", "group": "Trends", "label": "Stream", "title": "How the festival finds its audience.", "description": "Ticket bookings by programme, weeks 1–8.", "insight": "Booking rhythms reveal how music, cinema and workshops peak at different times.", "theme": "dark"},
  {"id": "columns", "form": "columns", "group": "Trends", "label": "Columns", "title": "The repair line builds momentum.", "description": "Devices refurbished and returned to service, monthly.", "insight": "The operation scales from 22 to 94 devices per month as stations standardize.", "theme": "light"},
  {"id": "rank-over-time", "form": "rank-over-time", "group": "Trends", "label": "Ranking over time", "title": "Mobility choices change as the network grows.", "description": "Daily rides per 1,000 residents across five mobility modes (ranking by ridership).", "insight": "Rail becomes the most-used mode after new stops open.", "theme": "dark"},
  {"id": "calendar", "form": "calendar", "group": "Patterns", "label": "Calendar", "title": "Demand arrives in pulses.", "description": "Daily public library visits, January–March 2026.", "insight": "Weekday peaks and weekend floors guide staffing and opening hours.", "theme": "dark"},
  {"id": "candlestick", "form": "candlestick", "group": "Trends", "label": "Candlestick", "title": "Price volatility settles after a volatile August.", "description": "Daily fictional market replay: open, high, low and close.", "insight": "The candles expose the intraday range, rather than hiding it in closing prices.", "theme": "dark"},
  {"id": "bars", "form": "bars", "group": "Comparisons", "label": "Bars", "title": "Where did the response team spend its time?", "description": "Hours by workstream after a fictional service incident.", "insight": "Investigation consumed 28 hours; communication and review together took 19.", "theme": "light"},
  {"id": "ranked-bars", "form": "ranked-bars", "group": "Comparisons", "label": "Ranked bars", "title": "The regions with the clearest expansion opportunity.", "description": "Verified requests from underserved districts.", "insight": "Demand is concentrated in three districts, helping allocate the next pilot.", "theme": "dark"},
  {"id": "grouped-bars", "form": "grouped-bars", "group": "Comparisons", "label": "Grouped bars", "title": "Pilot performance differs by location.", "description": "Orders processed per station per shift, old and new workflow.", "insight": "Station C sees the largest absolute gain after redesign.", "theme": "dark"},
  {"id": "stacked-bars", "form": "stacked-bars", "group": "Comparisons", "label": "Stacked bars", "title": "Which projects consume capacity?", "description": "Allocated engineer-days by quarter and project.", "insight": "Platform work absorbs a rising portion of engineering capacity.", "theme": "dark"},
  {"id": "radar", "form": "radar", "group": "Comparisons", "label": "Radar", "title": "A balanced service redesign.", "description": "Customer journey scores before and after a fictional redesign, out of 100.", "insight": "The new design improves clarity and accessibility most; discovery is the next focus.", "theme": "dark"},
  {"id": "two-point-rows", "form": "two-point-rows", "group": "Targets", "label": "Two-point rows", "title": "Hospital wait times improve by department.", "description": "Median minutes before and after a flow redesign.", "insight": "Imaging drops 24 minutes; pharmacy improves by just seven.", "theme": "light"},
  {"id": "bars-against-reference", "form": "bars-against-reference", "group": "Targets", "label": "Bars against target", "title": "Three vendors miss the shipping promise.", "description": "On-time fulfilment rate, against the 95% service target.", "insight": "Vendor F is the largest gap to target at 86%.", "theme": "dark"},
  {"id": "area-against-threshold", "form": "area-against-threshold", "group": "Targets", "label": "Area against threshold", "title": "Cooling demand exceeds the safe envelope.", "description": "Hourly power drawn by a fictional data centre cooling system.", "insight": "Midday peaks exceed the 72 kW threshold for two observed samples.", "theme": "dark"},
  {"id": "pie", "form": "pie", "group": "Composition", "label": "Pie", "title": "Where product investment is directed.", "description": "Allocation of a £4 million fictional annual product budget.", "insight": "Core platform and growth account for 68% of planned investment.", "theme": "dark"},
  {"id": "donut", "form": "donut", "group": "Composition", "label": "Donut", "title": "Where service capacity is committed.", "description": "Allocation of 240 planned technician hours in a fictional field-service team.", "insight": "Planned maintenance accounts for half of available hours.", "theme": "dark", "development": true},
  {"id": "treemap", "form": "treemap", "group": "Composition", "label": "Treemap", "title": "The largest cost areas in a cloud estate.", "description": "Monthly spend by service, in thousands of euros.", "insight": "Compute and data storage are the largest cost levers.", "theme": "dark"},
  {"id": "unit-chart", "form": "unit-chart", "group": "Composition", "label": "Unit chart", "title": "Every returned device gets a second-life decision.", "description": "Outcome of 100 returned devices in the fictional pilot.", "insight": "64 repaired plus 23 refurbished leaves only 13 for recycling.", "theme": "dark"},
  {"id": "waterfall", "form": "waterfall", "group": "Composition", "label": "Waterfall", "title": "A more efficient delivery route saves 27 minutes.", "description": "Minutes added or removed from the original 94-minute route.", "insight": "The largest change is consolidating pickup stops, saving 18 minutes.", "theme": "dark"},
  {"id": "histogram", "form": "histogram", "group": "Distributions", "label": "Histogram", "title": "A few long waits influence the average.", "description": "Distribution of 50 support response times, in minutes.", "insight": "A histogram exposes the slow tail hidden by a single average.", "theme": "light"},
  {"id": "box", "form": "box", "group": "Distributions", "label": "Box plot", "title": "Cycle time varies more at one production line.", "description": "Twelve readings from three lines, minutes per operation.", "insight": "Line C varies more than A and B, prompting targeted investigation.", "theme": "dark"},
  {"id": "strip", "form": "strip", "group": "Distributions", "label": "Strip plot", "title": "Test every prototype instead of choosing by average.", "description": "Range-test endurance from ten trials for each design.", "insight": "Prototype B is faster on average, but A shows tighter results.", "theme": "dark"},
  {"id": "scatter", "form": "scatter", "group": "Distributions", "label": "Scatter", "title": "Bandwidth and latency trade off under load.", "description": "Three fictional environments at 12 concurrent request levels.", "insight": "A scatter reveals which deployments retain low latency as bandwidth rises.", "theme": "dark"},
  {"id": "heat-grid", "form": "heat-grid", "group": "Patterns", "label": "Heat grid", "title": "Facilities demand peaks in the afternoon.", "description": "Simulated data-centre electricity load by weekday and time.", "insight": "The Friday afternoon peak is the first opportunity for load shifting.", "theme": "dark"},
  {"id": "funnel", "form": "funnel", "group": "Composition", "label": "Funnel", "title": "Where do applicants drop out?", "description": "Fictional skills programme applicants through its admissions flow.", "insight": "Only 43% of submitted applications become funded places; investigate the interview stage.", "theme": "dark"},
  {"id": "filled-map", "form": "filled-map", "group": "Patterns", "label": "Filled map", "title": "Where the next charging network might grow.", "description": "Fictional charging stations per 100,000 residents, contiguous U.S. states.", "insight": "A regional choropleth helps see uneven coverage; normalized fictional values are per 100,000 residents.", "theme": "dark", "library": true},
  {"id": "card-target-bullet", "form": "target-bullet", "group": "Key figures", "label": "Target card", "title": "Are we on target?", "description": "Am I on target?", "insight": "The measure, comparison and accompanying context are computed from the chart source.", "theme": "light"},
  {"id": "card-multi-baseline", "form": "multi-baseline", "group": "Key figures", "label": "Baselines card", "title": "Compared to what?", "description": "Compared to what?", "insight": "The measure, comparison and accompanying context are computed from the chart source.", "theme": "dark"},
  {"id": "card-pace", "form": "pace", "group": "Key figures", "label": "Pace card", "title": "Will we make it by the end of the quarter?", "description": "Will I make it by period end?", "insight": "The measure, comparison and accompanying context are computed from the chart source.", "theme": "light"},
  {"id": "card-status-threshold", "form": "status-threshold", "group": "Key figures", "label": "Status card", "title": "Should we act?", "description": "Should I act?", "insight": "The measure, comparison and accompanying context are computed from the chart source.", "theme": "dark"},
  {"id": "card-streak", "form": "streak", "group": "Key figures", "label": "Streak card", "title": "How reliable is it?", "description": "How reliable is it?", "insight": "The measure, comparison and accompanying context are computed from the chart source.", "theme": "light"},
  {"id": "card-forecast", "form": "forecast", "group": "Key figures", "label": "Forecast card", "title": "Where will we land?", "description": "Where will I land?", "insight": "The measure, comparison and accompanying context are computed from the chart source.", "theme": "dark"},
  {"id": "card-trend-reference", "form": "trend-reference", "group": "Key figures", "label": "Trend card", "title": "Better or worse than normal?", "description": "Better or worse than normal?", "insight": "The measure, comparison and accompanying context are computed from the chart source.", "theme": "light"},
  {"id": "card-composition", "form": "composition", "group": "Key figures", "label": "Composition card", "title": "What is it made of?", "description": "What is it made of?", "insight": "The measure, comparison and accompanying context are computed from the chart source.", "theme": "dark"},
  {"id": "card-movers", "form": "movers", "group": "Key figures", "label": "Movers card", "title": "What changed most?", "description": "What changed most?", "insight": "The measure, comparison and accompanying context are computed from the chart source.", "theme": "light"},
  {"id": "card-distribution", "form": "distribution", "group": "Key figures", "label": "Distribution card", "title": "Is it consistent?", "description": "Is it consistent?", "insight": "The measure, comparison and accompanying context are computed from the chart source.", "theme": "dark"},
  {"id": "card-ratio-unit", "form": "ratio-unit", "group": "Key figures", "label": "Ratio card", "title": "How big is it in human terms?", "description": "How big is it in human terms?", "insight": "The measure, comparison and accompanying context are computed from the chart source.", "theme": "light"},
  {"id": "card-hero-satellites", "form": "hero-satellites", "group": "Key figures", "label": "Headline card", "title": "What is the headline?", "description": "What is the headline?", "insight": "The measure, comparison and accompanying context are computed from the chart source.", "theme": "dark"},
  {"id": "dev-flow", "form": "flow", "group": "Networks & flows", "label": "Flow between stages", "title": "Four in ten visits reached the checkout, and most of those were delivered", "description": "Visits from the website and the app, and where they went, in one month.", "insight": "Show the destination of paid orders: 870 payments from 1,000 checkout visits and 820 fulfilled deliveries.", "theme": "dark", "development": true},
  {"id": "dev-network", "form": "network", "group": "Networks & flows", "label": "Network", "title": "Product and engineering share the most projects", "description": "Pairs of teams and the projects they shared this year.", "insight": "Relationships between teams become visible by the number of projects they share.", "theme": "dark", "development": true},
  {"id": "dev-driver-tree", "form": "driver-tree", "group": "Networks & flows", "label": "Driver tree", "title": "Profit rose 40 % since 2024, carried by more orders", "description": "Profit and what makes it, per year, 2024 to 2026.", "insight": "See profit as a calculation tree and isolate the driver that contributes the most to its change.", "theme": "dark", "development": true},
  {"id": "dev-tree", "form": "tree", "group": "Networks & flows", "label": "Tree", "title": "Operations is the largest unit, with 50 of 120 people", "description": "The company's units, what each is part of, and how many people work there.", "insight": "Make the reporting hierarchy and head count legible, including the 50 people in operations.", "theme": "dark", "development": true},
  {"id": "dev-scale", "form": "scale", "group": "Targets", "label": "Scale", "title": "Nothing stops at 100 %, but every unit above it is billed", "description": "Storage used, as a share of the plan.", "insight": "Label the included storage allowance, billed overage, warning range and upload limit so policy is visible in one chart.", "theme": "dark", "development": true},
  {"id": "dev-table-with-small-charts", "form": "table-with-small-charts", "group": "Comparisons", "label": "Table with small charts", "title": "South is the one region that fell since January", "description": "Share of orders delivered on time, per region, January to June 2026.", "insight": "Sort regions by June performance, compare their half-year trends and pinpoint the one region falling.", "theme": "dark", "development": true},
  {"id": "dev-key-figure", "form": "key-figure", "group": "Key figures", "label": "Key figure tiles", "title": "Three service teams resolved more requests this month.", "description": "Resolved requests across four teams, compared with the previous month.", "insight": "Customer care leads in resolved volume; technical support is the only team to resolve fewer requests.", "theme": "dark", "development": true},
];

const groups = ["Trends", "Comparisons", "Targets", "Composition", "Distributions", "Patterns", "Networks & flows", "Key figures"];
const base = `${BASE}assets/gallery/charts`;
const image = (id: string) => `${base}/${id}.webp`;
const sourceFile = (example: ChartExample) => `${base}/${example.id}.${example.library ? "txt" : "yaml"}`;

/** A visual chart-form explorer backed by actual offline chart captures and their editable sources. */
export function ChartGallery() {
  const headingId = useId();
  const [group, setGroup] = useState("Trends");
  const [selectedId, setSelectedId] = useState("stacked-area");
  const [status, setStatus] = useState("");
  const [manualPrompt, setManualPrompt] = useState("");
  const [copying, setCopying] = useState(false);
  const selected = examples.find((item) => item.id === selectedId) ?? examples[0];
  const groupExamples = examples.filter((item) => item.group === group);

  useEffect(() => {
    // Warm this small collection so switching forms does not flash an empty plot.
    for (const item of examples.filter((example) => example.group === group)) {
      const preview = new Image();
      preview.src = image(item.id);
    }
  }, [group]);

  const select = (item: ChartExample) => {
    setSelectedId(item.id);
    setManualPrompt("");
    setStatus("");
  };
  const selectGroup = (next: string) => {
    if (next === group) return;
    setGroup(next);
    const first = examples.find((item) => item.group === next);
    if (first) select(first);
  };

  const copyPrompt = async () => {
    setCopying(true);
    setStatus("");
    try {
      const response = await fetch(sourceFile(selected));
      if (!response.ok) throw new Error("Example source unavailable");
      const source = await response.text();
      const prompt = selected.library ? source : `${selected.development ? "Use a development build of Atlas that supports this chart form. " : ""}Create a native standalone Atlas chart in my Personal workspace using the following chart-format v1 YAML. Preserve the fictional dataset, chart form, encoding and supplied narrative. Check the source, save the chart as its own reusable asset, and return its link.\n\n${source}`;
      try {
        await navigator.clipboard.writeText(prompt);
        setManualPrompt("");
        setStatus("Build prompt copied");
      } catch {
        setManualPrompt(prompt);
        setStatus("Select and copy the prompt below.");
      }
    } catch {
      setStatus("The source could not load. Try the source link below.");
    } finally {
      setCopying(false);
    }
  };

  return <section className="chart-gallery" aria-labelledby={headingId}>
    <div className="chart-gallery-intro">
      <div>
        <p className="chart-gallery-overline">Atlas charts · Form explorer</p>
        <h2 id={headingId}>Find the shape<br />of your answer.</h2>
      </div>
      <div><p>From a quick comparison to a deep exploration, choose how your data tells its story. Every example has a concrete question and a copyable build prompt.</p><p className="chart-gallery-count"><strong>{examples.length}</strong> examples across {groups.length} questions</p></div>
    </div>
    <div className="chart-gallery-groups" aria-label="Chart questions">
      {groups.map((item) => <Button key={item} variant={group === item ? "default" : "outline"} size="sm" aria-pressed={group === item} onClick={() => selectGroup(item)}>{item}<span className="chart-gallery-group-count">{examples.filter((example) => example.group === item).length}</span></Button>)}
    </div>
    <div className="chart-gallery-feature">
      <div className="chart-gallery-art" data-theme={selected.theme}>
        <img key={selected.id} src={image(selected.id)} alt={`${selected.label} chart. ${selected.title} ${selected.insight}`} decoding="async" />
        <Dialog>
          <DialogTrigger asChild><Button variant="secondary" size="icon" className="chart-gallery-expand" aria-label={`Enlarge ${selected.label} chart`}><Maximize2 size={17}/></Button></DialogTrigger>
          <DialogContent className="chart-gallery-dialog"><DialogHeader><DialogTitle>{selected.title}</DialogTitle><DialogDescription>{selected.description}</DialogDescription></DialogHeader><img src={image(selected.id)} alt={`${selected.label} chart. ${selected.insight}`} className="chart-gallery-full-image"/></DialogContent>
        </Dialog>
      </div>
      <div className="chart-gallery-detail" aria-live="polite">
        <div className="chart-gallery-type"><span className="chart-gallery-dot" />{selected.label}<span className="chart-gallery-tag">{selected.development ? "Development preview" : selected.library ? "Component design preview" : "Native Atlas rendering"}</span></div>
        <h3>{selected.title}</h3>
        <p>{selected.description}</p>
        <div className="chart-gallery-insight"><span>Why it matters</span><p>{selected.insight}</p></div>
        <div className="chart-gallery-actions">
          <Button onClick={copyPrompt} disabled={copying}>{status === "Build prompt copied" ? <Check size={17} /> : <Copy size={17} />}{copying ? "Preparing…" : status === "Build prompt copied" ? "Copied" : "Copy build prompt"}</Button>
          <a href={sourceFile(selected)} download><ArrowDownToLine size={17}/>{selected.library ? "Download prompt" : "Download chart source"}</a>
        </div>
        <p className="chart-gallery-copy-status" role="status">{status}</p>
        {manualPrompt && <textarea className="chart-gallery-manual-prompt" readOnly value={manualPrompt} aria-label="Chart build prompt" onFocus={(event) => event.currentTarget.select()} />}
        {selected.library && <p className="chart-gallery-availability">This uses the Elabs chart library. Standalone drawing in Atlas release candidate 5 was not verified for this form.</p>}
        {selected.development && <p className="chart-gallery-availability">Rendered by the current Atlas development implementation. This form requires a compatible development build.</p>}
      </div>
    </div>
    <div className="chart-gallery-form-heading"><h3>Explore {group.toLowerCase()}</h3><span>{groupExamples.length} forms</span></div>
    <div className="chart-gallery-forms" role="group" aria-label={`Choose a ${group.toLowerCase()} chart example`}>
      {groupExamples.map((item) => <button type="button" key={item.id} className="chart-gallery-choice" aria-pressed={selected.id === item.id} onClick={() => select(item)} aria-label={`Preview ${item.label} — ${item.title}`}><span className="chart-gallery-thumb" data-theme={item.theme}><img src={`${base}/${item.id}-thumb.webp`} alt="" loading="lazy" decoding="async" /></span><span className="chart-gallery-choice-title">{item.label}<ArrowUpRight size={14} aria-hidden="true" /></span><span className="chart-gallery-choice-desc">{item.title}</span>{item.development && <span className="chart-gallery-dev-label">Development preview</span>}</button>)}
    </div>
    <p className="chart-gallery-provenance">Fictional sample data. Native chart sheets rendered offline from the pinned Atlas release with the Elabs design system. Component-only and development previews are identified separately. Each downloadable YAML source passed validation against the Atlas implementation that rendered its preview.</p>
  </section>;
}
