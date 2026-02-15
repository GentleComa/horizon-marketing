import { useEffect, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { FileDown, TrendingUp, Building2, Mail, Loader2, Calendar } from "lucide-react";

function SimpleBarChart({ data, label }: { data: { date: string; count: number }[]; label: string }) {
  const maxVal = Math.max(...data.map((d) => d.count), 1);
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-muted-foreground mb-3">{label}</p>
      <div className="flex items-end gap-1 h-40">
        {data.map((d, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <span className="text-[10px] text-muted-foreground">{d.count || ""}</span>
            <div
              className="w-full rounded-t-sm bg-amber-500/80 transition-all duration-300 min-h-[2px]"
              style={{ height: `${Math.max((d.count / maxVal) * 100, 2)}%` }}
            />
            <span className="text-[9px] text-muted-foreground truncate w-full text-center">
              {d.date.slice(5)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function DonutChart({ segments }: { segments: { label: string; value: number; color: string }[] }) {
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;
  let cumulative = 0;
  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 36 36" className="w-28 h-28">
        {segments.map((seg, i) => {
          const pct = (seg.value / total) * 100;
          const offset = cumulative;
          cumulative += pct;
          return (
            <circle
              key={i}
              cx="18" cy="18" r="15.9155"
              fill="none"
              stroke={seg.color}
              strokeWidth="3"
              strokeDasharray={`${pct} ${100 - pct}`}
              strokeDashoffset={`${-offset}`}
              className="transition-all duration-500"
            />
          );
        })}
        <text x="18" y="18" textAnchor="middle" dominantBaseline="central" className="fill-foreground text-[6px] font-bold">
          {total}
        </text>
      </svg>
      <div className="space-y-1.5">
        {segments.map((seg, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
            <span className="text-muted-foreground">{seg.label}</span>
            <span className="font-medium ml-auto">{seg.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PdfDownloadsAnalytics() {
  useEffect(() => {
    document.title = "PDF Downloads Analytics - Admin Dashboard";
  }, []);

  const downloadsQuery = trpc.analytics.pdfDownloads.useQuery();
  const downloads = downloadsQuery.data ?? [];

  // Compute stats
  const totalDownloads = downloads.length;
  const uniqueEmails = new Set(downloads.map((d) => d.email)).size;

  // Daily trend (last 30 days)
  const dailyTrend = useMemo(() => {
    const days: Record<string, number> = {};
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      days[d.toISOString().slice(0, 10)] = 0;
    }
    downloads.forEach((dl) => {
      const day = new Date(dl.downloadedAt).toISOString().slice(0, 10);
      if (days[day] !== undefined) days[day]++;
    });
    return Object.entries(days).map(([date, count]) => ({ date, count }));
  }, [downloads]);

  // Company breakdown
  const companyBreakdown = useMemo(() => {
    const companies: Record<string, number> = {};
    downloads.forEach((dl) => {
      const company = dl.company || "Not provided";
      companies[company] = (companies[company] || 0) + 1;
    });
    return Object.entries(companies)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
  }, [downloads]);

  // Domain breakdown for donut
  const domainSegments = useMemo(() => {
    const domains: Record<string, number> = {};
    downloads.forEach((dl) => {
      const domain = dl.email.split("@")[1] || "unknown";
      domains[domain] = (domains[domain] || 0) + 1;
    });
    const sorted = Object.entries(domains).sort((a, b) => b[1] - a[1]);
    const colors = ["#bb935b", "#6366f1", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6"];
    const top5 = sorted.slice(0, 5).map(([label, value], i) => ({
      label,
      value,
      color: colors[i % colors.length],
    }));
    const otherCount = sorted.slice(5).reduce((s, [, v]) => s + v, 0);
    if (otherCount > 0) top5.push({ label: "Other", value: otherCount, color: "#94a3b8" });
    return top5;
  }, [downloads]);

  // This week vs last week
  const thisWeekCount = useMemo(() => {
    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);
    return downloads.filter((d) => new Date(d.downloadedAt) >= weekAgo).length;
  }, [downloads]);

  if (downloadsQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">PDF Download Analytics</h1>
        <p className="text-muted-foreground mt-1">
          Track methodology PDF downloads and lead generation metrics.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-950/50 flex items-center justify-center">
              <FileDown className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalDownloads}</p>
              <p className="text-xs text-muted-foreground">Total Downloads</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-950/50 flex items-center justify-center">
              <Mail className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{uniqueEmails}</p>
              <p className="text-xs text-muted-foreground">Unique Leads</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-950/50 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{thisWeekCount}</p>
              <p className="text-xs text-muted-foreground">This Week</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-950/50 flex items-center justify-center">
              <Building2 className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{companyBreakdown.length}</p>
              <p className="text-xs text-muted-foreground">Companies</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <SimpleBarChart data={dailyTrend} label="Downloads — Last 30 Days" />
        </Card>
        <Card className="p-6">
          <p className="text-sm font-medium text-muted-foreground mb-4">Email Domains</p>
          {domainSegments.length > 0 ? (
            <DonutChart segments={domainSegments} />
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">No data yet</p>
          )}
        </Card>
      </div>

      {/* Top Companies */}
      <Card className="p-6">
        <p className="text-sm font-medium text-muted-foreground mb-4">Top Companies</p>
        {companyBreakdown.length > 0 ? (
          <div className="space-y-2">
            {companyBreakdown.map(([company, count]) => {
              const pct = (count / totalDownloads) * 100;
              return (
                <div key={company} className="flex items-center gap-3">
                  <span className="text-sm w-40 truncate">{company}</span>
                  <div className="flex-1 h-6 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-500/70 transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium w-10 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-8">No downloads recorded yet</p>
        )}
      </Card>

      {/* Recent Downloads Table */}
      <Card className="overflow-hidden">
        <div className="p-4 border-b border-border">
          <p className="text-sm font-medium">Recent Downloads</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-secondary/30">
                <th className="text-left p-3 font-medium text-muted-foreground">Email</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Name</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Company</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Date</th>
              </tr>
            </thead>
            <tbody>
              {downloads.slice(0, 20).map((dl, i) => (
                <tr key={i} className="border-b last:border-0 hover:bg-secondary/20">
                  <td className="p-3">{dl.email}</td>
                  <td className="p-3 text-muted-foreground">{dl.name || "—"}</td>
                  <td className="p-3 text-muted-foreground">{dl.company || "—"}</td>
                  <td className="p-3 text-muted-foreground text-xs">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(dl.downloadedAt).toLocaleString()}
                    </div>
                  </td>
                </tr>
              ))}
              {downloads.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-muted-foreground">
                    No downloads recorded yet. Downloads will appear here as users fill out the methodology form.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
