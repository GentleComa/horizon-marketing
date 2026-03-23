/*
 * Design: "Warm Precision" — SaaS Financial Model Guide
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
  ChevronRight,
  Users,
  TrendingDown,
  DollarSign,
  BarChart3,
  Repeat,
  Calculator,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { Helmet } from "react-helmet-async";

const STEPS = [
  {
    number: "01",
    title: "Understand the SaaS revenue engine",
    Icon: Repeat,
    content: `SaaS revenue is fundamentally different from a product sale or a service retainer. You earn it in small, recurring increments — monthly or annually — from customers who can leave at any time. That structure creates two levers that drive everything else in your model: the rate at which you add new customers, and the rate at which you lose them.

Every SaaS financial model starts with these two numbers. Monthly Recurring Revenue (MRR) is the sum of all active subscription revenue in a given month. It goes up when you add new customers or expand existing ones, and it goes down when customers cancel or downgrade. The difference between those two forces — growth and churn — determines whether your business is gaining or losing ground.

Before you touch a single input in Horizon, get clear on your pricing model. Are you charging per seat, per usage, or a flat monthly fee? Do you have multiple tiers? Do annual subscribers pay upfront? These decisions shape how your revenue flows through the model and how you calculate churn.`,
    tip: "Annual contracts improve cash flow and reduce churn risk, but they complicate your MRR calculation. In Horizon, annual subscribers are converted to a monthly equivalent so your MRR stays comparable across customer types.",
  },
  {
    number: "02",
    title: "Set your customer acquisition inputs",
    Icon: Users,
    content: `Customer acquisition is the engine of SaaS growth. In Horizon's SaaS model, you define how many new customers you expect to add each month and what they pay. These two inputs — new customer volume and average contract value (ACV) — drive your New MRR line.

Be specific about your acquisition assumptions. "We'll grow 10% month-over-month" is not an assumption — it's a hope. A real assumption looks like: "We'll close 15 new customers in month one, growing to 30 by month six, based on our current pipeline and a 20% trial-to-paid conversion rate." That's a number you can defend.

If you have multiple pricing tiers, model them separately. A mix of $49/month and $299/month plans produces very different unit economics than a single $149/month plan, even if the average works out the same. Horizon lets you configure multiple revenue streams within a single SaaS model to capture this.`,
    tip: "Don't model customer count — model new MRR. A customer paying $49/month and one paying $499/month are not equivalent. Revenue-weighted acquisition metrics give you a more accurate picture of growth.",
  },
  {
    number: "03",
    title: "Model churn accurately",
    Icon: TrendingDown,
    content: `Churn is the number most SaaS founders underestimate. Monthly churn of 3% sounds small, but it means you lose more than 30% of your customer base every year. At 5% monthly churn, you're replacing half your customers annually just to stay flat.

Horizon models two types of churn: customer churn (the percentage of customers who cancel each month) and revenue churn (the percentage of MRR lost). These are different numbers. If your high-value customers churn at a higher rate than your low-value customers, your revenue churn will be higher than your customer churn — and your model will be wrong if you only track one.

Expansion MRR — revenue from upgrades, seat additions, and upsells — offsets churn. When expansion MRR exceeds churn, you have negative net revenue churn, which means your existing customer base grows in value even without adding new customers. That's the most powerful state a SaaS business can be in, and Horizon tracks it explicitly.`,
    tip: "Early-stage SaaS companies often have 0% churn in their first few months simply because no one has been a customer long enough to cancel. Don't let that fool you into modeling 0% churn going forward. Use 3–5% monthly as a conservative starting point until you have real data.",
  },
  {
    number: "04",
    title: "Calculate your unit economics",
    Icon: Calculator,
    content: `Unit economics tell you whether your business model works at the individual customer level. The two metrics that matter most for SaaS are Customer Acquisition Cost (CAC) and Lifetime Value (LTV).

CAC is the total cost of acquiring one new customer — sales salaries, marketing spend, tools, and overhead — divided by the number of new customers acquired in that period. LTV is the average revenue a customer generates over their entire relationship with you, calculated as (Average MRR per customer) ÷ (Monthly churn rate).

The LTV:CAC ratio tells you how efficiently you're growing. A ratio below 3:1 means you're spending too much to acquire customers relative to what they're worth. A ratio above 5:1 often means you're underinvesting in growth. Most investors look for 3:1 or better as a baseline for a healthy SaaS business.

Horizon calculates LTV, CAC, and LTV:CAC automatically once you've entered your acquisition costs and churn rate. The Health Score flags when your ratio falls outside healthy ranges.`,
    tip: "CAC payback period — how many months it takes to recover your acquisition cost — is often more useful than LTV:CAC for early-stage companies. If your CAC payback is 18+ months, you have a cash flow problem even if your LTV:CAC looks healthy.",
  },
  {
    number: "05",
    title: "Build your cost structure",
    Icon: DollarSign,
    content: `SaaS cost structure breaks into two categories: Cost of Revenue (COR) and Operating Expenses (OpEx). Getting this separation right matters for your gross margin calculation, which investors use to assess the scalability of your business.

Cost of Revenue includes everything that scales directly with the number of customers you serve: hosting and infrastructure, customer success headcount, third-party API costs, and payment processing fees. These are the costs you'd eliminate if you had zero customers. Gross margin — revenue minus COR — for healthy SaaS businesses typically runs 65–85%. If yours is below 60%, your infrastructure or support costs are too high relative to your pricing.

Operating Expenses cover sales, marketing, product, engineering, and G&A. These costs are largely fixed in the short term and drive your burn rate. In Horizon, you enter each expense category with a start date and growth rate, and the model flows them into your income statement automatically. Don't forget to apply the fully loaded cost multiplier (typically 1.25–1.30x) to all salary-based expenses.`,
    tip: "Gross margin is a ceiling on your long-term profitability. If your gross margin is 70%, your operating margin can never exceed 70% — and in practice it will be much lower. Model your gross margin first, then layer in OpEx to see what's left.",
  },
  {
    number: "06",
    title: "Track the metrics that matter",
    Icon: BarChart3,
    content: `A SaaS financial model is only as useful as the metrics it surfaces. Beyond MRR and churn, the metrics that drive SaaS decisions are: Monthly Recurring Revenue growth rate, Net Revenue Retention (NRR), Burn Multiple, and Runway.

Net Revenue Retention measures how much revenue you retain from your existing customer base after accounting for churn, downgrades, and expansion. NRR above 100% means your existing customers are growing in value — you'd grow even if you stopped acquiring new customers entirely. NRR below 80% means churn is destroying value faster than expansion can offset it.

Burn Multiple — net burn divided by net new ARR — measures how efficiently you're converting cash into growth. A Burn Multiple below 1.0 means you're adding more ARR than you're burning, which is the goal. Above 2.0 is a warning sign. Above 3.0 is a crisis.

Horizon's dashboard surfaces all of these metrics automatically. The Health Score flags which ones are outside healthy ranges and explains what's driving the deviation.`,
    tip: "Runway is the most important number in your model. Calculate it as (Current Cash Balance) ÷ (Average Monthly Net Burn). If your runway is under 12 months, fundraising should be your top priority — not product development.",
  },
  {
    number: "07",
    title: "Run your SaaS scenarios",
    Icon: AlertTriangle,
    content: `SaaS models are highly sensitive to small changes in churn and acquisition rate. A 1% increase in monthly churn can cut your MRR by 30% over 24 months. A 20% reduction in new customer acquisition can push your break-even date back by a year. These sensitivities make scenario planning essential, not optional.

Build three scenarios: a base case using your current assumptions, an optimistic case where acquisition is 25% higher and churn is 1% lower, and a pessimistic case where acquisition is 25% lower and churn is 1% higher. The gap between your optimistic and pessimistic cases tells you how much uncertainty you're carrying.

In Horizon, you can toggle between scenarios instantly and compare them side by side. Pay attention to two outputs: the break-even date (when you first reach profitability) and the cash trough (the lowest cash balance before you recover). Your pessimistic scenario should show a cash trough you can survive — either through existing cash reserves or a planned fundraise.`,
    tip: "If your pessimistic scenario shows the business failing before your next planned fundraise, you need to either raise more in your current round, cut costs, or accelerate revenue. Model the fix before you need it.",
  },
];

const KEY_METRICS = [
  {
    metric: "MRR Growth Rate",
    healthy: "> 10% MoM (early stage)",
    warning: "< 5% MoM",
  },
  { metric: "Monthly Churn", healthy: "< 2%", warning: "> 5%" },
  { metric: "Gross Margin", healthy: "65–85%", warning: "< 60%" },
  { metric: "LTV:CAC Ratio", healthy: "> 3:1", warning: "< 2:1" },
  { metric: "CAC Payback", healthy: "< 12 months", warning: "> 18 months" },
  { metric: "Net Revenue Retention", healthy: "> 100%", warning: "< 80%" },
  { metric: "Burn Multiple", healthy: "< 1.5x", warning: "> 2.5x" },
  { metric: "Runway", healthy: "> 18 months", warning: "< 12 months" },
];

const QUICK_WINS = [
  "Update your MRR and churn inputs monthly with actuals — don't let your model drift from reality.",
  "Set a calendar reminder to review your LTV:CAC ratio every quarter.",
  "Model your next fundraise at least 6 months before you need the money.",
  "Share your pessimistic scenario with your co-founder or board. If it's uncomfortable, that's the point.",
];

export default function SaasModelGuide() {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>How to Build a SaaS Financial Model | Startup Anthology</title>
        <meta
          name="description"
          content="A practical walkthrough of modeling subscription revenue, churn, LTV:CAC, and unit economics for SaaS companies using Horizon."
        />
        <meta
          property="og:title"
          content="How to Build a SaaS Financial Model | Startup Anthology"
        />
        <meta
          property="og:description"
          content="Model MRR, churn, LTV:CAC, and unit economics for your SaaS business. Step-by-step guide using Horizon."
        />
        <meta property="og:type" content="article" />
        <meta
          property="og:url"
          content="https://startupanthology.com/guides/saas-financial-model"
        />
        <meta property="og:site_name" content="Startup Anthology" />
        <meta property="og:image" content={IMAGES.dashboardShowcase} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={IMAGES.dashboardShowcase} />
        <link
          rel="canonical"
          href="https://startupanthology.com/guides/saas-financial-model"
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
                name: "SaaS Financial Model Guide",
                item: `${SITE_URL}/guides/saas-financial-model`,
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
                SaaS & Subscriptions
              </span>
              <span className="text-xs text-muted-foreground">
                7-step guide
              </span>
              <span className="text-xs text-muted-foreground">
                ~18 min read
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight mb-4">
              How to Build a SaaS Financial Model
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              A practical walkthrough of modeling subscription revenue, churn,
              customer acquisition costs, and unit economics. Built around how
              Horizon's SaaS model actually works — so you can use this guide
              directly in the product.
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

                <div className="space-y-4">
                  {step.content.split("\n\n").map((para, i) => (
                    <p
                      key={i}
                      className="text-base text-foreground leading-relaxed"
                    >
                      {para}
                    </p>
                  ))}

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

        {/* Key Metrics Reference Table */}
        <section className="py-16 bg-secondary/30 border-t border-border/50">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="text-2xl font-bold mb-2">
              SaaS benchmark reference
            </h2>
            <p className="text-muted-foreground mb-8">
              Healthy ranges for the metrics Horizon tracks in your SaaS model.
              These are general benchmarks — your specific context matters.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/60">
                    <th className="text-left py-3 pr-6 font-semibold text-foreground">
                      Metric
                    </th>
                    <th className="text-left py-3 pr-6 font-semibold text-foreground">
                      Healthy range
                    </th>
                    <th className="text-left py-3 font-semibold text-foreground">
                      Warning sign
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {KEY_METRICS.map((row, i) => (
                    <tr
                      key={row.metric}
                      className={`border-b border-border/30 ${i % 2 === 0 ? "bg-background/50" : ""}`}
                    >
                      <td className="py-3 pr-6 font-medium text-foreground">
                        {row.metric}
                      </td>
                      <td className="py-3 pr-6 text-green-600 dark:text-green-400">
                        {row.healthy}
                      </td>
                      <td className="py-3 text-destructive/80">
                        {row.warning}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              Sources: OpenView SaaS Benchmarks, Bessemer Venture Partners State
              of the Cloud, SaaStr Annual Survey.
            </p>
          </div>
        </section>

        {/* Quick Wins */}
        <section className="py-16 border-t border-border/50">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="text-2xl font-bold mb-2">
              Four habits that keep your model accurate
            </h2>
            <p className="text-muted-foreground mb-8">
              A model you don't update is a model you can't trust.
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
        <section className="py-16 bg-secondary/30 border-t border-border/50">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="text-2xl font-bold mb-8">What to read next</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Link href="/blog/saas-runway-bank-balance-trap">
                <div className="p-5 border border-border/60 rounded-xl hover:border-border transition-colors cursor-pointer bg-card">
                  <p
                    className="text-xs font-medium mb-1"
                    style={{ color: BRAND.gold }}
                  >
                    SaaS & Subscriptions
                  </p>
                  <h3 className="font-semibold text-sm mb-1">
                    SaaS Runway: The Bank Balance Trap
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Your bank balance is not your runway. Here's the difference.
                  </p>
                  <div
                    className="flex items-center gap-1 mt-3 text-xs"
                    style={{ color: BRAND.gold }}
                  >
                    Read article <ChevronRight className="h-3 w-3" />
                  </div>
                </div>
              </Link>
              <Link href="/blog/ltv-cac-explained">
                <div className="p-5 border border-border/60 rounded-xl hover:border-border transition-colors cursor-pointer bg-card">
                  <p
                    className="text-xs font-medium mb-1"
                    style={{ color: BRAND.gold }}
                  >
                    Metrics
                  </p>
                  <h3 className="font-semibold text-sm mb-1">
                    LTV:CAC Ratio — The Metric Investors Obsess Over
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    What it measures and what a good ratio looks like.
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
        <section className="py-16 border-t border-border/50">
          <div className="max-w-3xl mx-auto px-4 text-center">
            <h2 className="text-2xl font-bold mb-4">
              Build your SaaS model now
            </h2>
            <p className="text-muted-foreground mb-6">
              Horizon's SaaS model handles MRR, churn, LTV:CAC, and all your
              financial statements automatically. Free plan available.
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
