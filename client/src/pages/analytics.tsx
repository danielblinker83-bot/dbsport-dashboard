import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TrendingUp, TrendingDown, Eye, Heart, Users, BarChart3, ArrowUpRight } from "lucide-react";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart,
} from "recharts";

// Demo analytics data
const impressionsData = [
  { date: "Mar 1", instagram: 2400, youtube: 800, linkedin: 300 },
  { date: "Mar 3", instagram: 3100, youtube: 950, linkedin: 420 },
  { date: "Mar 5", instagram: 2800, youtube: 1100, linkedin: 380 },
  { date: "Mar 7", instagram: 4200, youtube: 1300, linkedin: 510 },
  { date: "Mar 9", instagram: 3800, youtube: 900, linkedin: 440 },
  { date: "Mar 11", instagram: 5100, youtube: 1500, linkedin: 620 },
  { date: "Mar 13", instagram: 4600, youtube: 1200, linkedin: 580 },
  { date: "Mar 15", instagram: 6200, youtube: 1800, linkedin: 710 },
  { date: "Mar 17", instagram: 5800, youtube: 1600, linkedin: 650 },
  { date: "Mar 19", instagram: 7100, youtube: 2100, linkedin: 820 },
];

const engagementData = [
  { date: "Mar 1", rate: 3.2 },
  { date: "Mar 3", rate: 3.8 },
  { date: "Mar 5", rate: 3.5 },
  { date: "Mar 7", rate: 4.2 },
  { date: "Mar 9", rate: 3.9 },
  { date: "Mar 11", rate: 4.6 },
  { date: "Mar 13", rate: 4.1 },
  { date: "Mar 15", rate: 5.1 },
  { date: "Mar 17", rate: 4.8 },
  { date: "Mar 19", rate: 5.3 },
];

const followerData = [
  { date: "Mar 1", followers: 1240 },
  { date: "Mar 5", followers: 1268 },
  { date: "Mar 9", followers: 1295 },
  { date: "Mar 13", followers: 1340 },
  { date: "Mar 17", followers: 1378 },
  { date: "Mar 19", followers: 1412 },
];

const topPosts = [
  { title: "5 tips voor betere squats", type: "Carousel", impressions: 6200, engagement: "5.1%", date: "Mar 15" },
  { title: "Client spotlight: Marco", type: "Reel", impressions: 5800, engagement: "4.8%", date: "Mar 17" },
  { title: "HYROX voorbereiding tips", type: "Carousel", impressions: 4600, engagement: "4.6%", date: "Mar 13" },
  { title: "Duo training voordelen", type: "Single", impressions: 3800, engagement: "3.9%", date: "Mar 9" },
  { title: "Ochtend routine", type: "Story", impressions: 3100, engagement: "3.8%", date: "Mar 3" },
];

function KPICard({ title, value, delta, deltaType, icon: Icon }: {
  title: string; value: string; delta: string; deltaType: "up" | "down"; icon: typeof Eye;
}) {
  return (
    <Card className="bg-card border-card-border" data-testid={`kpi-${title.toLowerCase().replace(/\s/g, "-")}`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{title}</span>
          <Icon className="w-4 h-4 text-muted-foreground" />
        </div>
        <div className="flex items-end gap-2">
          <span className="text-xl font-semibold tabular-nums">{value}</span>
          <span className={`text-xs flex items-center gap-0.5 ${deltaType === "up" ? "text-green-400" : "text-red-400"}`}>
            {deltaType === "up" ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {delta}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

const chartColors = {
  instagram: "hsl(138, 70%, 45%)",
  youtube: "hsl(200, 55%, 55%)",
  linkedin: "hsl(280, 55%, 60%)",
};

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState("30d");

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold" data-testid="text-page-title">Analytics</h1>
          <p className="text-sm text-muted-foreground mt-1">Content performance overview</p>
        </div>
        <Select value={dateRange} onValueChange={setDateRange}>
          <SelectTrigger className="w-36" data-testid="select-date-range">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">Last 7 days</SelectItem>
            <SelectItem value="30d">Last 30 days</SelectItem>
            <SelectItem value="90d">Last 90 days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPICard title="Impressions" value="45.1K" delta="+18.2%" deltaType="up" icon={Eye} />
        <KPICard title="Engagement" value="4.8%" delta="+0.6%" deltaType="up" icon={Heart} />
        <KPICard title="Followers" value="1,412" delta="+172" deltaType="up" icon={Users} />
        <KPICard title="Posts" value="24" delta="+8" deltaType="up" icon={BarChart3} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <Card className="bg-card border-card-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Impressions by Platform</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={impressionsData} barCategoryGap="20%">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(150, 5%, 20%)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(150, 3%, 55%)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(150, 3%, 55%)" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: "hsl(150, 6%, 12%)", border: "1px solid hsl(150, 5%, 20%)", borderRadius: "8px", fontSize: 12 }}
                    labelStyle={{ color: "hsl(150, 3%, 70%)" }}
                    itemStyle={{ color: "hsl(150, 3%, 90%)" }}
                  />
                  <Bar dataKey="instagram" name="Instagram" fill={chartColors.instagram} radius={[3, 3, 0, 0]} />
                  <Bar dataKey="youtube" name="YouTube" fill={chartColors.youtube} radius={[3, 3, 0, 0]} />
                  <Bar dataKey="linkedin" name="LinkedIn" fill={chartColors.linkedin} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-card-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Engagement Rate</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={engagementData}>
                  <defs>
                    <linearGradient id="engGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={chartColors.instagram} stopOpacity={0.3} />
                      <stop offset="100%" stopColor={chartColors.instagram} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(150, 5%, 20%)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(150, 3%, 55%)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(150, 3%, 55%)" }} axisLine={false} tickLine={false} unit="%" domain={[0, 7]} />
                  <Tooltip
                    contentStyle={{ background: "hsl(150, 6%, 12%)", border: "1px solid hsl(150, 5%, 20%)", borderRadius: "8px", fontSize: 12 }}
                    labelStyle={{ color: "hsl(150, 3%, 70%)" }}
                    formatter={(value: number) => [`${value}%`, "Engagement"]}
                  />
                  <Area type="monotone" dataKey="rate" stroke={chartColors.instagram} fill="url(#engGradient)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Follower Growth + Top Posts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="bg-card border-card-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Follower Growth</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={followerData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(150, 5%, 20%)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(150, 3%, 55%)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(150, 3%, 55%)" }} axisLine={false} tickLine={false} domain={["auto", "auto"]} />
                  <Tooltip
                    contentStyle={{ background: "hsl(150, 6%, 12%)", border: "1px solid hsl(150, 5%, 20%)", borderRadius: "8px", fontSize: 12 }}
                    labelStyle={{ color: "hsl(150, 3%, 70%)" }}
                  />
                  <Line type="monotone" dataKey="followers" stroke={chartColors.instagram} strokeWidth={2} dot={{ fill: chartColors.instagram, r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-card-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Top Performing Posts</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              {topPosts.map((post, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0" data-testid={`row-top-post-${i}`}>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{post.title}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                      <Badge variant="outline" className="text-xs py-0 h-5">{post.type}</Badge>
                      <span>{post.date}</span>
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <p className="text-sm font-medium tabular-nums">{post.impressions.toLocaleString()}</p>
                    <p className="text-xs text-green-400 flex items-center gap-0.5 justify-end">
                      <ArrowUpRight className="w-3 h-3" />
                      {post.engagement}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
