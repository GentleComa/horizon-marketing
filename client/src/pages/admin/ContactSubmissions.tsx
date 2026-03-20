import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import {
  Mail,
  Building2,
  Phone,
  Clock,
  ChevronDown,
  ChevronUp,
  Search,
  Filter,
} from "lucide-react";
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

const PRIORITY_COLORS: Record<string, string> = {
  high: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  medium:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  low: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
};

const STATUS_COLORS: Record<string, string> = {
  new: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  read: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  replied:
    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  archived: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
};

const STATUS_LABELS: Record<string, string> = {
  new: "New",
  read: "Read",
  replied: "Replied",
  archived: "Archived",
};

export default function ContactSubmissions() {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [topicFilter, setTopicFilter] = useState<string>("all");

  useEffect(() => {
    document.title = "Contact Submissions - Admin Dashboard";
  }, []);

  const { data: submissions, isLoading } =
    trpc.analytics.contactSubmissions.useQuery();

  const filtered = (submissions ?? []).filter(s => {
    const matchesSearch =
      !searchQuery ||
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.company?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);

    const matchesTopic = topicFilter === "all" || s.topic === topicFilter;

    return matchesSearch && matchesTopic;
  });

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Contact Submissions</h1>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  const allSubmissions = submissions ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Contact Submissions</h1>
        <p className="text-muted-foreground">
          {allSubmissions.length} total submission
          {allSubmissions.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Total</p>
          <p className="text-2xl font-bold">{allSubmissions.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">New</p>
          <p className="text-2xl font-bold">
            {allSubmissions.filter(s => s.status === "new").length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Demo Requests</p>
          <p className="text-2xl font-bold">
            {allSubmissions.filter(s => s.topic === "demo_request").length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">High Priority</p>
          <p className="text-2xl font-bold">
            {allSubmissions.filter(s => s.priority === "high").length}
          </p>
        </Card>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name, email, company, or message..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <select
            value={topicFilter}
            onChange={e => setTopicFilter(e.target.value)}
            className="pl-10 pr-8 py-2.5 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50 appearance-none"
          >
            <option value="all">All Topics</option>
            {Object.entries(TOPIC_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Submissions List */}
      {filtered.length === 0 ? (
        <Card className="p-8 text-center">
          <Mail className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
          <h2 className="text-lg font-semibold mb-1">No submissions found</h2>
          <p className="text-sm text-muted-foreground">
            {allSubmissions.length === 0
              ? "Contact form submissions will appear here."
              : "Try adjusting your search or filter."}
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(submission => {
            const isExpanded = expandedId === submission.id;
            const date = new Date(submission.submittedAt);

            return (
              <Card key={submission.id} className="overflow-hidden">
                <button
                  className="w-full text-left p-4 hover:bg-secondary/30 transition-colors"
                  onClick={() =>
                    setExpandedId(isExpanded ? null : submission.id)
                  }
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold">{submission.name}</span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_COLORS[submission.priority] ?? ""}`}
                        >
                          {submission.priority}
                        </span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[submission.status] ?? ""}`}
                        >
                          {STATUS_LABELS[submission.status] ??
                            submission.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                        <span>{submission.email}</span>
                        <span className="text-xs px-1.5 py-0.5 bg-secondary rounded">
                          {TOPIC_LABELS[submission.topic] ?? submission.topic}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                        {submission.message}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {date.toLocaleDateString()}
                        </div>
                        {submission.leadScore > 0 && (
                          <p
                            className="text-xs mt-0.5"
                            style={{ color: BRAND.gold }}
                          >
                            Score: {submission.leadScore}
                          </p>
                        )}
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-4 pb-4 border-t border-border/50 pt-4 space-y-4">
                    {/* Contact Details */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <a
                          href={`mailto:${submission.email}`}
                          className="hover:underline"
                        >
                          {submission.email}
                        </a>
                      </div>
                      {submission.company && (
                        <div className="flex items-center gap-2 text-sm">
                          <Building2 className="h-4 w-4 text-muted-foreground" />
                          {submission.company}
                        </div>
                      )}
                      {submission.phone && (
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <a
                            href={`tel:${submission.phone}`}
                            className="hover:underline"
                          >
                            {submission.phone}
                          </a>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        {date.toLocaleString()}
                      </div>
                    </div>

                    {/* Full Message */}
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                        Message
                      </p>
                      <div className="bg-secondary/40 rounded-lg p-4 text-sm whitespace-pre-wrap">
                        {submission.message}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <a
                        href={`mailto:${submission.email}?subject=Re: ${TOPIC_LABELS[submission.topic] ?? "Your inquiry"} — Startup Anthology`}
                      >
                        <Button
                          size="sm"
                          style={{ backgroundColor: BRAND.gold }}
                          className="text-white"
                        >
                          <Mail className="mr-1.5 h-3.5 w-3.5" />
                          Reply via Email
                        </Button>
                      </a>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
