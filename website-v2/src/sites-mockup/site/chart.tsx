/**
 * The shared chart "Passengers by quarter", drawn with the Elabs chart components. It is loaded
 * on its own, after the page, because the chart library is the heaviest part of a site.
 *
 * Form: stacked columns (two series over time, and the total matters). Night trains are the
 * brand series at the baseline so their growth reads against a flat floor; totals sit on the
 * caps; a legend names the two series; the frame adds the table view.
 */
import { Bar, BarChart, BarXAxis, ChartFrame, ChartTooltip, Grid, YAxis } from "@elabs-ai/components-charts";
import { CHART_LATEST, CHART_SOURCE, CHART_VERSIONS } from "../data";
import { FULL_DENSITY, LEGEND_ROW, NARROW_CHART, useWidth } from "./chart-kit";

const COLUMNS = [
  { key: "quarter", header: "Quarter" },
  { key: "Night trains", header: "Night trains, millions" },
  { key: "Day trains", header: "Day trains, millions" },
];

export default function PassengersChart({ version, plotHeight = 300 }: { version: number; plotHeight?: number }) {
  const chart = CHART_VERSIONS[version] ?? CHART_VERSIONS[CHART_LATEST]!;
  const first = chart.rows[0]!;
  const last = chart.rows[chart.rows.length - 1]!;
  const total = (row: typeof last) => (row["Day trains"] + row["Night trains"]).toFixed(2);
  const [root, width] = useWidth();
  const narrow = width > 0 && width < NARROW_CHART;
  return (
    <div ref={root}>
      <ChartFrame
        title={chart.title}
        description={chart.description}
        source={CHART_SOURCE}
        data={chart.rows}
        columns={COLUMNS}
        plotHeight={narrow ? Math.min(plotHeight, 240) : plotHeight}
        density={FULL_DENSITY}
      >
        <BarChart
          data={chart.rows}
          xDataKey="quarter"
          stacked
          stackGap={2}
          showTotals={!narrow}
          barWidth={narrow ? 14 : 24}
          legend={LEGEND_ROW}
          accessibleLabel={chart.title}
          accessibleDescription={`Stacked columns of day and night train passengers per quarter, in millions. ${first.quarter}: ${total(first)} million in total, of which ${first["Night trains"]} million on night trains. ${last.quarter}: ${total(last)} million in total, of which ${last["Night trains"]} million on night trains.`}
        >
          <Grid horizontal />
          <Bar dataKey="Night trains" fill="var(--chart-1)" lineCap="butt" />
          <Bar dataKey="Day trains" fill="var(--chart-2)" lineCap="butt" />
          <BarXAxis />
          <YAxis />
          <ChartTooltip />
        </BarChart>
      </ChartFrame>
    </div>
  );
}
