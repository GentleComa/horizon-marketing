/*
 * Design: "Warm Precision" — What's New / Changelog
 * Brand: Startup Anthology. Gold #bb935b
 */
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND } from "@/lib/constants";
import { Helmet } from "react-helmet-async";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type ChangeType = "new" | "improvement" | "fix";

interface Change {
  type: ChangeType;
  text: string;
}

interface Release {
  version: string;
  date: string;
  headline: string;
  changes: Change[];
}

const RELEASES: Release[] = [
  {
    version: "v1.9",
    date: "February 27, 2026",
    headline: "Contractor/Construction model, blog, and educational guides",
    changes: [
      { type: "new", text: "Contractor/Construction added as the 9th supported business model — includes job costing, overhead recovery rate, and backlog coverage benchmarks." },
      { type: "new", text: "12 original blog articles covering SaaS runway, marketplace GMV, cash flow gaps, scenario planning, hiring budgets, LTV:CAC, and more." },
      { type: "new", text: "Three Educational Guides: Getting Started with Financial Modeling, How to Build a SaaS Financial Model, and Understanding Your Financial Statements." },
      { type: "new", text: "RSS feed at /feed.xml with autodiscovery for feed readers." },
      { type: "new", text: "Email subscribe form on the blog index — one email per new article, no spam." },
      { type: "improvement", text: "Blog category filter lets you browse by SaaS, Property, Strategy, and more." },
      { type: "improvement", text: "Related articles at the bottom of each blog post now show content from the same category." },
      { type: "improvement", text: "Resources page now includes a Latest Articles section and links to all three guides." },
      { type: "improvement", text: "Navigation updated with a Resources dropdown — Guides, Blog, and Methodology in one place." },
    ],
  },
  {
    version: "v1.8",
    date: "February 22, 2026",
    headline: "Full site SEO audit and copy improvements",
    changes: [
      { type: "improvement", text: "Open Graph and Twitter Card meta tags added to all public pages." },
      { type: "improvement", text: "Page titles and meta descriptions updated across all 8 public pages for better search visibility." },
      { type: "improvement", text: "Hero and body copy tightened across Home, Features, Pricing, About, Resources, and Contact." },
      { type: "fix", text: "Removed placeholder social proof section that was showing italic dummy text to all visitors." },
      { type: "fix", text: "Footer copy updated to correctly prioritize startup employees over founders as the primary audience." },
      { type: "improvement", text: "Methodology PDF regenerated to include Contractor/Construction as the 9th business type." },
    ],
  },
  {
    version: "v1.7",
    date: "February 14, 2026",
    headline: "Contact form automation and lead scoring",
    changes: [
      { type: "new", text: "Contact form submissions now trigger automated Gmail replies, Slack notifications, and Google Calendar follow-up events for demo requests." },
      { type: "new", text: "Lead scoring system assigns priority scores based on email domain, topic, and message content." },
      { type: "new", text: "hCaptcha spam protection added to the contact form." },
      { type: "new", text: "Admin dashboard updated with contact form analytics showing lead scores, topics, and submission trends." },
      { type: "improvement", text: "Contact form topic list updated to include all 9 supported business types." },
    ],
  },
  {
    version: "v1.6",
    date: "February 7, 2026",
    headline: "Admin dashboard and analytics",
    changes: [
      { type: "new", text: "Admin dashboard with page view analytics, PDF download tracking, and user management." },
      { type: "new", text: "MFA (multi-factor authentication) for admin accounts." },
      { type: "new", text: "A/B testing infrastructure for experimenting with landing page copy and CTAs." },
      { type: "new", text: "Site content management — update text and images from the dashboard without a code deploy." },
    ],
  },
  {
    version: "v1.5",
    date: "January 24, 2026",
    headline: "Methodology report and resources page",
    changes: [
      { type: "new", text: "Methodology page explaining Horizon's financial modeling approach — calculus-inspired, rate-of-change framework." },
      { type: "new", text: "Downloadable Methodology Report (PDF) with benchmarks for all supported business types." },
      { type: "new", text: "Resources page with tools, reports, and educational content." },
      { type: "improvement", text: "PDF download tracking added — see which resources are most popular in the admin dashboard." },
    ],
  },
  {
    version: "v1.0",
    date: "January 10, 2026",
    headline: "StartupAnthology.com launches",
    changes: [
      { type: "new", text: "Marketing site live at startupanthology.com — Home, Features, Pricing, About, and Contact pages." },
      { type: "new", text: "Horizon presented as Startup Anthology's flagship financial modeling platform." },
      { type: "new", text: "Eight business types supported at launch: SaaS, E-Commerce, Marketplace, Professional Services, Land Development, Real Estate, Homestead Development, and Custom." },
      { type: "new", text: "Live demo link and free plan CTA throughout the site." },
    ],
  },
];

const TYPE_CONFIG: Record<ChangeType, { label: string; bg: string; text: string }> = {
  new: { label: "New", bg: "#bb935b18", text: "#bb935b" },
  improvement: { label: "Improved", bg: "#3b82f618", text: "#3b82f6" },
  fix: { label: "Fix", bg: "#22c55e18", text: "#22c55e" },
};

export default function WhatsNew() {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>What's New — Startup Anthology</title>
        <meta name="description" content="See the latest updates to StartupAnthology.com and Horizon — new features, improvements, and fixes." />
        <link rel="canonical" href="https://startupanthology.com/whats-new" />
        <meta property="og:title" content="What's New — Startup Anthology" />
        <meta property="og:description" content="Latest updates to StartupAnthology.com and Horizon." />
        <meta property="og:url" content="https://startupanthology.com/whats-new" />
      </Helmet>

      <Nav />
      <main className="pt-16">

        {/* Hero */}
        <section className="py-16 border-b border-border/50">
          <div className="max-w-3xl mx-auto px-4">
            <p className="text-sm font-medium uppercase tracking-wider mb-3" style={{ color: BRAND.gold }}>
              Changelog
            </p>
            <h1 className="text-4xl font-bold mb-4">What's New</h1>
            <p className="text-muted-foreground text-lg">
              Updates to StartupAnthology.com and Horizon. New features, content, and fixes — in order.
            </p>
          </div>
        </section>

        {/* Releases */}
        <section className="py-16">
          <div className="max-w-3xl mx-auto px-4">
            <div className="space-y-12">
              {RELEASES.map((release, i) => (
                <div key={release.version} className="relative">
                  {/* Timeline connector */}
                  {i < RELEASES.length - 1 && (
                    <div className="absolute left-[11px] top-10 bottom-0 w-px bg-border/60" />
                  )}

                  <div className="flex gap-5">
                    {/* Timeline dot */}
                    <div
                      className="w-6 h-6 rounded-full border-2 shrink-0 mt-1"
                      style={{
                        borderColor: i === 0 ? BRAND.gold : "hsl(var(--border))",
                        backgroundColor: i === 0 ? BRAND.gold : "hsl(var(--background))",
                      }}
                    />

                    <div className="flex-1 pb-2">
                      {/* Header */}
                      <div className="flex flex-wrap items-baseline gap-3 mb-1">
                        <span
                          className="text-sm font-mono font-semibold px-2 py-0.5 rounded"
                          style={{ backgroundColor: `${BRAND.gold}15`, color: BRAND.gold }}
                        >
                          {release.version}
                        </span>
                        <span className="text-sm text-muted-foreground">{release.date}</span>
                      </div>
                      <h2 className="text-xl font-bold mb-4">{release.headline}</h2>

                      {/* Changes */}
                      <ul className="space-y-2.5">
                        {release.changes.map((change, j) => {
                          const cfg = TYPE_CONFIG[change.type];
                          return (
                            <li key={j} className="flex items-start gap-3">
                              <span
                                className="text-xs font-semibold px-2 py-0.5 rounded shrink-0 mt-0.5"
                                style={{ backgroundColor: cfg.bg, color: cfg.text }}
                              >
                                {cfg.label}
                              </span>
                              <span className="text-sm text-foreground leading-relaxed">{change.text}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 border-t border-border/50 bg-secondary/30">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <h2 className="text-2xl font-bold mb-3">Ready to try Horizon?</h2>
            <p className="text-muted-foreground mb-6 text-sm">
              Free plan available. No credit card required.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <a href="https://horizon.startupanthology.com" className="no-underline">
                <Button className="text-white" style={{ backgroundColor: BRAND.gold }}>
                  Try Horizon Free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </a>
              <Link href="/features">
                <Button variant="outline">
                  See All Features
                </Button>
              </Link>
            </div>
          </div>
        </section>

      </main>
      <Footer />
    </div>
  );
}
