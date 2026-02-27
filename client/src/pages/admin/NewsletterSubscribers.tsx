import { useEffect } from "react";
import AdminDashboardLayout from "@/components/AdminDashboardLayout";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Rss, Users, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/constants";

export default function NewsletterSubscribers() {
  useEffect(() => {
    document.title = "Newsletter Subscribers - Admin Dashboard";
  }, []);

  const { data: subscribers, isLoading, error } = trpc.newsletter.listSubscribers.useQuery();

  const handleExportCSV = () => {
    if (!subscribers || subscribers.length === 0) return;
    const header = "Email,Source,Confirmed,Subscribed At";
    const rows = subscribers.map((s) => {
      const confirmed = s.confirmedAt ? new Date(s.confirmedAt).toISOString() : "";
      const created = new Date(s.createdAt).toISOString();
      return `${s.email},${s.source},${confirmed},${created}`;
    });
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `newsletter-subscribers-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalCount = subscribers?.length ?? 0;
  const confirmedCount = subscribers?.filter((s) => s.confirmedAt).length ?? 0;
  const sourceBreakdown = subscribers?.reduce(
    (acc, s) => {
      acc[s.source] = (acc[s.source] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  ) ?? {};

  return (
    <AdminDashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Newsletter Subscribers</h1>
            <p className="text-muted-foreground">
              Everyone who signed up via the blog subscribe form.
            </p>
          </div>
          <Button
            onClick={handleExportCSV}
            disabled={!subscribers || subscribers.length === 0}
            className="text-white"
            style={{ backgroundColor: BRAND.gold }}
          >
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>

        {/* Stats */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${BRAND.gold}15` }}>
                <Users className="h-6 w-6" style={{ color: BRAND.gold }} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Subscribers</p>
                <p className="text-3xl font-bold">{totalCount}</p>
              </div>
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-green-500/10">
                <Rss className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Confirmed</p>
                <p className="text-3xl font-bold">{confirmedCount}</p>
              </div>
            </div>
          </Card>
          <Card className="p-6">
            <div>
              <p className="text-sm text-muted-foreground mb-3">By Source</p>
              {Object.keys(sourceBreakdown).length === 0 ? (
                <p className="text-sm text-muted-foreground">No data yet</p>
              ) : (
                <div className="space-y-1.5">
                  {Object.entries(sourceBreakdown).map(([source, count]) => (
                    <div key={source} className="flex items-center justify-between text-sm">
                      <span className="capitalize text-muted-foreground">{source}</span>
                      <span className="font-semibold">{count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Subscriber Table */}
        <Card className="overflow-hidden">
          <div className="p-6 border-b border-border">
            <h2 className="font-semibold text-lg">All Subscribers</h2>
          </div>
          {isLoading ? (
            <div className="p-12 text-center text-muted-foreground">Loading subscribers...</div>
          ) : error ? (
            <div className="p-12 text-center text-destructive">Failed to load subscribers.</div>
          ) : !subscribers || subscribers.length === 0 ? (
            <div className="p-12 text-center">
              <Rss className="h-10 w-10 mx-auto mb-3 text-muted-foreground/40" />
              <p className="text-muted-foreground">No subscribers yet.</p>
              <p className="text-sm text-muted-foreground/60 mt-1">Subscribers will appear here once someone signs up via the blog.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/30">
                    <th className="text-left px-6 py-3 font-medium text-muted-foreground">Email</th>
                    <th className="text-left px-6 py-3 font-medium text-muted-foreground">Source</th>
                    <th className="text-left px-6 py-3 font-medium text-muted-foreground">Confirmed</th>
                    <th className="text-left px-6 py-3 font-medium text-muted-foreground">Subscribed</th>
                  </tr>
                </thead>
                <tbody>
                  {subscribers.map((sub) => (
                    <tr key={sub.id} className="border-b border-border/50 hover:bg-secondary/20 transition-colors">
                      <td className="px-6 py-3 font-medium">{sub.email}</td>
                      <td className="px-6 py-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-secondary text-secondary-foreground capitalize">
                          {sub.source}
                        </span>
                      </td>
                      <td className="px-6 py-3">
                        {sub.confirmedAt ? (
                          <span className="text-green-600 font-medium">Yes</span>
                        ) : (
                          <span className="text-muted-foreground">Pending</span>
                        )}
                      </td>
                      <td className="px-6 py-3 text-muted-foreground">
                        {new Date(sub.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </AdminDashboardLayout>
  );
}
