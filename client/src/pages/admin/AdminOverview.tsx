import { useEffect } from "react";
import AdminDashboardLayout from "@/components/AdminDashboardLayout";
import { Card } from "@/components/ui/card";
import { FileDown, Mail, Eye, TrendingUp } from "lucide-react";

export default function AdminOverview() {
  useEffect(() => {
    document.title = "Admin Dashboard - Horizon Analytics";
  }, []);

  // Placeholder stats - will be populated with real data in Phase 2
  const stats = [
    {
      label: "Total Page Views",
      value: "0",
      icon: Eye,
      change: "+0%",
      changeType: "neutral" as "positive" | "negative" | "neutral",
    },
    {
      label: "PDF Downloads",
      value: "0",
      icon: FileDown,
      change: "+0%",
      changeType: "neutral" as "positive" | "negative" | "neutral",
    },
    {
      label: "Contact Forms",
      value: "0",
      icon: Mail,
      change: "+0%",
      changeType: "neutral" as "positive" | "negative" | "neutral",
    },
    {
      label: "Active Experiments",
      value: "0",
      icon: TrendingUp,
      change: "0 running",
      changeType: "neutral" as "positive" | "negative" | "neutral",
    },
  ];

  return (
    <AdminDashboardLayout>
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
                <span
                  className={`text-sm font-medium ${
                    stat.changeType === "positive"
                      ? "text-green-600"
                      : stat.changeType === "negative"
                        ? "text-red-600"
                        : "text-muted-foreground"
                  }`}
                >
                  {stat.change}
                </span>
              </div>
              <h3 className="text-2xl font-bold mb-1">{stat.value}</h3>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </Card>
          ))}
        </div>

        {/* Coming Soon Notice */}
        <Card className="p-8 text-center">
          <h2 className="text-xl font-semibold mb-2">
            Analytics Dashboard Coming Soon
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            The analytics infrastructure is in place. Phase 2 will add
            interactive charts showing PDF download trends, contact form
            analytics, page view metrics, and A/B testing management. Navigate
            using the sidebar to explore individual sections (currently showing
            placeholder data).
          </p>
        </Card>
      </div>
    </AdminDashboardLayout>
  );
}
