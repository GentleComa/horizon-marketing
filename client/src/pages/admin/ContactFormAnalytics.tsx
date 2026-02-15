import { useEffect, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Mail, MessageSquare, Clock, Loader2, Calendar } from "lucide-react";

function SimpleBarChart({ data, label, color = "bg-blue-500/80" }: { data: { date: string; count: number }[]; label: string; color?: string }) {
  const maxVal = Math.max(...data.map((d: { count: number }) => d.count), 1);
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-muted-foreground mb-3">{label}</p>
      <div className="flex items-end gap-1 h-40">
        {data.map((d: { date: string; count: number }, i: number) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <span className="text-[10px] text-muted-foreground">{d.count || ""}</span>
            <div
              className={`w-full rounded-t-sm ${color} transition-all duration-300 min-h-[2px]`}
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

export default function ContactFormAnalytics() {
  useEffect(() => {
    document.title = "Contact Form Analytics - Admin Dashboard";
  }, []);

  const contactsQuery = trpc.analytics.contactSubmissions.useQuery();
  const contacts = contactsQuery.data ?? [];

  const totalSubmissions = contacts.length;

  // Daily trend (last 30 days)
  const dailyTrend = useMemo(() => {
    const days: Record<string, number> = {};
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      days[d.toISOString().slice(0, 10)] = 0;
    }
    contacts.forEach((c: any) => {
      const day = new Date(c.submittedAt).toISOString().slice(0, 10);
      if (days[day] !== undefined) days[day]++;
    });
    return Object.entries(days).map(([date, count]) => ({ date, count }));
  }, [contacts]);

  // Subject breakdown
  const subjectBreakdown = useMemo(() => {
    const subjects: Record<string, number> = {};
    contacts.forEach((c: any) => {
      const subject = c.subject || "No subject";
      subjects[subject] = (subjects[subject] || 0) + 1;
    });
    return Object.entries(subjects)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [contacts]);

  // This week count
  const thisWeekCount = useMemo(() => {
    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);
    return contacts.filter((c: any) => new Date(c.submittedAt) >= weekAgo).length;
  }, [contacts]);

  // Average per day (last 30 days)
  const avgPerDay = totalSubmissions > 0 ? (totalSubmissions / 30).toFixed(1) : "0";

  if (contactsQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Contact Form Analytics</h1>
        <p className="text-muted-foreground mt-1">
          Track contact form submissions and engagement metrics.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-950/50 flex items-center justify-center">
              <Mail className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalSubmissions}</p>
              <p className="text-xs text-muted-foreground">Total Submissions</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-950/50 flex items-center justify-center">
              <MessageSquare className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{thisWeekCount}</p>
              <p className="text-xs text-muted-foreground">This Week</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-950/50 flex items-center justify-center">
              <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{avgPerDay}</p>
              <p className="text-xs text-muted-foreground">Avg / Day</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-950/50 flex items-center justify-center">
              <MessageSquare className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{subjectBreakdown.length}</p>
              <p className="text-xs text-muted-foreground">Subject Categories</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <SimpleBarChart data={dailyTrend} label="Submissions — Last 30 Days" color="bg-blue-500/80" />
        </Card>
        <Card className="p-6">
          <p className="text-sm font-medium text-muted-foreground mb-4">By Subject</p>
          {subjectBreakdown.length > 0 ? (
            <div className="space-y-2">
              {subjectBreakdown.map(([subject, count]) => {
                const pct = (count / totalSubmissions) * 100;
                return (
                  <div key={subject} className="flex items-center gap-3">
                    <span className="text-sm w-36 truncate">{subject}</span>
                    <div className="flex-1 h-5 bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-blue-500/70 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium w-8 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">No data yet</p>
          )}
        </Card>
      </div>

      {/* Recent Submissions Table */}
      <Card className="overflow-hidden">
        <div className="p-4 border-b border-border">
          <p className="text-sm font-medium">Recent Submissions</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-secondary/30">
                <th className="text-left p-3 font-medium text-muted-foreground">Name</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Email</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Subject</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Message</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Date</th>
              </tr>
            </thead>
            <tbody>
              {contacts.slice(0, 20).map((c: any, i: number) => (
                <tr key={i} className="border-b last:border-0 hover:bg-secondary/20">
                  <td className="p-3 font-medium">{c.name || "—"}</td>
                  <td className="p-3 text-muted-foreground">{c.email}</td>
                  <td className="p-3 text-muted-foreground">{c.subject || "—"}</td>
                  <td className="p-3 text-muted-foreground max-w-[200px] truncate">{c.message || "—"}</td>
                  <td className="p-3 text-muted-foreground text-xs whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(c.submittedAt).toLocaleString()}
                    </div>
                  </td>
                </tr>
              ))}
              {contacts.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted-foreground">
                    No contact form submissions yet.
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
