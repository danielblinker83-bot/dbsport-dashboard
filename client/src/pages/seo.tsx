import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  TrendingUp,
  TrendingDown,
  MousePointerClick,
  Eye,
  Hash,
  Percent,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

// ─── Types ──────────────────────────────────────────────────────
interface SearchMetric {
  date: string;
  clicks: number;
  impressies: number;
}

interface KeywordRanking {
  keyword: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  previousPosition: number;
}

interface DateRangeData {
  searchMetrics: SearchMetric[];
  keywords: KeywordRanking[];
  kpis: {
    clicks: { value: number; delta: number };
    impressies: { value: number; delta: number };
    positie: { value: number; delta: number };
    ctr: { value: number; delta: number };
  };
}

type DateRange = "7d" | "30d" | "90d";
type SortKey = "keyword" | "clicks" | "impressions" | "ctr" | "position";
type SortDir = "asc" | "desc";

// ─── Demo data ──────────────────────────────────────────────────
// Realistic Search Console-style data for dbsport.nl
// Small personal training business in Rotterdam.

function generateSEOData(): Record<DateRange, DateRangeData> {
  const data7d: DateRangeData = {
    searchMetrics: [
      { date: "14 Mrt", clicks: 18, impressies: 320 },
      { date: "15 Mrt", clicks: 22, impressies: 380 },
      { date: "16 Mrt", clicks: 15, impressies: 290 },
      { date: "17 Mrt", clicks: 28, impressies: 420 },
      { date: "18 Mrt", clicks: 24, impressies: 360 },
      { date: "19 Mrt", clicks: 20, impressies: 340 },
      { date: "20 Mrt", clicks: 12, impressies: 260 },
    ],
    keywords: [
      { keyword: "personal trainer rotterdam", clicks: 32, impressions: 480, ctr: 6.7, position: 4.8, previousPosition: 5.2 },
      { keyword: "personal training rotterdam", clicks: 28, impressions: 410, ctr: 6.8, position: 3.9, previousPosition: 4.3 },
      { keyword: "db sport", clicks: 18, impressions: 95, ctr: 18.9, position: 1.2, previousPosition: 1.1 },
      { keyword: "hyrox training rotterdam", clicks: 14, impressions: 220, ctr: 6.4, position: 4.1, previousPosition: 5.0 },
      { keyword: "personal trainer rotterdam zuid", clicks: 10, impressions: 160, ctr: 6.3, position: 5.8, previousPosition: 6.5 },
      { keyword: "small group training rotterdam", clicks: 8, impressions: 180, ctr: 4.4, position: 7.2, previousPosition: 8.1 },
      { keyword: "duo training rotterdam", clicks: 6, impressions: 140, ctr: 4.3, position: 9.4, previousPosition: 10.2 },
      { keyword: "fitness coach rotterdam", clicks: 5, impressions: 190, ctr: 2.6, position: 11.8, previousPosition: 12.5 },
      { keyword: "afvallen rotterdam", clicks: 3, impressions: 280, ctr: 1.1, position: 16.3, previousPosition: 17.1 },
      { keyword: "bokstraining rotterdam", clicks: 2, impressions: 120, ctr: 1.7, position: 14.5, previousPosition: 15.8 },
    ],
    kpis: {
      clicks: { value: 139, delta: 14.8 },
      impressies: { value: 2370, delta: 8.2 },
      positie: { value: 7.9, delta: -0.6 },
      ctr: { value: 5.9, delta: 0.4 },
    },
  };

  const data30d: DateRangeData = {
    searchMetrics: [
      { date: "19 Feb", clicks: 38, impressies: 680 },
      { date: "22 Feb", clicks: 45, impressies: 740 },
      { date: "25 Feb", clicks: 42, impressies: 710 },
      { date: "28 Feb", clicks: 52, impressies: 820 },
      { date: "3 Mrt", clicks: 58, impressies: 890 },
      { date: "6 Mrt", clicks: 62, impressies: 950 },
      { date: "9 Mrt", clicks: 55, impressies: 860 },
      { date: "12 Mrt", clicks: 68, impressies: 1020 },
      { date: "15 Mrt", clicks: 60, impressies: 940 },
      { date: "18 Mrt", clicks: 52, impressies: 800 },
      { date: "20 Mrt", clicks: 30, impressies: 520 },
    ],
    keywords: [
      { keyword: "personal trainer rotterdam", clicks: 142, impressions: 2100, ctr: 6.8, position: 4.6, previousPosition: 5.8 },
      { keyword: "personal training rotterdam", clicks: 128, impressions: 1850, ctr: 6.9, position: 3.8, previousPosition: 4.5 },
      { keyword: "db sport", clicks: 85, impressions: 420, ctr: 20.2, position: 1.1, previousPosition: 1.2 },
      { keyword: "hyrox training rotterdam", clicks: 62, impressions: 980, ctr: 6.3, position: 4.2, previousPosition: 5.6 },
      { keyword: "personal trainer rotterdam zuid", clicks: 48, impressions: 720, ctr: 6.7, position: 5.5, previousPosition: 7.0 },
      { keyword: "small group training rotterdam", clicks: 35, impressions: 780, ctr: 4.5, position: 7.8, previousPosition: 9.2 },
      { keyword: "duo training rotterdam", clicks: 28, impressions: 620, ctr: 4.5, position: 9.1, previousPosition: 11.0 },
      { keyword: "fitness coach rotterdam", clicks: 22, impressions: 840, ctr: 2.6, position: 12.4, previousPosition: 13.8 },
      { keyword: "afvallen rotterdam", clicks: 15, impressions: 1240, ctr: 1.2, position: 16.8, previousPosition: 18.5 },
      { keyword: "bokstraining rotterdam", clicks: 10, impressions: 540, ctr: 1.9, position: 14.2, previousPosition: 16.0 },
    ],
    kpis: {
      clicks: { value: 562, delta: 22.4 },
      impressies: { value: 9930, delta: 15.6 },
      positie: { value: 7.9, delta: -1.2 },
      ctr: { value: 5.7, delta: 0.8 },
    },
  };

  const data90d: DateRangeData = {
    searchMetrics: [
      { date: "20 Dec", clicks: 28, impressies: 520 },
      { date: "30 Dec", clicks: 22, impressies: 440 },
      { date: "9 Jan", clicks: 35, impressies: 600 },
      { date: "19 Jan", clicks: 40, impressies: 680 },
      { date: "29 Jan", clicks: 44, impressies: 720 },
      { date: "8 Feb", clicks: 48, impressies: 760 },
      { date: "18 Feb", clicks: 42, impressies: 700 },
      { date: "28 Feb", clicks: 52, impressies: 820 },
      { date: "10 Mrt", clicks: 65, impressies: 980 },
      { date: "20 Mrt", clicks: 30, impressies: 520 },
    ],
    keywords: [
      { keyword: "personal trainer rotterdam", clicks: 380, impressions: 5800, ctr: 6.6, position: 5.1, previousPosition: 6.8 },
      { keyword: "personal training rotterdam", clicks: 340, impressions: 5200, ctr: 6.5, position: 4.2, previousPosition: 5.5 },
      { keyword: "db sport", clicks: 220, impressions: 1100, ctr: 20.0, position: 1.1, previousPosition: 1.3 },
      { keyword: "hyrox training rotterdam", clicks: 165, impressions: 2800, ctr: 5.9, position: 4.8, previousPosition: 7.2 },
      { keyword: "personal trainer rotterdam zuid", clicks: 120, impressions: 1950, ctr: 6.2, position: 6.2, previousPosition: 8.0 },
      { keyword: "small group training rotterdam", clicks: 88, impressions: 2100, ctr: 4.2, position: 8.4, previousPosition: 10.5 },
      { keyword: "duo training rotterdam", clicks: 72, impressions: 1700, ctr: 4.2, position: 10.2, previousPosition: 12.8 },
      { keyword: "fitness coach rotterdam", clicks: 55, impressions: 2300, ctr: 2.4, position: 13.0, previousPosition: 15.2 },
      { keyword: "afvallen rotterdam", clicks: 38, impressions: 3400, ctr: 1.1, position: 17.5, previousPosition: 20.0 },
      { keyword: "bokstraining rotterdam", clicks: 25, impressions: 1500, ctr: 1.7, position: 15.0, previousPosition: 18.0 },
    ],
    kpis: {
      clicks: { value: 1503, delta: 28.6 },
      impressies: { value: 27850, delta: 20.4 },
      positie: { value: 8.6, delta: -2.0 },
      ctr: { value: 5.4, delta: 1.2 },
    },
  };

  return { "7d": data7d, "30d": data30d, "90d": data90d };
}

const allData = generateSEOData();

// ─── Chart styling constants ────────────────────────────────────
const tooltipStyle = {
  background: "hsl(150, 6%, 12%)",
  border: "1px solid hsl(150, 5%, 20%)",
  borderRadius: "8px",
  fontSize: 12,
};

const gridStroke = "hsl(150, 5%, 20%)";
const axisTick = { fontSize: 11, fill: "hsl(150, 3%, 55%)" };

const colorClicks = "hsl(138, 70%, 45%)";
const colorImpressions = "hsl(200, 55%, 55%)";

const dateRangeLabels: Record<DateRange, string> = {
  "7d": "Laatste 7 dagen",
  "30d": "Laatste 30 dagen",
  "90d": "Laatste 90 dagen",
};

// ─── KPI Card ───────────────────────────────────────────────────
function KPICard({
  title,
  value,
  delta,
  deltaType,
  icon: Icon,
  positiveIsDown,
}: {
  title: string;
  value: string;
  delta: string;
  deltaType: "up" | "down";
  icon: typeof Eye;
  positiveIsDown?: boolean;
}) {
  // For position, lower is better — so "down" delta is green
  const isPositive = positiveIsDown
    ? deltaType === "down"
    : deltaType === "up";

  return (
    <Card
      className="bg-card border-card-border"
      data-testid={`kpi-${title.toLowerCase().replace(/[\s.]/g, "-")}`}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
            {title}
          </span>
          <Icon className="w-4 h-4 text-muted-foreground" />
        </div>
        <div className="flex items-end gap-2">
          <span
            className="text-xl font-semibold tabular-nums"
            data-testid={`kpi-value-${title.toLowerCase().replace(/[\s.]/g, "-")}`}
          >
            {value}
          </span>
          <span
            className={`text-xs flex items-center gap-0.5 ${
              isPositive ? "text-green-400" : "text-red-400"
            }`}
            data-testid={`kpi-delta-${title.toLowerCase().replace(/[\s.]/g, "-")}`}
          >
            {deltaType === "up" ? (
              <TrendingUp className="w-3 h-3" />
            ) : (
              <TrendingDown className="w-3 h-3" />
            )}
            {delta}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Main page ──────────────────────────────────────────────────
export default function SEOPage() {
  const [dateRange, setDateRange] = useState<DateRange>("30d");
  const [sortKey, setSortKey] = useState<SortKey>("clicks");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const data = useMemo(() => allData[dateRange], [dateRange]);

  const kpis = useMemo(() => {
    const k = data.kpis;
    return {
      clicks: {
        value: k.clicks.value.toLocaleString("nl-NL"),
        delta: `+${k.clicks.delta.toFixed(1)}%`,
        deltaType: "up" as const,
      },
      impressies: {
        value: k.impressies.value.toLocaleString("nl-NL"),
        delta: `+${k.impressies.delta.toFixed(1)}%`,
        deltaType: "up" as const,
      },
      positie: {
        value: k.positie.value.toFixed(1),
        // For position, negative delta means improvement
        delta:
          k.positie.delta < 0
            ? `${k.positie.delta.toFixed(1)}`
            : `+${k.positie.delta.toFixed(1)}`,
        deltaType: (k.positie.delta <= 0 ? "down" : "up") as "up" | "down",
      },
      ctr: {
        value: `${k.ctr.value.toFixed(1)}%`,
        delta: `+${k.ctr.delta.toFixed(1)}%`,
        deltaType: "up" as const,
      },
    };
  }, [data]);

  const sortedKeywords = useMemo(() => {
    const sorted = [...data.keywords].sort((a, b) => {
      let aVal: string | number;
      let bVal: string | number;
      switch (sortKey) {
        case "keyword":
          aVal = a.keyword;
          bVal = b.keyword;
          break;
        case "clicks":
          aVal = a.clicks;
          bVal = b.clicks;
          break;
        case "impressions":
          aVal = a.impressions;
          bVal = b.impressions;
          break;
        case "ctr":
          aVal = a.ctr;
          bVal = b.ctr;
          break;
        case "position":
          aVal = a.position;
          bVal = b.position;
          break;
        default:
          return 0;
      }
      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortDir === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      return sortDir === "asc"
        ? (aVal as number) - (bVal as number)
        : (bVal as number) - (aVal as number);
    });
    return sorted;
  }, [data.keywords, sortKey, sortDir]);

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir(key === "keyword" ? "asc" : "desc");
    }
  }

  function SortableHeader({
    label,
    sortKeyName,
    align = "left",
  }: {
    label: string;
    sortKeyName: SortKey;
    align?: "left" | "right";
  }) {
    const isActive = sortKey === sortKeyName;
    return (
      <TableHead
        className={`text-xs h-9 cursor-pointer select-none hover:text-foreground transition-colors ${
          align === "right" ? "text-right" : ""
        }`}
        onClick={() => handleSort(sortKeyName)}
        data-testid={`sort-${sortKeyName}`}
      >
        <span className="inline-flex items-center gap-1">
          {label}
          {isActive ? (
            sortDir === "asc" ? (
              <ArrowUp className="w-3 h-3" />
            ) : (
              <ArrowDown className="w-3 h-3" />
            )
          ) : (
            <ArrowUpDown className="w-3 h-3 opacity-40" />
          )}
        </span>
      </TableHead>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl font-semibold" data-testid="text-page-title">
            SEO
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Zoekmachine prestaties — dbsport.nl
          </p>
        </div>
        <div
          className="flex gap-1 bg-card border border-card-border rounded-lg p-1"
          data-testid="select-date-range"
        >
          {(["7d", "30d", "90d"] as DateRange[]).map((range) => (
            <Button
              key={range}
              variant={dateRange === range ? "default" : "ghost"}
              size="sm"
              className={`text-xs px-3 h-7 ${
                dateRange === range
                  ? ""
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setDateRange(range)}
              data-testid={`button-range-${range}`}
            >
              {dateRangeLabels[range]}
            </Button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPICard
          title="Clicks"
          value={kpis.clicks.value}
          delta={kpis.clicks.delta}
          deltaType={kpis.clicks.deltaType}
          icon={MousePointerClick}
        />
        <KPICard
          title="Impressies"
          value={kpis.impressies.value}
          delta={kpis.impressies.delta}
          deltaType={kpis.impressies.deltaType}
          icon={Eye}
        />
        <KPICard
          title="Gem. Positie"
          value={kpis.positie.value}
          delta={kpis.positie.delta}
          deltaType={kpis.positie.deltaType}
          icon={Hash}
          positiveIsDown
        />
        <KPICard
          title="CTR"
          value={kpis.ctr.value}
          delta={kpis.ctr.delta}
          deltaType={kpis.ctr.deltaType}
          icon={Percent}
        />
      </div>

      {/* Clicks & Impressions Chart */}
      <Card className="bg-card border-card-border mb-6" data-testid="chart-search-metrics">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">
            Clicks & Impressies
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.searchMetrics} barCategoryGap="25%">
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis
                  dataKey="date"
                  tick={axisTick}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  tick={axisTick}
                  axisLine={false}
                  tickLine={false}
                  label={{
                    value: "Impressies",
                    angle: -90,
                    position: "insideLeft",
                    style: { fontSize: 10, fill: "hsl(150, 3%, 55%)" },
                    offset: 0,
                  }}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={axisTick}
                  axisLine={false}
                  tickLine={false}
                  label={{
                    value: "Clicks",
                    angle: 90,
                    position: "insideRight",
                    style: { fontSize: 10, fill: "hsl(150, 3%, 55%)" },
                    offset: 0,
                  }}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  labelStyle={{ color: "hsl(150, 3%, 70%)" }}
                  itemStyle={{ color: "hsl(150, 3%, 90%)" }}
                />
                <Legend
                  wrapperStyle={{ fontSize: 11, color: "hsl(150, 3%, 55%)" }}
                />
                <Bar
                  yAxisId="left"
                  dataKey="impressies"
                  name="Impressies"
                  fill={colorImpressions}
                  radius={[3, 3, 0, 0]}
                  opacity={0.5}
                />
                <Bar
                  yAxisId="right"
                  dataKey="clicks"
                  name="Clicks"
                  fill={colorClicks}
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Keyword Rankings Table */}
      <Card className="bg-card border-card-border" data-testid="table-keyword-rankings">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">
            Zoekterm Rankings
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <SortableHeader label="Zoekterm" sortKeyName="keyword" />
                  <SortableHeader
                    label="Clicks"
                    sortKeyName="clicks"
                    align="right"
                  />
                  <SortableHeader
                    label="Impressies"
                    sortKeyName="impressions"
                    align="right"
                  />
                  <SortableHeader
                    label="CTR"
                    sortKeyName="ctr"
                    align="right"
                  />
                  <SortableHeader
                    label="Gem. Positie"
                    sortKeyName="position"
                    align="right"
                  />
                  <TableHead className="text-xs h-9 text-right">
                    Trend
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedKeywords.map((kw, i) => {
                  const positionDelta = kw.previousPosition - kw.position;
                  const improved = positionDelta > 0;
                  const worsened = positionDelta < 0;

                  return (
                    <TableRow
                      key={kw.keyword}
                      className="border-border"
                      data-testid={`row-keyword-${i}`}
                    >
                      <TableCell className="py-3 px-4">
                        <span className="text-sm font-medium">{kw.keyword}</span>
                      </TableCell>
                      <TableCell className="py-3 px-4 text-right">
                        <span className="text-sm tabular-nums font-medium">
                          {kw.clicks.toLocaleString("nl-NL")}
                        </span>
                      </TableCell>
                      <TableCell className="py-3 px-4 text-right">
                        <span className="text-sm tabular-nums">
                          {kw.impressions.toLocaleString("nl-NL")}
                        </span>
                      </TableCell>
                      <TableCell className="py-3 px-4 text-right">
                        <span className="text-sm tabular-nums">
                          {kw.ctr.toFixed(1)}%
                        </span>
                      </TableCell>
                      <TableCell className="py-3 px-4 text-right">
                        <span className="text-sm tabular-nums font-medium">
                          {kw.position.toFixed(1)}
                        </span>
                      </TableCell>
                      <TableCell className="py-3 px-4 text-right">
                        <span
                          className={`inline-flex items-center gap-1 text-xs tabular-nums ${
                            improved
                              ? "text-green-400"
                              : worsened
                              ? "text-red-400"
                              : "text-muted-foreground"
                          }`}
                          data-testid={`trend-${i}`}
                        >
                          {improved ? (
                            <>
                              <ArrowUp className="w-3 h-3" />
                              {positionDelta.toFixed(1)}
                            </>
                          ) : worsened ? (
                            <>
                              <ArrowDown className="w-3 h-3" />
                              {Math.abs(positionDelta).toFixed(1)}
                            </>
                          ) : (
                            "—"
                          )}
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
