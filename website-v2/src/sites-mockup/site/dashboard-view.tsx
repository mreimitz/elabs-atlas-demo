/**
 * The body of the dashboard layout: a row of metrics and three linked charts, all reading the
 * same two tables. It is loaded on its own, after the page, because it brings the chart library.
 *
 * Form. Every chart shows the same measure, passengers, split the same way, day and night
 * trains, in the same two colours as the shared chart of the sites. Columns over time, bars
 * for the two rankings. Each chart draws the values the other fields leave, and marks the
 * values of its own field: the selected ones are outlined, the ones outside the selection are
 * dimmed and framed with a dash, so the state never rests on colour alone.
 */
import { useMemo } from "react";
import {
  Bar,
  BarChart,
  BarValueAxis,
  BarXAxis,
  BarYAxis,
  ChartFrame,
  ChartTooltip,
  Grid,
  MetricGrid,
  Sparkline,
  YAxis,
  type SelectionState,
} from "@elabs-ai/components-charts";
import { MetricCard } from "@elabs-ai/components-ui";
import { FULL_DENSITY, LEGEND_ROW, NARROW_CHART, useWidth } from "./chart-kit";
import {
  CHANNELS,
  QUARTERS,
  ROUTES,
  SERVICES,
  bookingsFor,
  measure,
  trend,
  valueStates,
  yearEarlier,
  type Booking,
  type Field,
  type Metrics,
  type Selections,
  type ValueState,
} from "../dashboard-data";

const MINUS = "\u2212";
const signed = (value: number, digits = 1, unit = "%") => `${value < 0 ? MINUS : "+"}${Math.abs(value).toFixed(digits)}${unit}`;
const direction = (value: number) => (Math.abs(value) < 0.05 ? "neutral" : value > 0 ? "up" : "down");

const formatPassengers = (thousands: number) => (thousands >= 1000 ? `${(thousands / 1000).toFixed(2)}M` : `${Math.round(thousands)}k`);
const formatRevenue = (thousands: number) => (thousands >= 1000 ? `€${(thousands / 1000).toFixed(1)}M` : `€${Math.round(thousands)}k`);

/** Passengers per value of one field, split by service, under the selections in the other fields. */
function split(selections: Selections, field: Field, values: readonly string[], key: string) {
  const rows = bookingsFor(selections, field);
  return values.map((value) => {
    const own = rows.filter((row: Booking) => row[field] === value);
    const entry: Record<string, string | number> = { [key]: value };
    for (const service of SERVICES) {
      entry[service] = own.filter((row) => row.service === service).reduce((sum, row) => sum + row.passengers * 1000, 0);
    }
    return entry;
  });
}

const PAINT: Record<ValueState, SelectionState> = { selected: "selected", possible: "associated", alternative: "excluded", excluded: "excluded" };

export interface DashboardViewProps {
  selections: Selections;
  onSelect: (field: Field, value: string) => void;
}

export default function DashboardView({ selections, onSelect }: DashboardViewProps) {
  const [root, width] = useWidth();
  const narrow = width > 0 && width < NARROW_CHART;
  const states = useMemo(() => valueStates(selections), [selections]);
  const now = useMemo(() => measure(bookingsFor(selections)), [selections]);
  const before = useMemo(() => {
    const earlier = yearEarlier(selections);
    return earlier ? measure(bookingsFor(earlier)) : null;
  }, [selections]);
  const byQuarter = useMemo(() => split(selections, "quarter", QUARTERS, "quarter"), [selections]);
  const byRoute = useMemo(() => split(selections, "route", ROUTES, "route"), [selections]);
  const byChannel = useMemo(() => split(selections, "channel", CHANNELS, "channel"), [selections]);

  const paint = (field: Field) => (category: string | number | Date) => PAINT[states[field][String(category)] ?? "possible"];
  const change = (metric: keyof Metrics) => (before && before[metric] > 0 ? (now[metric] / before[metric] - 1) * 100 : null);
  const against = before ? "against a year earlier" : selections.quarter.length === 0 ? "all eight quarters" : "no year earlier in the data";

  const passengers = change("passengers");
  const revenue = change("revenue");
  const fare = change("revenuePerPassenger");
  const punctual = before ? (now.onTime - before.onTime) * 100 : null;
  const spark = (metric: "passengers" | "revenue" | "revenuePerPassenger" | "onTime", label: string, format: (value: number) => string) => (
    <Sparkline
      className="w-full"
      values={trend(selections, metric)}
      variant="line"
      fit="fill"
      fitDomain
      height={32}
      formatValue={format}
      accessibleLabel={`${label}, quarter by quarter since Q4 2024`}
    />
  );
  const columns = (first: string) => [
    { key: first.toLowerCase(), header: first },
    { key: "Night trains", header: "Night trains, passengers" },
    { key: "Day trains", header: "Day trains, passengers" },
  ];

  return (
    <div ref={root} className="flex flex-col gap-6">
      <div data-needs="bindings metrics" data-testid="kpis">
        <h2 className="sr-only">Key figures</h2>
        <MetricGrid columns={4}>
          <MetricCard
            label="Passengers"
            value={formatPassengers(now.passengers)}
            delta={passengers === null ? undefined : signed(passengers)}
            deltaDirection={passengers === null ? undefined : direction(passengers)}
            description={against}
            sparkline={spark("passengers", "Passengers", formatPassengers)}
            data-testid="kpi-passengers"
          />
          <MetricCard
            label="Revenue"
            value={formatRevenue(now.revenue)}
            delta={revenue === null ? undefined : signed(revenue)}
            deltaDirection={revenue === null ? undefined : direction(revenue)}
            description={against}
            sparkline={spark("revenue", "Revenue", formatRevenue)}
            data-testid="kpi-revenue"
          />
          <MetricCard
            label="Revenue per passenger"
            value={`€${now.revenuePerPassenger.toFixed(2)}`}
            delta={fare === null ? undefined : signed(fare)}
            deltaDirection={fare === null ? undefined : direction(fare)}
            description={against}
            sparkline={spark("revenuePerPassenger", "Revenue per passenger", (value) => `€${value.toFixed(2)}`)}
            data-testid="kpi-fare"
          />
          <MetricCard
            label="On time"
            value={`${(now.onTime * 100).toFixed(1)}%`}
            delta={punctual === null ? undefined : signed(punctual, 1, " pts")}
            deltaDirection={punctual === null ? undefined : direction(punctual)}
            description={before ? against : "arrived within five minutes"}
            sparkline={spark("onTime", "Trains on time", (value) => `${(value * 100).toFixed(1)}%`)}
            data-testid="kpi-on-time"
          />
        </MetricGrid>
      </div>

      <h2 className="sr-only">Charts</h2>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div data-needs="bindings" data-testid="chart-quarter" className="min-w-0">
          <ChartFrame
            className="h-full"
            title="Passengers by quarter"
            description="Day and night trains. Select a column to read the page for that quarter."
            source="Table: bookings"
            data={byQuarter}
            columns={columns("Quarter")}
            features={["table", "download"]}
            density={FULL_DENSITY}
            plotHeight={narrow ? 240 : 300}
          >
            <BarChart
              data={byQuarter}
              xDataKey="quarter"
              stacked
              stackGap={2}
              showTotals={!narrow}
              barWidth={narrow ? 14 : 24}
              legend={LEGEND_ROW}
              selectionStates={paint("quarter")}
              onDatapointClick={(point) => onSelect("quarter", String(point.category))}
              accessibleLabel="Passengers by quarter"
              accessibleDescription="Stacked columns of day and night train passengers for each quarter since Q4 2024, under the current selection. Activating a column selects its quarter."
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

        <div data-needs="bindings" data-testid="chart-channel" className="min-w-0">
          <ChartFrame
            className="h-full"
            title="By sales channel"
            description="Stations sell day trains only."
            source="Table: bookings"
            data={byChannel}
            columns={columns("Channel")}
            features={["table", "download"]}
            density={FULL_DENSITY}
            plotHeight={248}
          >
            <BarChart
              data={byChannel}
              xDataKey="channel"
              stacked
              stackGap={2}
              showTotals
              barWidth={24}
              legend={LEGEND_ROW}
              selectionStates={paint("channel")}
              onDatapointClick={(point) => onSelect("channel", String(point.category))}
              accessibleLabel="Passengers by sales channel"
              accessibleDescription="Stacked columns of day and night train passengers for each of three sales channels, under the current selection. Activating a column selects its channel."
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
      </div>

      <div data-needs="bindings" data-testid="chart-route" className="min-w-0">
        <ChartFrame
          title="Passengers by route"
          description="Seven routes, largest first over the two years. Select a bar to follow one route."
          source="Table: bookings"
          data={byRoute}
          columns={columns("Route")}
          features={["table", "download"]}
          density={FULL_DENSITY}
          plotHeight={260}
        >
          <BarChart
            data={byRoute}
            xDataKey="route"
            orientation="horizontal"
            stacked
            stackGap={2}
            showTotals
            barWidth={16}
            legend={LEGEND_ROW}
            selectionStates={paint("route")}
            onDatapointClick={(point) => onSelect("route", String(point.category))}
            accessibleLabel="Passengers by route"
            accessibleDescription="Stacked bars of day and night train passengers for each of seven routes, under the current selection. Activating a bar selects its route."
          >
            <Grid vertical />
            <Bar dataKey="Night trains" fill="var(--chart-1)" lineCap="butt" />
            <Bar dataKey="Day trains" fill="var(--chart-2)" lineCap="butt" />
            <BarYAxis maxWidth={narrow ? 132 : 172} />
            {narrow ? null : <BarValueAxis />}
            <ChartTooltip />
          </BarChart>
        </ChartFrame>
      </div>
    </div>
  );
}
