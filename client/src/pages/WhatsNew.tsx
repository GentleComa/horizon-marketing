/*
 * Design: "Warm Precision" — What's New / Changelog
 * Brand: Startup Anthology. Gold #bb935b
 * Data: Fetched from changelog_entries table via tRPC
 */
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND, IMAGES, SIGNUP_URL } from "@/lib/constants";
import { SITE_NAME } from "@shared/const";
import { Helmet } from "react-helmet-async";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useState } from "react";

type ChangeType = "new" | "improved" | "fix";
type FilterType = ChangeType | "all";

const TYPE_CONFIG: Record<
  ChangeType,
  { label: string; bg: string; text: string }
> = {
  new: { label: "New", bg: "#bb935b18", text: "#bb935b" },
  improved: { label: "Improved", bg: "#3b82f618", text: "#3b82f6" },
  fix: { label: "Fix", bg: "#22c55e18", text: "#22c55e" },
};

const FILTER_OPTIONS: { key: FilterType; label: string }[] = [
  { key: "all", label: "All" },
  { key: "new", label: "New" },
  { key: "improved", label: "Improved" },
  { key: "fix", label: "Fix" },
];

export default function WhatsNew() {
  const { data: entries = [], isLoading } = trpc.changelog.list.useQuery();
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");

  // Filter entries by type before grouping
  const filteredEntries =
    activeFilter === "all"
      ? entries
      : entries.filter(e => e.type === activeFilter);

  // Group entries by version, preserving insertion order (latest first)
  const grouped = filteredEntries.reduce<
    Record<string, { version: string; date: string; items: typeof entries }>
  >((acc, entry) => {
    if (!acc[entry.version]) {
      acc[entry.version] = {
        version: entry.version,
        date: entry.date,
        items: [],
      };
    }
    acc[entry.version].items.push(entry);
    return acc;
  }, {});

  // Sort versions: latest first (by first entry's createdAt, descending)
  const releases = Object.values(grouped).reverse();

  // Count entries per type for badge counts
  const typeCounts = entries.reduce<Record<FilterType, number>>(
    (acc, e) => {
      acc[e.type as ChangeType] = (acc[e.type as ChangeType] || 0) + 1;
      acc.all = (acc.all || 0) + 1;
      return acc;
    },
    { all: 0, new: 0, improved: 0, fix: 0 }
  );

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>What's New — Startup Anthology</title>
        <meta
          name="description"
          content="See the latest updates to StartupAnthology.com and Horizon — new features, improvements, and fixes."
        />
        <link rel="canonical" href="https://startupanthology.com/whats-new" />
        <meta property="og:title" content="What's New — Startup Anthology" />
        <meta
          property="og:description"
          content="Latest updates to StartupAnthology.com and Horizon."
        />
        <meta
          property="og:url"
          content="https://startupanthology.com/whats-new"
        />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={IMAGES.dashboardShowcase} />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={IMAGES.dashboardShowcase} />
      </Helmet>

      <Nav />
      <main className="pt-16">
        {/* Hero */}
        <section className="py-16 border-b border-border/50">
          <div className="max-w-3xl mx-auto px-4">
            <p
              className="text-sm font-medium uppercase tracking-wider mb-3"
              style={{ color: BRAND.gold }}
            >
              Changelog
            </p>
            <h1 className="text-4xl font-bold mb-4">What's New</h1>
            <p className="text-muted-foreground text-lg">
              Updates to StartupAnthology.com and Horizon. New features,
              content, and fixes — in order.
            </p>
          </div>
        </section>

        {/* Filter Pills */}
        <section className="py-6 border-b border-border/50 bg-secondary/20">
          <div className="max-w-3xl mx-auto px-4">
            <div className="flex flex-wrap gap-2">
              {FILTER_OPTIONS.map(({ key, label }) => {
                const isActive = activeFilter === key;
                const count = typeCounts[key] || 0;
                return (
                  <button
                    key={key}
                    onClick={() => setActiveFilter(key)}
                    className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border ${
                      isActive
                        ? "border-transparent text-white shadow-sm"
                        : "border-border/60 bg-card text-muted-foreground hover:text-foreground hover:border-border"
                    }`}
                    style={
                      isActive
                        ? {
                            backgroundColor: BRAND.gold,
                            borderColor: BRAND.gold,
                          }
                        : undefined
                    }
                  >
                    {label}
                    {count > 0 && (
                      <span
                        className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-secondary text-muted-foreground"
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Releases */}
        <section className="py-16">
          <div className="max-w-3xl mx-auto px-4">
            {isLoading ? (
              <div className="space-y-12">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex gap-5 animate-pulse">
                    <div className="w-6 h-6 rounded-full bg-border shrink-0 mt-1" />
                    <div className="flex-1 space-y-3">
                      <div className="h-4 bg-border rounded w-32" />
                      <div className="h-6 bg-border rounded w-64" />
                      <div className="space-y-2">
                        <div className="h-3 bg-border rounded w-full" />
                        <div className="h-3 bg-border rounded w-5/6" />
                        <div className="h-3 bg-border rounded w-4/6" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : releases.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-muted-foreground text-lg mb-3">
                  No {activeFilter !== "all" ? `"${activeFilter}" ` : ""}entries
                  yet.
                </p>
                {activeFilter !== "all" && (
                  <button
                    onClick={() => setActiveFilter("all")}
                    className="text-sm font-medium underline underline-offset-4"
                    style={{ color: BRAND.gold }}
                  >
                    Clear filter
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-12">
                {releases.map((release, i) => (
                  <div key={release.version} className="relative">
                    {/* Timeline connector */}
                    {i < releases.length - 1 && (
                      <div className="absolute left-[11px] top-10 bottom-0 w-px bg-border/60" />
                    )}

                    <div className="flex gap-5">
                      {/* Timeline dot */}
                      <div
                        className="w-6 h-6 rounded-full border-2 shrink-0 mt-1"
                        style={{
                          borderColor:
                            i === 0 ? BRAND.gold : "hsl(var(--border))",
                          backgroundColor:
                            i === 0 ? BRAND.gold : "hsl(var(--background))",
                        }}
                      />

                      <div className="flex-1 pb-2">
                        {/* Header */}
                        <div className="flex flex-wrap items-baseline gap-3 mb-1">
                          <span
                            className="text-sm font-mono font-semibold px-2 py-0.5 rounded"
                            style={{
                              backgroundColor: `${BRAND.gold}15`,
                              color: BRAND.gold,
                            }}
                          >
                            {release.version}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            {release.date}
                          </span>
                        </div>
                        {/* Use the title of the first entry as the release headline */}
                        <h2 className="text-xl font-bold mb-4">
                          {release.items[0]?.title}
                        </h2>

                        {/* Changes */}
                        <ul className="space-y-2.5">
                          {release.items.map(entry => {
                            const cfg =
                              TYPE_CONFIG[entry.type as ChangeType] ??
                              TYPE_CONFIG.new;
                            return (
                              <li
                                key={entry.id}
                                className="flex items-start gap-3"
                              >
                                <span
                                  className="text-xs font-semibold px-2 py-0.5 rounded shrink-0 mt-0.5"
                                  style={{
                                    backgroundColor: cfg.bg,
                                    color: cfg.text,
                                  }}
                                >
                                  {cfg.label}
                                </span>
                                <span className="text-sm text-foreground leading-relaxed">
                                  {entry.description}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 border-t border-border/50 bg-secondary/30">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <h2 className="text-2xl font-bold mb-3">Ready to try Horizon?</h2>
            <p className="text-muted-foreground mb-6 text-sm">
              Beta open now. Free plan available. No credit card required.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <a href={SIGNUP_URL("beta")} className="no-underline">
                <Button
                  className="text-white"
                  style={{ backgroundColor: BRAND.gold }}
                >
                  Join Beta
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </a>
              <Link href="/features">
                <Button variant="outline">See All Features</Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
