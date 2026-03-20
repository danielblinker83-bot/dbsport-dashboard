import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  Eye,
  Heart,
  Users,
  BarChart3,
  ArrowUpRight,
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
  Area,
  AreaChart,
  Legend,
} from "recharts";

// ─── Types ──────────────────────────────────────────────────────
interface DailyMetric {
  date: string;
  instagram: number;
  youtube: number;
  linkedin: number;
}

interface EngagementMetric {
  date: string;
  rate: number;
}

interface FollowerMetric {
  date: string;
  followers: number;
}

interface TopPost {
  title: string;
  type: "Carousel" | "Reel" | "Single" | "Story" | "Video";
  impressions: number;
  engagement: number;
  date: string;
}

interface DateRangeData {
  impressions: DailyMetric[];
  engagement: EngagementMetric[];
  followers: FollowerMetric[];
  topPosts: TopPost[];
  kpis: {
    bezoekers: { value: number; delta: number };
    engagement: { value: number; delta: number };
    volgers: { value: number; delta: number };
    posts: { value: number; delta: number };
  };
}

type DateRange = "7d" | "30d" | "90d";

// ─── Realistic demo data generator ─────────────────────────────
// Structured as if fetched from an API endpoint.
// A small PT business in Rotterdam: ~1400 IG followers, 1000-2000 monthly visitors.

function generateDemoData(): Record<DateRange, DateRangeData> {
  // 7-day data (Mar 14 – Mar 20, 2026)
  const data7d: DateRangeData = {
    impressions: [
      { date: "14 Mrt", instagram: 1820, youtube: 340, linkedin: 120 },
      { date: "15 Mrt", instagram: 2450, youtube: 410, linkedin: 95 },
      { date: "16 Mrt", instagram: 1960, youtube: 280, linkedin: 140 },
      { date: "17 Mrt", instagram: 3100, youtube: 520, linkedin: 180 },
      { date: "18 Mrt", instagram: 2680, youtube: 390, linkedin: 155 },
      { date: "19 Mrt", instagram: 2240, youtube: 450, linkedin: 130 },
      { date: "20 Mrt", instagram: 1580, youtube: 310, linkedin: 105 },
    ],
    engagement: [
      { date: "14 Mrt", rate: 4.1 },
      { date: "15 Mrt", rate: 5.3 },
      { date: "16 Mrt", rate: 3.8 },
      { date: "17 Mrt", rate: 5.8 },
      { date: "18 Mrt", rate: 4.5 },
      { date: "19 Mrt", rate: 4.2 },
      { date: "20 Mrt", rate: 3.6 },
    ],
    followers: [
      { date: "14 Mrt", followers: 1398 },
      { date: "16 Mrt", followers: 1403 },
      { date: "18 Mrt", followers: 1408 },
      { date: "20 Mrt", followers: 1412 },
    ],
    topPosts: [
      { title: "HYROX wedstrijd recap", type: "Reel", impressions: 3100, engagement: 5.8, date: "17 Mrt" },
      { title: "5 tips voor betere squats", type: "Carousel", impressions: 2450, engagement: 5.3, date: "15 Mrt" },
      { title: "Client spotlight: Marco", type: "Reel", impressions: 2680, engagement: 4.5, date: "18 Mrt" },
      { title: "Ochtendroutine personal trainer", type: "Story", impressions: 2240, engagement: 4.2, date: "19 Mrt" },
      { title: "Duo training voordelen", type: "Single", impressions: 1960, engagement: 3.8, date: "16 Mrt" },
    ],
    kpis: {
      bezoekers: { value: 385, delta: 12.4 },
      engagement: { value: 4.5, delta: 0.4 },
      volgers: { value: 1412, delta: 14 },
      posts: { value: 6, delta: 2 },
    },
  };

  // 30-day data (Feb 19 – Mar 20, 2026)
  const data30d: DateRangeData = {
    impressions: [
      { date: "19 Feb", instagram: 1650, youtube: 280, linkedin: 85 },
      { date: "22 Feb", instagram: 2100, youtube: 350, linkedin: 110 },
      { date: "25 Feb", instagram: 1890, youtube: 310, linkedin: 95 },
      { date: "28 Feb", instagram: 2400, youtube: 420, linkedin: 130 },
      { date: "3 Mrt", instagram: 2750, youtube: 480, linkedin: 160 },
      { date: "6 Mrt", instagram: 3200, youtube: 550, linkedin: 175 },
      { date: "9 Mrt", instagram: 2900, youtube: 410, linkedin: 145 },
      { date: "12 Mrt", instagram: 3500, youtube: 620, linkedin: 200 },
      { date: "15 Mrt", instagram: 2450, youtube: 410, linkedin: 95 },
      { date: "18 Mrt", instagram: 2680, youtube: 390, linkedin: 155 },
      { date: "20 Mrt", instagram: 1580, youtube: 310, linkedin: 105 },
    ],
    engagement: [
      { date: "19 Feb", rate: 3.4 },
      { date: "22 Feb", rate: 3.7 },
      { date: "25 Feb", rate: 3.2 },
      { date: "28 Feb", rate: 4.0 },
      { date: "3 Mrt", rate: 4.3 },
      { date: "6 Mrt", rate: 4.8 },
      { date: "9 Mrt", rate: 4.1 },
      { date: "12 Mrt", rate: 5.1 },
      { date: "15 Mrt", rate: 5.3 },
      { date: "18 Mrt", rate: 4.5 },
      { date: "20 Mrt", rate: 3.6 },
    ],
    followers: [
      { date: "19 Feb", followers: 1310 },
      { date: "25 Feb", followers: 1328 },
      { date: "3 Mrt", followers: 1348 },
      { date: "9 Mrt", followers: 1370 },
      { date: "15 Mrt", followers: 1398 },
      { date: "20 Mrt", followers: 1412 },
    ],
    topPosts: [
      { title: "5 tips voor betere squats", type: "Carousel", impressions: 6200, engagement: 5.1, date: "15 Mrt" },
      { title: "Client spotlight: Marco", type: "Reel", impressions: 5800, engagement: 4.8, date: "17 Mrt" },
      { title: "HYROX voorbereiding tips", type: "Carousel", impressions: 4600, engagement: 4.6, date: "6 Mrt" },
      { title: "Duo training voordelen", type: "Single", impressions: 3800, engagement: 3.9, date: "9 Mrt" },
      { title: "Ochtendroutine personal trainer", type: "Story", impressions: 3100, engagement: 3.8, date: "3 Mrt" },
    ],
    kpis: {
      bezoekers: { value: 1580, delta: 18.2 },
      engagement: { value: 4.2, delta: 0.6 },
      volgers: { value: 1412, delta: 102 },
      posts: { value: 24, delta: 8 },
    },
  };

  // 90-day data (Dec 20, 2025 – Mar 20, 2026)
  const data90d: DateRangeData = {
    impressions: [
      { date: "20 Dec", instagram: 1200, youtube: 180, linkedin: 55 },
      { date: "30 Dec", instagram: 980, youtube: 150, linkedin: 40 },
      { date: "9 Jan", instagram: 1400, youtube: 220, linkedin: 70 },
      { date: "19 Jan", instagram: 1650, youtube: 280, linkedin: 85 },
      { date: "29 Jan", instagram: 1900, youtube: 310, linkedin: 100 },
      { date: "8 Feb", instagram: 2100, youtube: 350, linkedin: 110 },
      { date: "18 Feb", instagram: 1850, youtube: 300, linkedin: 90 },
      { date: "28 Feb", instagram: 2400, youtube: 420, linkedin: 130 },
      { date: "10 Mrt", instagram: 3100, youtube: 520, linkedin: 175 },
      { date: "20 Mrt", instagram: 1580, youtube: 310, linkedin: 105 },
    ],
    engagement: [
      { date: "20 Dec", rate: 2.8 },
      { date: "30 Dec", rate: 2.5 },
      { date: "9 Jan", rate: 3.1 },
      { date: "19 Jan", rate: 3.4 },
      { date: "29 Jan", rate: 3.6 },
      { date: "8 Feb", rate: 3.7 },
      { date: "18 Feb", rate: 3.3 },
      { date: "28 Feb", rate: 4.0 },
      { date: "10 Mrt", rate: 4.8 },
      { date: "20 Mrt", rate: 3.6 },
    ],
    followers: [
      { date: "20 Dec", followers: 1180 },
      { date: "9 Jan", followers: 1210 },
      { date: "29 Jan", followers: 1255 },
      { date: "18 Feb", followers: 1300 },
      { date: "10 Mrt", followers: 1370 },
      { date: "20 Mrt", followers: 1412 },
    ],
    topPosts: [
      { title: "Jaaroverzicht 2025: DB Sport", type: "Carousel", impressions: 8400, engagement: 6.2, date: "30 Dec" },
      { title: "5 tips voor betere squats", type: "Carousel", impressions: 6200, engagement: 5.1, date: "15 Mrt" },
      { title: "Nieuwjaarsactie: Gratis proefles", type: "Reel", impressions: 5900, engagement: 5.5, date: "2 Jan" },
      { title: "Client spotlight: Marco", type: "Reel", impressions: 5800, engagement: 4.8, date: "17 Mrt" },
      { title: "Valentijnsdag duo training", type: "Single", impressions: 4800, engagement: 4.3, date: "14 Feb" },
    ],
    kpis: {
      bezoekers: { value: 4620, delta: 24.8 },
      engagement: { value: 3.5, delta: 0.9 },
      volgers: { value: 1412, delta: 232 },
      posts: { value: 68, delta: 15 },
    },
  };

  return { "7d": data7d, "30d": data30d, "90d": data90d };
}

const allData = generateDemoData();

// ─── Chart styling constants ────────────────────────────────────
const chartColors = {
  instagram: "hsl(138, 70%, 45%)",
  youtube: "hsl(200, 55%, 55%)",
  linkedin: "hsl(280, 55%, 60%)",
};

const tooltipStyle = {
  background: "hsl(150, 6%, 12%)",
  border: "1px solid hsl(150, 5%, 20%)",
  borderRadius: "8px",
  fontSize: 12,
};

const gridStroke = "hsl(150, 5%, 20%)";
const axisTick = { fontSize: 11, fill: "hsl(150, 3%, 55%)" };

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
}: {
  title: string;
  value: string;
  delta: string;
  deltaType: "up" | "down";
  icon: typeof Eye;
}) {
  return (
    <Card
      className="bg-card border-card-border"
      data-testid={`kpi-${title.toLowerCase().replace(/\s/g, "-")}`}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
            {title}
          </span>
          <Icon className="w-4 h-4 text-muted-foreground" />
        </div>
        <div className="flex items-end gap-2">
          <span className="text-xl font-semibold tabular-nums" data-testid={`kpi-value-${title.toLowerCase().replace(/\s/g, "-")}`}>
            {value}
          </span>
          <span
            className={`text-xs flex items-center gap-0.5 ${
              deltaType === "up" ? "text-green-400" : "text-red-400"
            }`}
            data-testid={`kpi-delta-${title.toLowerCase().replace(/\s/g, "-")}`}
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

// ─── Post type badge colors ─────────────────────────────────────
const typeBadgeVariant: Record<string, string> = {
  Carousel: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  Reel: "bg-sky-500/15 text-sky-400 border-sky-500/20",
  Single: "bg-violet-500/15 text-violet-400 border-violet-500/20",
  Story: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  Video: "bg-rose-500/15 text-rose-400 border-rose-500/20",
};

// ─── Main page ──────────────────────────────────────────────────
export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState<DateRange>("30d");

  const data = useMemo(() => allData[dateRange], [dateRange]);

  const kpis = useMemo(() => {
    const k = data.kpis;
    return {
      bezoekers: {
        value: k.bezoekers.value.toLocaleString("nl-NL"),
        delta:
          k.bezoekers.delta > 0
            ? `+${k.bezoekers.delta.toFixed(1)}%`
            : `${k.bezoekers.delta.toFixed(1)}%`,
        deltaType: (k.bezoekers.delta >= 0 ? "up" : "down") as "up" | "down",
      },
      engagement: {
        value: `${k.engagement.value.toFixed(1)}%`,
        delta:
          k.engagement.delta > 0
            ? `+${k.engagement.delta.toFixed(1)}%`
            : `${k.engagement.delta.toFixed(1)}%`,
        deltaType: (k.engagement.delta >= 0 ? "up" : "down") as "up" | "down",
      },
      volgers: {
        value: k.volgers.value.toLocaleString("nl-NL"),
        delta:
          k.volgers.delta > 0
            ? `+${k.volgers.delta}`
            : `${k.volgers.delta}`,
        deltaType: (k.volgers.delta >= 0 ? "up" : "down") as "up" | "down",
      },
      posts: {
        value: String(k.posts.value),
        delta:
          k.posts.delta > 0
            ? `+${k.posts.delta}`
            : `${k.posts.delta}`,
        deltaType: (k.posts.delta >= 0 ? "up" : "down") as "up" | "down",
      },
    };
  }, [data]);

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl font-semibold" data-testid="text-page-title">
            Analytics
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Prestatie-overzicht
          </p>
        </div>
        <div className="flex gap-1 bg-card border border-card-border rounded-lg p-1" data-testid="select-date-range">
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
          title="Website Bezoekers"
          value={kpis.bezoekers.value}
          delta={kpis.bezoekers.delta}
          deltaType={kpis.bezoekers.deltaType}
          icon={Eye}
        />
        <KPICard
          title="Engagement Rate"
          value={kpis.engagement.value}
          delta={kpis.engagement.delta}
          deltaType={kpis.engagement.deltaType}
          icon={Heart}
        />
        <KPICard
          title="Volgers"
          value={kpis.volgers.value}
          delta={kpis.volgers.delta}
          deltaType={kpis.volgers.deltaType}
          icon={Users}
        />
        <KPICard
          title="Posts"
          value={kpis.posts.value}
          delta={kpis.posts.delta}
          deltaType={kpis.posts.deltaType}
          icon={BarChart3}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {/* Impressions by Platform */}
        <Card className="bg-card border-card-border" data-testid="chart-impressions">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Impressies per Platform
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.impressions} barCategoryGap="20%">
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis
                    dataKey="date"
                    tick={axisTick}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={axisTick}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) =>
                      v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v)
                    }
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
                    dataKey="instagram"
                    name="Instagram"
                    fill={chartColors.instagram}
                    radius={[3, 3, 0, 0]}
                  />
                  <Bar
                    dataKey="youtube"
                    name="YouTube"
                    fill={chartColors.youtube}
                    radius={[3, 3, 0, 0]}
                  />
                  <Bar
                    dataKey="linkedin"
                    name="LinkedIn"
                    fill={chartColors.linkedin}
                    radius={[3, 3, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Engagement Rate */}
        <Card className="bg-card border-card-border" data-testid="chart-engagement">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Engagement Rate
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.engagement}>
                  <defs>
                    <linearGradient
                      id="engGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor={chartColors.instagram}
                        stopOpacity={0.3}
                      />
                      <stop
                        offset="100%"
                        stopColor={chartColors.instagram}
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis
                    dataKey="date"
                    tick={axisTick}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={axisTick}
                    axisLine={false}
                    tickLine={false}
                    unit="%"
                    domain={[0, 7]}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelStyle={{ color: "hsl(150, 3%, 70%)" }}
                    formatter={(value: number) => [
                      `${value.toFixed(1)}%`,
                      "Engagement",
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="rate"
                    stroke={chartColors.instagram}
                    fill="url(#engGradient)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Follower Growth + Top Posts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Follower Growth */}
        <Card className="bg-card border-card-border" data-testid="chart-followers">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Volgergroei</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.followers}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis
                    dataKey="date"
                    tick={axisTick}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={axisTick}
                    axisLine={false}
                    tickLine={false}
                    domain={["auto", "auto"]}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelStyle={{ color: "hsl(150, 3%, 70%)" }}
                    formatter={(value: number) => [
                      value.toLocaleString("nl-NL"),
                      "Volgers",
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="followers"
                    stroke={chartColors.instagram}
                    strokeWidth={2}
                    dot={{ fill: chartColors.instagram, r: 4, strokeWidth: 0 }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Top Performing Posts */}
        <Card className="bg-card border-card-border" data-testid="table-top-posts">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Top Presterende Posts
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-xs h-9">Post</TableHead>
                  <TableHead className="text-xs h-9 text-right">Impressies</TableHead>
                  <TableHead className="text-xs h-9 text-right">Engagement</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.topPosts.map((post, i) => (
                  <TableRow
                    key={i}
                    className="border-border"
                    data-testid={`row-top-post-${i}`}
                  >
                    <TableCell className="py-3 px-4">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm font-medium truncate max-w-[200px]">
                          {post.title}
                        </span>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className={`text-[10px] py-0 h-5 border ${
                              typeBadgeVariant[post.type] || ""
                            }`}
                          >
                            {post.type}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {post.date}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3 px-4 text-right">
                      <span className="text-sm font-medium tabular-nums">
                        {post.impressions.toLocaleString("nl-NL")}
                      </span>
                    </TableCell>
                    <TableCell className="py-3 px-4 text-right">
                      <span className="text-xs text-green-400 flex items-center gap-0.5 justify-end">
                        <ArrowUpRight className="w-3 h-3" />
                        {post.engagement.toFixed(1)}%
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
