import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { FileDown, Mail, Eye, Users, Clock, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { BRAND } from "@/lib/constants";

type Days = 7 | 30 | 90;

const pvChartConfig: ChartConfig = {
  views: { label: "Page Views", color: BRAND.gold },
};

function formatAvgTime(seconds: number | null | undefined): string {
  if (!seconds) return "—";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function AdminOverview() {
  useEffect(() => {
    document.title = "Admin Dashboard - Horizon Analytics";
  }, []);

  const [days, setDays] = useState<Days>(30);

  const { data: stats, isLoading: statsLoading } =
    trpc.analytics.pageViewStats.useQuery({ days });
  const { data: timeSeries, isLoading: tsLoading } =
    trpc.analytics.pageViewsTimeSeries.useQuery({ days });
  const { data: topPages, isLoading: tpLoading } =
    trpc.analytics.topPages.useQuery({ days });
  const { data: sources, isLoading: srcLoading } =
    trpc.analytics.trafficSources.useQuery({ days });
  const { data: campaigns, isLoading: campLoading } =
    trpc.analytics.campaigns.useQuery({ days });
  const { data: pdfDownloads, isLoading: pdLoading } =
    trpc.analytics.pdfDownloads.useQuery();
  const { data: contactSubmissions, isLoading: csLoading } =
    trpc.analytics.contactSubmissions.useQuery();

  const isLoading =
    statsLoading ||
    tsLoading ||
    tpLoading ||
    srcLoading ||
    campLoading ||
    pdLoading ||
    csLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Date window for filtering existing unbounded queries client-side
  const since = new Date(Date.now() - days * 86_400_000);

  const pdData = pdfDownloads ?? [];
  const csData = contactSubmissions ?? [];
  const pdInWindow = pdData.filter(
    pd => new Date(pd.downloadedAt) >= since
  ).length;
  const leadsInWindow = csData.filter(
    cs => new Date(cs.submittedAt) >= since
  ).length;

  const statsData = stats ?? {
    totalViews: 0,
    uniqueVisitors: 0,
    avgTimeOnPage: 0,
  };
  const tsData = timeSeries ?? [];
  const topPagesData = topPages ?? [];
  const sourcesData = sources ?? [];
  const campaignsData = campaigns ?? [];

  // Fill time series to include all days in range (0 for missing days)
  const allDates = Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    return d.toISOString().split("T")[0]; // 'YYYY-MM-DD'
  });
  const tsByDate = Object.fromEntries(tsData.map(row => [row.date, row.views]));
  const pvChartData = allDates.map(dateStr => ({
    date: new Date(dateStr + "T12:00:00").toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    views: tsByDate[dateStr] ?? 0,
  }));

  const hasData = statsData.totalViews > 0;
  const hasCampaigns = campaignsData.length > 0;

  const kpiCards = [
    {
      label: "Page Views",
      value: statsData.totalViews.toLocaleString(),
      icon: Eye,
    },
    {
      label: "Unique Visitors",
      value: statsData.uniqueVisitors.toLocaleString(),
      icon: Users,
    },
    {
      label: "Avg Time on Page",
      value: formatAvgTime(statsData.avgTimeOnPage),
      icon: Clock,
    },
    {
      label: "Leads",
      value: leadsInWindow.toLocaleString(),
      icon: Mail,
    },
    {
      label: "PDF Downloads",
      value: pdInWindow.toLocaleString(),
      icon: FileDown,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Dashboard Overview</h1>
          <p className="text-muted-foreground">
            Analytics and insights for Horizon marketing website
          </p>
        </div>
        {/* Date range toggle */}
        <div className="flex gap-2">
          {([7, 30, 90] as Days[]).map(d => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`px-3 py-1.5 text-sm rounded-md font-medium transition-colors ${
                days === d
                  ? "bg-foreground text-background"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {d}d
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-5">
        {kpiCards.map(card => (
          <Card key={card.label} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                <card.icon className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
            <h3 className="text-2xl font-bold mb-1">{card.value}</h3>
            <p className="text-sm text-muted-foreground">{card.label}</p>
          </Card>
        ))}
      </div>

      {!hasData ? (
        <Card className="p-8 text-center">
          <Eye className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
          <h2 className="text-lg font-semibold mb-1">No data yet</h2>
          <p className="text-sm text-muted-foreground">
            Analytics will appear here once visitors start using the site.
          </p>
        </Card>
      ) : (
        <>
          {/* Page Views Chart + Traffic Sources */}
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="p-6 lg:col-span-2">
              <h2 className="text-lg font-semibold mb-4">
                Page Views (Last {days} Days)
              </h2>
              <ChartContainer config={pvChartConfig} className="h-48">
                <AreaChart data={pvChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11 }}
                    interval={Math.floor(days / 7) - 1}
                  />
                  <YAxis tick={{ fontSize: 11 }} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey="views"
                    stroke={BRAND.gold}
                    fill={`${BRAND.gold}30`}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ChartContainer>
            </Card>

            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">Traffic Sources</h2>
              {sourcesData.length === 0 ? (
                <p className="text-sm text-muted-foreground">No data</p>
              ) : (
                <div className="space-y-2">
                  {sourcesData.map(row => {
                    const total = sourcesData.reduce(
                      (sum, r) => sum + r.views,
                      0
                    );
                    const pct = total
                      ? Math.round((row.views / total) * 100)
                      : 0;
                    return (
                      <div
                        key={row.source}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="truncate max-w-[140px] text-muted-foreground">
                          {row.source}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-medium">
                            {row.views.toLocaleString()}
                          </span>
                          <span className="text-xs text-muted-foreground w-8 text-right">
                            {pct}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </div>

          {/* Top Pages */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Top Pages</h2>
            {topPagesData.length === 0 ? (
              <p className="text-sm text-muted-foreground">No data</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="pb-2 font-medium">Page</th>
                      <th className="pb-2 font-medium text-right">Views</th>
                      <th className="pb-2 font-medium text-right">
                        Unique Visitors
                      </th>
                      <th className="pb-2 font-medium text-right">Avg Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topPagesData.map(page => (
                      <tr key={page.path} className="border-b last:border-0">
                        <td className="py-2 font-mono text-xs truncate max-w-[240px]">
                          {page.path}
                        </td>
                        <td className="py-2 text-right">
                          {page.views.toLocaleString()}
                        </td>
                        <td className="py-2 text-right">
                          {page.uniqueVisitors.toLocaleString()}
                        </td>
                        <td className="py-2 text-right text-muted-foreground">
                          {formatAvgTime(page.avgTimeOnPage)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {/* Campaign Performance — only shown when UTM data exists */}
          {hasCampaigns && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">
                Campaign Performance
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="pb-2 font-medium">Campaign</th>
                      <th className="pb-2 font-medium">Source</th>
                      <th className="pb-2 font-medium">Medium</th>
                      <th className="pb-2 font-medium text-right">Visits</th>
                    </tr>
                  </thead>
                  <tbody>
                    {campaignsData.map((row, i) => (
                      <tr key={i} className="border-b last:border-0">
                        <td className="py-2 font-medium">
                          {row.campaign ?? "—"}
                        </td>
                        <td className="py-2 text-muted-foreground">
                          {row.source ?? "—"}
                        </td>
                        <td className="py-2 text-muted-foreground">
                          {row.medium ?? "—"}
                        </td>
                        <td className="py-2 text-right">
                          {row.visits.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
