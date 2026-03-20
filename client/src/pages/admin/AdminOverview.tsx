import { useEffect } from "react";
import { Card } from "@/components/ui/card";
import { FileDown, Mail, Eye, TrendingUp, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { BRAND } from "@/lib/constants";

const TOPIC_LABELS: Record<string, string> = {
  demo_request: "Demo Request",
  pricing_question: "Pricing Question",
  contractor_construction: "Contractor/Construction",
  partnership: "Partnership",
  support: "Support",
  feedback: "Feedback",
  other: "Other",
};

function relativeTime(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${Math.floor(diffHours / 24)}d ago`;
}

const pvChartConfig: ChartConfig = {
  views: { label: "Page Views", color: BRAND.gold },
};

const csChartConfig: ChartConfig = {
  count: { label: "Submissions", color: BRAND.gold },
};

export default function AdminOverview() {
  useEffect(() => {
    document.title = "Admin Dashboard - Horizon Analytics";
  }, []);

  const { data: pageViews, isLoading: pvLoading } =
    trpc.analytics.pageViews.useQuery();
  const { data: pdfDownloads, isLoading: pdLoading } =
    trpc.analytics.pdfDownloads.useQuery();
  const { data: contactSubmissions, isLoading: csLoading } =
    trpc.analytics.contactSubmissions.useQuery();
  const { data: experiments, isLoading: expLoading } =
    trpc.analytics.listExperiments.useQuery();

  if (pvLoading || pdLoading || csLoading || expLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const pvData = pageViews ?? [];
  const pdData = pdfDownloads ?? [];
  const csData = contactSubmissions ?? [];
  const expData = experiments ?? [];

  const stats = [
    { label: "Total Page Views", value: pvData.length, icon: Eye },
    { label: "PDF Downloads", value: pdData.length, icon: FileDown },
    { label: "Contact Forms", value: csData.length, icon: Mail },
    {
      label: "Active Experiments",
      value: expData.filter(e => e.status === "running").length,
      icon: TrendingUp,
    },
  ];

  // Page views over time — last 30 days
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    return d.toDateString();
  });
  const pvByDay: Record<string, number> = {};
  pvData.forEach(pv => {
    const key = new Date(pv.viewedAt).toDateString();
    pvByDay[key] = (pvByDay[key] ?? 0) + 1;
  });
  const pvChartData = last30Days.map(dateStr => ({
    date: new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    views: pvByDay[dateStr] ?? 0,
  }));

  // Contact submissions by topic
  const csByTopic: Record<string, number> = {};
  csData.forEach(cs => {
    csByTopic[cs.topic] = (csByTopic[cs.topic] ?? 0) + 1;
  });
  const csChartData = Object.entries(csByTopic).map(([topic, count]) => ({
    topic: TOPIC_LABELS[topic] ?? topic,
    count,
  }));

  // Recent activity feed — merge all sources, sort desc, take top 5
  type ActivitySource = { Icon: typeof Eye; description: string; time: Date };
  const activity: ActivitySource[] = [
    ...pvData.slice(0, 20).map(pv => ({
      Icon: Eye as typeof Eye,
      description: `Page view: ${pv.path}`,
      time: new Date(pv.viewedAt),
    })),
    ...pdData.slice(0, 20).map(pd => ({
      Icon: FileDown as typeof Eye,
      description: `PDF download: ${pd.email}`,
      time: new Date(pd.downloadedAt),
    })),
    ...csData.slice(0, 20).map(cs => ({
      Icon: Mail as typeof Eye,
      description: `Contact form: ${cs.name}`,
      time: new Date(cs.submittedAt),
    })),
  ]
    .sort((a, b) => b.time.getTime() - a.time.getTime())
    .slice(0, 5);

  const allEmpty =
    pvData.length === 0 && pdData.length === 0 && csData.length === 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Dashboard Overview</h1>
        <p className="text-muted-foreground">
          Analytics and insights for Horizon marketing website
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map(stat => (
          <Card key={stat.label} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center">
                <stat.icon className="h-6 w-6 text-muted-foreground" />
              </div>
            </div>
            <h3 className="text-2xl font-bold mb-1">{stat.value}</h3>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
          </Card>
        ))}
      </div>

      {allEmpty ? (
        <Card className="p-8 text-center">
          <Eye className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
          <h2 className="text-lg font-semibold mb-1">No data yet</h2>
          <p className="text-sm text-muted-foreground">
            Analytics will appear here once visitors start using the site.
          </p>
        </Card>
      ) : (
        <>
          {/* Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">
                Page Views (Last 30 Days)
              </h2>
              <ChartContainer config={pvChartConfig} className="h-48">
                <AreaChart data={pvChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={6} />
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
              <h2 className="text-lg font-semibold mb-4">
                Contact Forms by Topic
              </h2>
              {csChartData.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-sm text-muted-foreground">
                  No submissions yet
                </div>
              ) : (
                <ChartContainer config={csChartConfig} className="h-48">
                  <BarChart data={csChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="topic" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar
                      dataKey="count"
                      fill={BRAND.gold}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ChartContainer>
              )}
            </Card>
          </div>

          {/* Recent Activity */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
            {activity.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No recent activity.
              </p>
            ) : (
              <div className="space-y-3">
                {activity.map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                      <item.Icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <p className="flex-1 text-sm truncate">
                      {item.description}
                    </p>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {relativeTime(item.time)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
