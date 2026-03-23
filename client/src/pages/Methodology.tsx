/**
 * Design: "Warm Precision" — Methodology Page
 * Positioning: Transparent, broader-audience. How Horizon scores your financial health.
 * Brand: Startup Anthology. Gold #bb935b
 */
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import DownloadForm from "@/components/DownloadForm";
import { BRAND, IMAGES, SIGNUP_URL } from "@/lib/constants";
import { SITE_NAME } from "@shared/const";
import {
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Shield,
  Activity,
  BarChart3,
  AlertTriangle,
  Layers,
  Target,
  Brain,
} from "lucide-react";
import { Helmet } from "react-helmet-async";

const SCORE_SCALE = [
  {
    range: "80 – 100",
    label: "Excellent",
    color: "#22c55e",
    meaning:
      "Strong financial position across key metrics. Well-positioned for growth.",
  },
  {
    range: "60 – 79",
    label: "Good",
    color: "#84cc16",
    meaning: "Solid fundamentals with room for improvement in specific areas.",
  },
  {
    range: "40 – 59",
    label: "Fair",
    color: "#eab308",
    meaning: "Mixed signals. Some metrics are healthy, others need attention.",
  },
  {
    range: "20 – 39",
    label: "Needs Attention",
    color: "#f97316",
    meaning: "Multiple areas of concern. Prioritize the flagged action items.",
  },
  {
    range: "1 – 19",
    label: "Critical",
    color: "#ef4444",
    meaning: "Immediate action required. Review the report's recommendations.",
  },
];

const AI_OUTPUTS = [
  {
    label: "Health Score",
    desc: "A number from 1 to 100 based on your financial data",
  },
  {
    label: "Health Label",
    desc: "Plain-language rating of your financial position",
  },
  { label: "Key Strengths", desc: "Where your model is performing well" },
  {
    label: "Areas of Concern",
    desc: "Metrics that need attention, with severity levels",
  },
  {
    label: "Action Items",
    desc: "Prioritized recommendations with timeframes",
  },
  {
    label: "Benchmark Comparisons",
    desc: "Your values vs. industry standards",
  },
  {
    label: "Forecast Outlook",
    desc: "Forward-looking assessment with risks and opportunities",
  },
  {
    label: "Data Audit Warnings",
    desc: "Flags for inputs that look unusual or out of range",
  },
];

const BUSINESS_TYPES = [
  "SaaS",
  "E-Commerce",
  "Professional Services",
  "Marketplace",
  "Contractor",
  "Land Development",
  "Homestead Development",
  "Real Estate",
  "Equipment Leasing",
  "Insurance Broker",
  "Custom",
];

export default function Methodology() {
  return (
    <div className="min-h-screen flex flex-col">
      <Helmet>
        <title>
          Methodology — How Horizon Scores Your Financial Health | Startup
          Anthology
        </title>
        <meta
          name="description"
          content="How Horizon's Health Score works: a two-path scoring system with AI-driven analysis and deterministic fallback, calibrated for 11 business types with industry-specific benchmarks."
        />
        <meta
          name="keywords"
          content="financial health score, financial scoring methodology, AI financial analysis, business benchmarks, financial transparency, Horizon methodology"
        />
        <meta
          property="og:title"
          content="Methodology — How Horizon Scores Your Financial Health"
        />
        <meta
          property="og:description"
          content="Transparent documentation of Horizon's Health Score methodology. AI-driven analysis calibrated for 11 business types."
        />
        <meta property="og:type" content="article" />
        <meta property="og:image" content={IMAGES.dashboardShowcase} />
        <meta
          property="og:url"
          content="https://startupanthology.com/methodology"
        />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={IMAGES.dashboardShowcase} />
        <meta
          name="twitter:title"
          content="Methodology — How Horizon Scores Your Financial Health"
        />
        <meta
          name="twitter:description"
          content="Transparent documentation of Horizon's Health Score methodology. AI-driven analysis calibrated for 11 business types."
        />
        <link rel="canonical" href="https://startupanthology.com/methodology" />
      </Helmet>
      <Nav />
      <main className="pt-16 flex-1">
        {/* ─── HERO ─── */}
        <section className="py-24 lg:py-32">
          <div className="max-w-4xl mx-auto px-4">
            <p
              className="text-sm font-medium uppercase tracking-wider mb-4"
              style={{ color: BRAND.gold }}
            >
              Transparency Report
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6 leading-tight">
              How We Score Your
              <br />
              <span style={{ color: BRAND.gold }}>Financial Health</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
              Every Horizon model includes a Health Score. This page documents
              how it works, what it measures, and why we built it the way we
              did. No black boxes.
            </p>
          </div>
        </section>

        {/* ─── WHY A HEALTH SCORE ─── */}
        <section className="py-16 bg-secondary/30">
          <div className="max-w-4xl mx-auto px-4">
            <p
              className="text-sm font-medium uppercase tracking-wider mb-3"
              style={{ color: BRAND.gold }}
            >
              The Problem
            </p>
            <h2 className="text-3xl font-bold mb-6">
              Financial Models Are Only Useful If You Can Read Them
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Most people build a financial model and then stare at it. Revenue
              is up, expenses are up, cash is... somewhere. The numbers exist,
              but the meaning doesn't jump out.
            </p>
            <p className="text-muted-foreground leading-relaxed mb-4">
              The Health Score solves this. It reads your model the way a
              financial analyst would, compares your metrics against industry
              benchmarks, and gives you a single number (1 to 100) plus a
              structured report explaining what's working, what isn't, and what
              to do next.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              It's not a credit score. It's not a valuation. It's a diagnostic
              tool that tells you where your business stands financially, right
              now.
            </p>
          </div>
        </section>

        {/* ─── TWO-PATH SYSTEM ─── */}
        <section className="py-16">
          <div className="max-w-4xl mx-auto px-4">
            <p
              className="text-sm font-medium uppercase tracking-wider mb-3"
              style={{ color: BRAND.gold }}
            >
              How It Works
            </p>
            <h2 className="text-3xl font-bold mb-4">Two-Path Scoring System</h2>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Every Health Score is generated through a two-path system. The
              primary path uses AI. The backup path uses fixed rules. You always
              get a score.
            </p>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-6 rounded-lg border border-border bg-background">
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${BRAND.gold}20` }}
                  >
                    <Brain className="h-5 w-5" style={{ color: BRAND.gold }} />
                  </div>
                  <h3 className="text-xl font-bold">AI-Driven Analysis</h3>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-3">
                  Your KPIs are sent to an AI financial analyst that specializes
                  in your business type. It scores your metrics against real
                  industry benchmarks and returns a structured assessment.
                </p>
                <p className="text-sm text-muted-foreground">
                  The AI receives industry-specific context, so a SaaS model is
                  evaluated differently than a real estate project or a
                  contracting business.
                </p>
              </div>

              <div className="p-6 rounded-lg border border-border bg-background">
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${BRAND.gold}20` }}
                  >
                    <Shield className="h-5 w-5" style={{ color: BRAND.gold }} />
                  </div>
                  <h3 className="text-xl font-bold">Deterministic Fallback</h3>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-3">
                  If the AI is unavailable, a rules-based system takes over. It
                  evaluates your core financial metrics using transparent, fixed
                  rules to produce a consistent score.
                </p>
                <p className="text-sm text-muted-foreground">
                  The result uses the same 1-to-100 scale and the same health
                  labels, so your experience stays consistent regardless of
                  which path runs.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── WHAT THE AI EVALUATES ─── */}
        <section className="py-16 bg-secondary/30">
          <div className="max-w-4xl mx-auto px-4">
            <p
              className="text-sm font-medium uppercase tracking-wider mb-3"
              style={{ color: BRAND.gold }}
            >
              The Report
            </p>
            <h2 className="text-3xl font-bold mb-4">What the AI Evaluates</h2>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              The Health Score isn't just a number. It's a structured report
              covering multiple dimensions of your financial position.
            </p>

            <ul className="space-y-3">
              {AI_OUTPUTS.map(item => (
                <li
                  key={item.label}
                  className="flex items-start gap-3 p-4 rounded-lg border border-border bg-background"
                >
                  <CheckCircle2
                    className="h-5 w-5 shrink-0 mt-0.5"
                    style={{ color: BRAND.gold }}
                  />
                  <div>
                    <span className="font-bold">{item.label}</span>
                    <span className="text-muted-foreground">
                      {" "}
                      — {item.desc}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ─── INDUSTRY-SPECIFIC ─── */}
        <section className="py-16">
          <div className="max-w-4xl mx-auto px-4">
            <p
              className="text-sm font-medium uppercase tracking-wider mb-3"
              style={{ color: BRAND.gold }}
            >
              Calibrated by Business Type
            </p>
            <h2 className="text-3xl font-bold mb-4">
              11 Business Types, 11 Sets of Benchmarks
            </h2>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              "Healthy" looks different for every business. A SaaS company's
              gross margin target has nothing in common with a land developer's
              absorption rate. The AI analyst receives industry-specific
              context, benchmarks, and focus areas for each model type.
            </p>

            <div className="grid sm:grid-cols-3 md:grid-cols-3 gap-3 mb-8">
              {BUSINESS_TYPES.map(type => (
                <div
                  key={type}
                  className="px-4 py-3 rounded-lg border border-border bg-secondary/50 text-center font-medium text-sm"
                >
                  {type}
                </div>
              ))}
            </div>

            <div className="p-5 rounded-lg border border-border bg-background">
              <div className="flex items-start gap-3">
                <Layers
                  className="h-5 w-5 shrink-0 mt-0.5"
                  style={{ color: BRAND.gold }}
                />
                <div>
                  <p className="font-medium mb-1">
                    Example: SaaS vs. Real Estate
                  </p>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    A SaaS model is scored on MRR growth, churn rate, LTV/CAC
                    ratio, and gross margin. A real estate model is scored on
                    vacancy rate, rent escalation, NOI, and cap rate. Same
                    scoring engine, completely different inputs and benchmarks.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── SCORE SCALE ─── */}
        <section className="py-16 bg-secondary/30">
          <div className="max-w-4xl mx-auto px-4">
            <p
              className="text-sm font-medium uppercase tracking-wider mb-3"
              style={{ color: BRAND.gold }}
            >
              The Scale
            </p>
            <h2 className="text-3xl font-bold mb-4">Score Scale: 1 to 100</h2>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              The score maps to five health labels. Each label comes with
              context about what it means for your business.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr
                    className="border-b-2"
                    style={{ borderColor: BRAND.gold }}
                  >
                    <th className="text-left py-3 px-4 font-bold">Score</th>
                    <th className="text-left py-3 px-4 font-bold">Label</th>
                    <th className="text-left py-3 px-4 font-bold hidden sm:table-cell">
                      What It Means
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {SCORE_SCALE.map(row => (
                    <tr key={row.range} className="border-b border-border">
                      <td className="py-3 px-4 font-medium whitespace-nowrap">
                        {row.range}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: row.color }}
                          />
                          {row.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground text-sm hidden sm:table-cell">
                        {row.meaning}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ─── DATA AUDITING ─── */}
        <section className="py-16">
          <div className="max-w-4xl mx-auto px-4">
            <p
              className="text-sm font-medium uppercase tracking-wider mb-3"
              style={{ color: BRAND.gold }}
            >
              Quality Control
            </p>
            <h2 className="text-3xl font-bold mb-4">Automatic Data Auditing</h2>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              After the AI generates its analysis, the system runs an
              independent data audit. It compares your key metrics against
              typical industry ranges for your business type. If any value looks
              unusual, a warning is added to your report with a suggestion to
              review the relevant inputs.
            </p>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              This catches data entry errors and makes sure your score reflects
              your actual business, not a typo.
            </p>

            <div className="grid sm:grid-cols-2 gap-4">
              {[
                {
                  Icon: BarChart3,
                  title: "Benchmark Ranges",
                  desc: "Each metric is compared against calibrated ranges for your specific business type.",
                },
                {
                  Icon: AlertTriangle,
                  title: "Outlier Detection",
                  desc: "Values outside expected ranges are flagged with a suggestion to double-check the input.",
                },
                {
                  Icon: Activity,
                  title: "Cross-Metric Checks",
                  desc: "The audit looks for inconsistencies between related metrics (e.g., revenue vs. headcount).",
                },
                {
                  Icon: Target,
                  title: "Completeness Flags",
                  desc: "Missing or zero-value inputs that could skew the score are called out in the report.",
                },
              ].map(({ Icon, title, desc }) => (
                <div
                  key={title}
                  className="p-5 rounded-lg border border-border bg-background"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <Icon
                      className="h-5 w-5 shrink-0"
                      style={{ color: BRAND.gold }}
                    />
                    <h3 className="font-bold">{title}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── BENCHMARKS ─── */}
        <section className="py-16 bg-secondary/30">
          <div className="max-w-4xl mx-auto px-4">
            <p
              className="text-sm font-medium uppercase tracking-wider mb-3"
              style={{ color: BRAND.gold }}
            >
              Benchmarks
            </p>
            <h2 className="text-3xl font-bold mb-4">Industry Benchmarks</h2>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              The scoring system uses industry-calibrated benchmark ranges for
              core financial metrics. These ranges vary by business type and are
              used by both the AI analyst and the fallback scoring system.
            </p>

            <div className="grid sm:grid-cols-2 gap-4 mb-8">
              {[
                "Gross Margin",
                "LTV/CAC Ratio",
                "Cash Runway",
                "Net Margin",
                "Revenue Growth",
                "Burn Rate",
              ].map(metric => (
                <div
                  key={metric}
                  className="p-4 rounded-lg border border-border bg-background text-center font-semibold text-sm"
                >
                  {metric}
                </div>
              ))}
            </div>

            <blockquote
              className="border-l-4 pl-4 py-2 text-muted-foreground text-sm"
              style={{ borderColor: BRAND.gold }}
            >
              The specific ranges for each business type (e.g., SaaS gross
              margin targets vs. contractor gross margin targets) are available
              in the full methodology report.
            </blockquote>
          </div>
        </section>

        {/* ─── FALLBACK SCORING ─── */}
        <section className="py-16">
          <div className="max-w-4xl mx-auto px-4">
            <p
              className="text-sm font-medium uppercase tracking-wider mb-3"
              style={{ color: BRAND.gold }}
            >
              Reliability
            </p>
            <h2 className="text-3xl font-bold mb-4">Fallback Scoring</h2>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              When the AI analyst is unavailable, the system falls back to a
              deterministic scoring method. It starts at a neutral baseline and
              adjusts based on your core financial metrics: runway, revenue
              trajectory, unit economics, and margins.
            </p>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              The result is always a score between 1 and 100, using the same
              health labels as the AI-driven path. You never see a blank report.
            </p>

            <blockquote
              className="border-l-4 pl-4 py-2 text-muted-foreground text-sm"
              style={{ borderColor: BRAND.gold }}
            >
              The exact rules, point values, and conditions used in the fallback
              system are documented in the full methodology report.
            </blockquote>
          </div>
        </section>

        {/* ─── DOWNLOAD FORM ─── */}
        <section className="py-20 bg-secondary/30">
          <div className="max-w-2xl mx-auto px-4">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold mb-4">
                Download the Complete Methodology Report
              </h2>
              <p className="text-lg text-muted-foreground">
                The full PDF includes exact benchmark ranges for all 11 business
                types, detailed KPI lists, fallback scoring rules, data audit
                thresholds, and AI prompt templates.
              </p>
            </div>
            <DownloadForm />
          </div>
        </section>

        {/* ─── CTA ─── */}
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">See It in Action</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Build a model, run the Health Score, and see the full report. Free
              plan includes everything you need to get started.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <a href={SIGNUP_URL("beta")}>
                <Button
                  size="lg"
                  style={{ backgroundColor: BRAND.gold }}
                  className="text-white"
                >
                  Join Beta
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </a>
              <Link href="/demo">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-border bg-background/50"
                >
                  See Live Demo
                </Button>
              </Link>
            </div>

            {/* SA Logo */}
            <div className="mt-16 flex justify-center">
              <img
                src={BRAND.logoHorizontalBlack}
                alt="Startup Anthology"
                className="h-20 opacity-60 dark:hidden"
              />
              <img
                src={BRAND.logoHorizontalWhite}
                alt="Startup Anthology"
                className="h-20 opacity-60 hidden dark:block"
              />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
