/*
 * Design: "Warm Precision" — Getting Started Guide
 * This IS StartupAnthology.com. Horizon is the flagship product.
 */
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND, IMAGES, SIGNUP_URL } from "@/lib/constants";
import { SITE_URL } from "@shared/const";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  BarChart3,
  Target,
  TrendingUp,
  FileText,
  Brain,
  AlertCircle,
} from "lucide-react";
import { Helmet } from "react-helmet-async";

const STEPS = [
  {
    number: "01",
    title: "Choose your business type",
    Icon: Target,
    content: `Horizon supports eleven business types: SaaS, E-Commerce, Marketplace, Professional Services, Contractor, Land Development, Real Estate, Homestead Development, Equipment Leasing, Insurance Broker, and Custom. Your choice determines which revenue drivers, KPIs, and benchmark ranges apply to your model.

Pick the type that most closely matches how your business earns money — not what industry you're in. A software consulting firm that charges retainers is a Professional Services model, not SaaS. A property management company that earns rental income is a Real Estate model. If your business spans multiple revenue streams, start with your primary one and use the Custom type to layer in secondary sources.`,
    tip: "Not sure which type fits? The Live Demo shows a working example for each. Spend five minutes there before committing to a type.",
  },
  {
    number: "02",
    title: "Set your time horizon and start date",
    Icon: TrendingUp,
    content: `Horizon models your finances over a rolling period — typically 12, 24, or 36 months. Your start date anchors everything: revenue projections, hiring plans, funding events, and expense ramp-ups all calculate forward from it.

For early-stage companies, 24 months is the most useful window. It's long enough to show a lender or the bank a path to profitability but short enough that your assumptions stay grounded. Anything beyond 36 months in a pre-revenue model is speculation, not forecasting.

If you're already operating, set your start date to the beginning of the current fiscal year and enter your actuals for completed months. Horizon will blend your historical data with forward projections automatically.`,
    tip: "Lenders want to see at least 18 months of cash coverage in your model. If your current projections show less, that's useful information — not a reason to adjust your assumptions.",
  },
  {
    number: "03",
    title: "Configure your revenue drivers",
    Icon: BarChart3,
    content: `Revenue drivers are the inputs that generate your top-line numbers. Every business type has a different set. For SaaS, that's monthly new customers, average contract value, and churn rate. For a contractor, it's active projects, average job value, and project duration. For a marketplace, it's gross merchandise volume and take rate.

Start with conservative estimates. It's easier to explain upside to a lender than to defend an aggressive base case that doesn't materialize. Use the scenario planning feature to model your optimistic case separately — that way your base case stays credible.

Horizon calculates MRR, ARR, revenue run rate, and all downstream metrics automatically once your drivers are set. You don't need to build formulas.`,
    tip: "The single most common mistake in early-stage models is overestimating customer acquisition speed. If you're pre-launch, assume your first 90 days generate fewer customers than you expect.",
  },
  {
    number: "04",
    title: "Build your expense structure",
    Icon: FileText,
    content: `Expenses in Horizon fall into two categories: fixed costs (rent, software subscriptions, salaries) and variable costs (commissions, cost of goods sold, payment processing fees). Variable costs scale with revenue; fixed costs don't.

For each hire, enter the salary and Horizon calculates the fully loaded cost — including payroll taxes, benefits, and overhead — automatically. The default burden rate is 25–30% above base salary, which is accurate for most US-based companies. You can adjust it if your benefits package is significantly above or below average.

Don't try to model every expense on day one. Start with the three or four largest cost categories (usually people, infrastructure, and marketing) and add detail as your model matures.`,
    tip: "Fully loaded cost matters more than salary when you're calculating how long your cash lasts. A $120K employee costs roughly $150–160K all-in. Model it that way from the start.",
  },
  {
    number: "05",
    title: "Add funding and financing events",
    Icon: Brain,
    content: `If you've secured funding or plan to, enter it as a funding event with a date and amount. Horizon adds it to your cash position on that date and factors it into your cash coverage calculation. You can model multiple rounds — an SBA loan, a line of credit, an owner investment — and see how each one extends your cash coverage and changes your monthly expenses.

For loans and lines of credit, enter the principal, interest rate, and repayment schedule. Horizon generates an amortization table and flows the interest expense into your income statement automatically.

If you're self-funded, skip this section. Your cash coverage is determined entirely by your operating cash flow, and Horizon will show you that clearly in the Cash Position chart.`,
    tip: "Model your funding events at the date you expect to close, not the date you start the application. Loan approvals typically take longer than business owners expect.",
  },
  {
    number: "06",
    title: "Read your financial statements",
    Icon: FileText,
    content: `Once your inputs are set, Horizon generates three financial statements: the Income Statement (P&L), the Balance Sheet, and the Cash Flow Statement. These are the same documents lenders, accountants, and the bank use to evaluate a business.

The Income Statement shows revenue minus expenses equals net income (or net loss). The Cash Flow Statement shows when cash actually moves — which is different from when revenue is recognized. The Balance Sheet shows what you own, what you owe, and what's left over.

For most small businesses, the Cash Flow Statement is the most important document. It tells you exactly when your cash runs out, which is the number that drives every other decision.`,
    tip: "If your Income Statement shows profit but your Cash Flow Statement shows negative cash, you have a timing problem. Revenue is recognized before cash is collected. This is common in service businesses with net-30 or net-60 payment terms.",
  },
  {
    number: "07",
    title: "Run scenarios and stress-test your assumptions",
    Icon: AlertCircle,
    content: `Horizon's scenario planning feature lets you create multiple versions of your model — typically a base case, an optimistic case, and a pessimistic case — and compare them side by side.

For each scenario, adjust the assumptions that have the biggest impact on your outcome: customer acquisition rate, churn, average contract value, and time to hire. Don't change everything at once. The goal is to understand which variables your business is most sensitive to, not to model every possible combination.

A well-built pessimistic scenario should show a path that's uncomfortable but survivable. If your worst case shows the business failing in month 6, that's a signal to either secure more funding, cut costs, or revisit your sales assumptions before you run out of time to act.`,
    tip: "Show your lender or business partner all three scenarios, not just the base case. It demonstrates that you understand the risks and have thought through contingencies.",
  },
];

const QUICK_WINS = [
  "Your model is a living document. Update it monthly with actuals.",
  "Export your financial statements as PDFs for lender meetings or bank applications.",
  "Use the Health Score to identify which KPIs need the most attention.",
  "Share your model with your business partner or accountant for a second set of eyes.",
];

export default function GettingStartedGuide() {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>
          Getting Started with Financial Modeling | Startup Anthology
        </title>
        <meta
          name="description"
          content="A practical guide to building your first financial model in Horizon. From choosing a business type to reading your financial statements — step by step."
        />
        <meta
          property="og:title"
          content="Getting Started with Financial Modeling | Startup Anthology"
        />
        <meta
          property="og:description"
          content="A practical guide to building your first financial model in Horizon. From choosing a business type to reading your financial statements."
        />
        <meta property="og:type" content="article" />
        <meta
          property="og:url"
          content="https://startupanthology.com/guides/getting-started"
        />
        <meta property="og:site_name" content="Startup Anthology" />
        <meta property="og:image" content={IMAGES.dashboardShowcase} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={IMAGES.dashboardShowcase} />
        <link
          rel="canonical"
          href="https://startupanthology.com/guides/getting-started"
        />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: SITE_URL,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Guides",
                item: `${SITE_URL}/guides`,
              },
              {
                "@type": "ListItem",
                position: 3,
                name: "Getting Started with Financial Modeling",
                item: `${SITE_URL}/guides/getting-started`,
              },
            ],
          })}
        </script>
      </Helmet>
      <Nav />
      <main className="pt-16">
        {/* Header */}
        <section className="py-16 lg:py-20 border-b border-border/50">
          <div className="max-w-3xl mx-auto px-4">
            <Link href="/guides">
              <Button
                variant="ghost"
                size="sm"
                className="mb-8 p-0 h-auto text-muted-foreground hover:bg-transparent hover:text-foreground"
              >
                <ArrowLeft className="mr-1.5 h-4 w-4" />
                Back to Guides
              </Button>
            </Link>

            <div className="flex flex-wrap items-center gap-2 mb-6">
              <span
                className="text-xs font-medium px-2.5 py-1 rounded-full"
                style={{
                  backgroundColor: `${BRAND.gold}15`,
                  color: BRAND.gold,
                }}
              >
                Getting Started
              </span>
              <span className="text-xs text-muted-foreground">
                7-step guide
              </span>
              <span className="text-xs text-muted-foreground">
                ~15 min read
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight mb-4">
              Getting Started with Financial Modeling
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              New to financial forecasting? This guide walks you through
              building your first model in Horizon — from picking a business
              type to reading your financial statements. No finance degree
              required.
            </p>
          </div>
        </section>

        {/* Table of Contents */}
        <section className="py-10 bg-secondary/30 border-b border-border/50">
          <div className="max-w-3xl mx-auto px-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
              In this guide
            </p>
            <ol className="space-y-2">
              {STEPS.map(step => (
                <li key={step.number} className="flex items-center gap-3">
                  <span
                    className="text-xs font-mono"
                    style={{ color: BRAND.gold }}
                  >
                    {step.number}
                  </span>
                  <a
                    href={`#step-${step.number}`}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {step.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Steps */}
        <section className="py-16">
          <div className="max-w-3xl mx-auto px-4 space-y-20">
            {STEPS.map((step, index) => (
              <div key={step.number} id={`step-${step.number}`}>
                <div className="flex items-start gap-5 mb-6">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${BRAND.gold}15` }}
                  >
                    <step.Icon
                      className="h-5 w-5"
                      style={{ color: BRAND.gold }}
                    />
                  </div>
                  <div>
                    <span
                      className="text-xs font-mono font-semibold"
                      style={{ color: BRAND.gold }}
                    >
                      Step {step.number}
                    </span>
                    <h2 className="text-xl font-bold mt-0.5">{step.title}</h2>
                  </div>
                </div>

                <div className="pl-0 sm:pl-17 space-y-4">
                  {step.content.split("\n\n").map((para, i) => (
                    <p
                      key={i}
                      className="text-base text-foreground leading-relaxed"
                    >
                      {para}
                    </p>
                  ))}

                  {/* Tip box */}
                  <div
                    className="mt-6 p-4 rounded-lg border-l-4 bg-secondary/40"
                    style={{ borderColor: BRAND.gold }}
                  >
                    <p
                      className="text-xs font-semibold uppercase tracking-wider mb-1"
                      style={{ color: BRAND.gold }}
                    >
                      Tip
                    </p>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {step.tip}
                    </p>
                  </div>
                </div>

                {index < STEPS.length - 1 && (
                  <div className="mt-16 border-t border-border/40" />
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Quick Wins */}
        <section className="py-16 bg-secondary/30 border-t border-border/50">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="text-2xl font-bold mb-2">
              Four things to do right now
            </h2>
            <p className="text-muted-foreground mb-8">
              Once your model is set up, these habits will keep it accurate and
              useful.
            </p>
            <ul className="space-y-4">
              {QUICK_WINS.map((win, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle2
                    className="h-5 w-5 shrink-0 mt-0.5"
                    style={{ color: BRAND.gold }}
                  />
                  <p className="text-base text-foreground">{win}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* What's next */}
        <section className="py-16 border-t border-border/50">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="text-2xl font-bold mb-8">What to read next</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Link href="/blog/understanding-forecast-logic-flow">
                <div className="p-5 border border-border/60 rounded-xl hover:border-border transition-colors cursor-pointer">
                  <p
                    className="text-xs font-medium mb-1"
                    style={{ color: BRAND.gold }}
                  >
                    Getting Started
                  </p>
                  <h3 className="font-semibold text-sm mb-1">
                    Understanding Your Forecast's Flow
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    How inputs connect all the way down to net income.
                  </p>
                  <div
                    className="flex items-center gap-1 mt-3 text-xs"
                    style={{ color: BRAND.gold }}
                  >
                    Read article <ChevronRight className="h-3 w-3" />
                  </div>
                </div>
              </Link>
              <Link href="/blog/scenario-planning-guide">
                <div className="p-5 border border-border/60 rounded-xl hover:border-border transition-colors cursor-pointer">
                  <p
                    className="text-xs font-medium mb-1"
                    style={{ color: BRAND.gold }}
                  >
                    Strategy
                  </p>
                  <h3 className="font-semibold text-sm mb-1">
                    Best Case, Worst Case: How to Build Scenarios
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Set up optimistic, base, and pessimistic scenarios.
                  </p>
                  <div
                    className="flex items-center gap-1 mt-3 text-xs"
                    style={{ color: BRAND.gold }}
                  >
                    Read article <ChevronRight className="h-3 w-3" />
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 bg-secondary/30 border-t border-border/50">
          <div className="max-w-3xl mx-auto px-4 text-center">
            <h2 className="text-2xl font-bold mb-4">
              Ready to build your model?
            </h2>
            <p className="text-muted-foreground mb-6">
              Horizon walks you through every step. Free plan available — no
              credit card required.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <a href={SIGNUP_URL("free")}>
                <Button
                  className="text-white shadow-lg"
                  style={{ backgroundColor: BRAND.gold }}
                >
                  Start Building Free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </a>
              <Link href="/demo">
                <Button variant="outline" className="border-border">
                  See a Live Demo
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
