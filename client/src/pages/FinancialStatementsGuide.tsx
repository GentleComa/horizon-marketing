/*
 * Design: "Warm Precision" — Understanding Your Financial Statements Guide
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
  FileText,
  TrendingUp,
  Droplets,
  Scale,
  AlertCircle,
  CheckCircle2,
  ArrowUpDown,
} from "lucide-react";
import { Helmet } from "react-helmet-async";

const SECTIONS = [
  {
    number: "01",
    title: "Why three statements, not one",
    Icon: FileText,
    content: `Most founders focus on one number: cash in the bank. That number matters, but it doesn't tell you whether your business is profitable, how much you owe, or whether you can cover next month's payroll. That's why financial reporting uses three separate statements — each one answers a different question.

The Income Statement answers: is the business profitable? The Balance Sheet answers: what does the business own and owe right now? The Cash Flow Statement answers: where did the cash actually go?

These three documents are not redundant. They're complementary. A business can show a profit on its Income Statement while running out of cash. A business can have a strong Balance Sheet while losing money every month. Understanding how the three statements connect — and where they diverge — is the foundation of financial literacy for anyone working in a startup.

Horizon generates all three statements automatically from your model inputs. This guide explains what each one shows, how to read it, and what to do when something looks wrong.`,
    tip: "If you only have time to read one statement, read the Cash Flow Statement. It's the hardest to manipulate and the most directly connected to whether your company survives.",
  },
  {
    number: "02",
    title: "The Income Statement (P&L)",
    Icon: TrendingUp,
    content: `The Income Statement — also called the Profit and Loss statement or P&L — shows revenue, expenses, and the resulting profit or loss over a specific period. It answers one question: did the business make or lose money?

The structure is straightforward. Start with revenue at the top. Subtract Cost of Revenue (the direct costs of delivering your product or service) to get Gross Profit. Subtract Operating Expenses (sales, marketing, product, engineering, G&A) to get Operating Income, also called EBIT. Subtract interest expense and taxes to get Net Income.

Gross Margin — Gross Profit divided by Revenue — is the most important ratio on the Income Statement for early-stage companies. It tells you how much of each dollar of revenue is left after paying the direct costs of delivery. High gross margins (above 65% for SaaS, above 40% for services) mean you have room to invest in growth. Low gross margins mean your cost structure is eating your business before you can scale.

One critical thing the Income Statement does not show: cash. Revenue is recognized when it's earned, not when it's collected. If you invoice a customer in December but collect in February, December's Income Statement shows the revenue — but your bank account doesn't see it until February. That gap is why you also need the Cash Flow Statement.`,
    tip: "Operating expenses on the Income Statement include depreciation and amortization — non-cash charges that reduce reported profit without touching your bank account. Add them back when calculating cash-based profitability metrics like EBITDA.",
  },
  {
    number: "03",
    title: "The Balance Sheet",
    Icon: Scale,
    content: `The Balance Sheet is a snapshot of what your business owns, what it owes, and what's left over — at a single point in time. It's built on one equation: Assets = Liabilities + Equity.

Assets are everything the business owns or is owed: cash, accounts receivable (money customers owe you), equipment, intellectual property, and prepaid expenses. Liabilities are everything the business owes: accounts payable (money you owe vendors), accrued expenses, loans, and deferred revenue (money customers have paid you for services not yet delivered). Equity is what's left after subtracting liabilities from assets — it represents the owners' stake in the business.

For early-stage startups, the Balance Sheet is often simple: cash on one side, investor equity on the other. As the business grows, it gets more complex. Deferred revenue becomes significant for SaaS companies with annual contracts. Accounts receivable grows as you add enterprise customers with net-30 or net-60 payment terms. Equipment and capitalized software appear as you invest in infrastructure.

The Balance Sheet must always balance. If it doesn't, there's an error somewhere in your model. Horizon checks this automatically and flags any imbalance.`,
    tip: "Deferred revenue is a liability, not revenue. When a customer pays you $12,000 upfront for an annual subscription, your Balance Sheet shows a $12,000 liability (the obligation to deliver 12 months of service). Each month, $1,000 moves from deferred revenue to recognized revenue on your Income Statement.",
  },
  {
    number: "04",
    title: "The Cash Flow Statement",
    Icon: Droplets,
    content: `The Cash Flow Statement shows exactly where cash came from and where it went during a period. It reconciles the gap between the profit shown on your Income Statement and the actual change in your bank balance.

The statement has three sections. Operating Activities shows cash generated or consumed by the core business — net income adjusted for non-cash items (depreciation, stock-based compensation) and changes in working capital (accounts receivable, accounts payable, deferred revenue). Investing Activities shows cash spent on or received from long-term assets — equipment purchases, software capitalization, acquisitions. Financing Activities shows cash from investors and lenders, and cash returned to them through debt repayment or dividends.

The sum of all three sections equals the net change in cash for the period. Add that to your opening cash balance and you get your closing cash balance — which should match your Balance Sheet.

For most early-stage startups, Operating Activities is negative (you're burning cash to grow) and Financing Activities is positive (you're raising money to fund the burn). The goal is to reach a point where Operating Activities turns positive — that's when the business generates more cash than it consumes, independent of outside funding.`,
    tip: "Free Cash Flow — Operating Cash Flow minus capital expenditures — is the metric investors use to assess whether a business generates real economic value. A company can be profitable on its Income Statement but have negative Free Cash Flow if it's investing heavily in growth.",
  },
  {
    number: "05",
    title: "How the three statements connect",
    Icon: ArrowUpDown,
    content: `The three statements are not independent documents — they're three views of the same underlying financial reality, and they connect at specific points.

Net Income from the Income Statement flows into the Equity section of the Balance Sheet (through Retained Earnings) and is the starting point for the Cash Flow Statement's Operating Activities section. The ending cash balance on the Cash Flow Statement must match the Cash line on the Balance Sheet. Changes in Balance Sheet accounts — accounts receivable, accounts payable, deferred revenue — appear as adjustments in the Cash Flow Statement's Operating Activities section.

This interconnection is why financial modeling is harder than it looks. Change one assumption — say, your payment terms from net-30 to net-60 — and it ripples through all three statements. Revenue stays the same on the Income Statement, but accounts receivable grows on the Balance Sheet, and Operating Cash Flow decreases on the Cash Flow Statement. Horizon handles all of these linkages automatically, so you can change one input and see the full effect across all three statements instantly.`,
    tip: "When your three statements don't reconcile — when the cash on your Balance Sheet doesn't match the ending balance on your Cash Flow Statement — stop and find the error before moving forward. A model that doesn't balance is a model you can't trust.",
  },
  {
    number: "06",
    title: "Reading your Horizon statements",
    Icon: FileText,
    content: `Horizon generates monthly Income Statements, a rolling Balance Sheet, and a monthly Cash Flow Statement from your model inputs. Here's what to look for in each.

On the Income Statement, watch your Gross Margin trend. If it's declining month over month, your cost of revenue is growing faster than your revenue — a sign that your delivery costs are not scaling efficiently. Watch your Operating Expense ratio (OpEx as a percentage of revenue) — it should decline over time as revenue grows faster than fixed costs.

On the Balance Sheet, watch your Cash balance and your Deferred Revenue balance. Cash tells you how much runway you have. Deferred Revenue tells you how much future revenue you've already collected — it's a leading indicator of near-term recognized revenue.

On the Cash Flow Statement, watch your Operating Cash Flow trend. Negative is expected early on, but it should be improving (becoming less negative) as your business grows. If it's getting worse — more negative each month — your burn rate is accelerating and you need to understand why before you run out of time to act.`,
    tip: "The Health Score in Horizon flags when key metrics fall outside healthy ranges. Use it as a starting point, not an endpoint. When a metric is flagged, dig into the underlying statement to understand what's driving it.",
  },
  {
    number: "07",
    title: "Common mistakes and how to avoid them",
    Icon: AlertCircle,
    content: `The most common mistake founders make with financial statements is confusing revenue with cash. Revenue is recognized when earned; cash arrives when collected. If your customers pay on net-30 terms, there's always a 30-day lag between when you record revenue and when you receive cash. Model this lag explicitly — it affects your runway calculation and your working capital needs.

The second most common mistake is ignoring deferred revenue. If you sell annual contracts and collect upfront, your bank account looks healthier than your Income Statement. That cash is a liability — you owe 12 months of service delivery. Don't spend it as if it's profit.

The third mistake is treating the Balance Sheet as a formality. For early-stage companies, the Balance Sheet is where you find working capital problems before they become crises. If your accounts receivable is growing faster than your revenue, customers are paying slower — and your cash position will deteriorate even if your Income Statement looks fine.

Horizon's three-statement model is built to surface these issues automatically. The Cash Flow Statement reconciliation and the Balance Sheet balance check run on every update, so errors don't compound over time.`,
    tip: "Run your model monthly with actuals. The gap between your forecast and your actuals — called variance — tells you which assumptions were wrong and how to adjust going forward. A model you never update is a model that can't help you.",
  },
];

const STATEMENT_SUMMARY = [
  {
    statement: "Income Statement (P&L)",
    question: "Is the business profitable?",
    period: "Period (month, quarter, year)",
    keyLines: "Revenue, Gross Profit, Operating Income, Net Income",
    watchFor: "Gross Margin trend, OpEx ratio",
  },
  {
    statement: "Balance Sheet",
    question: "What does the business own and owe?",
    period: "Point in time (end of period)",
    keyLines: "Cash, Accounts Receivable, Deferred Revenue, Total Equity",
    watchFor: "Cash balance, Deferred Revenue vs. recognized revenue",
  },
  {
    statement: "Cash Flow Statement",
    question: "Where did the cash go?",
    period: "Period (month, quarter, year)",
    keyLines: "Operating Cash Flow, Free Cash Flow, Net Change in Cash",
    watchFor: "Operating CF trend, burn rate acceleration",
  },
];

const QUICK_WINS = [
  "Read all three statements together — not one at a time. The story is in how they connect.",
  "Check that your Balance Sheet balances every month. If it doesn't, find the error immediately.",
  "Track your Gross Margin trend monthly. A declining margin is an early warning sign.",
  "Compare your Cash Flow Statement to your bank statement. They should tell the same story.",
];

export default function FinancialStatementsGuide() {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>
          Understanding Your Financial Statements | Startup Anthology
        </title>
        <meta
          name="description"
          content="Learn how Income Statements, Balance Sheets, and Cash Flow Statements work together to tell the complete story of your business. A practical guide for startup employees and founders."
        />
        <meta
          property="og:title"
          content="Understanding Your Financial Statements | Startup Anthology"
        />
        <meta
          property="og:description"
          content="How Income Statements, Balance Sheets, and Cash Flow Statements connect — and what to look for in each one."
        />
        <meta property="og:type" content="article" />
        <meta
          property="og:url"
          content="https://startupanthology.com/guides/financial-statements"
        />
        <meta property="og:site_name" content="Startup Anthology" />
        <meta property="og:image" content={IMAGES.dashboardShowcase} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={IMAGES.dashboardShowcase} />
        <link
          rel="canonical"
          href="https://startupanthology.com/guides/financial-statements"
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
                name: "Understanding Your Financial Statements",
                item: `${SITE_URL}/guides/financial-statements`,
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
                Financial Fundamentals
              </span>
              <span className="text-xs text-muted-foreground">
                7-part guide
              </span>
              <span className="text-xs text-muted-foreground">
                ~20 min read
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight mb-4">
              Understanding Your Financial Statements
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              The Income Statement, Balance Sheet, and Cash Flow Statement each
              answer a different question about your business. This guide
              explains what each one shows, how they connect, and what to look
              for when something looks off.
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
              {SECTIONS.map(s => (
                <li key={s.number} className="flex items-center gap-3">
                  <span
                    className="text-xs font-mono"
                    style={{ color: BRAND.gold }}
                  >
                    {s.number}
                  </span>
                  <a
                    href={`#section-${s.number}`}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Sections */}
        <section className="py-16">
          <div className="max-w-3xl mx-auto px-4 space-y-20">
            {SECTIONS.map((section, index) => (
              <div key={section.number} id={`section-${section.number}`}>
                <div className="flex items-start gap-5 mb-6">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${BRAND.gold}15` }}
                  >
                    <section.Icon
                      className="h-5 w-5"
                      style={{ color: BRAND.gold }}
                    />
                  </div>
                  <div>
                    <span
                      className="text-xs font-mono font-semibold"
                      style={{ color: BRAND.gold }}
                    >
                      Part {section.number}
                    </span>
                    <h2 className="text-xl font-bold mt-0.5">
                      {section.title}
                    </h2>
                  </div>
                </div>

                <div className="space-y-4">
                  {section.content.split("\n\n").map((para, i) => (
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
                      {section.tip}
                    </p>
                  </div>
                </div>

                {index < SECTIONS.length - 1 && (
                  <div className="mt-16 border-t border-border/40" />
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Statement Summary Table */}
        <section className="py-16 bg-secondary/30 border-t border-border/50">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="text-2xl font-bold mb-2">Quick reference</h2>
            <p className="text-muted-foreground mb-8">
              The three statements at a glance — what each one shows and what to
              watch for.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/60">
                    <th className="text-left py-3 pr-4 font-semibold text-foreground">
                      Statement
                    </th>
                    <th className="text-left py-3 pr-4 font-semibold text-foreground">
                      Answers
                    </th>
                    <th className="text-left py-3 pr-4 font-semibold text-foreground hidden sm:table-cell">
                      Key lines
                    </th>
                    <th className="text-left py-3 font-semibold text-foreground hidden md:table-cell">
                      Watch for
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {STATEMENT_SUMMARY.map((row, i) => (
                    <tr
                      key={row.statement}
                      className={`border-b border-border/30 ${i % 2 === 0 ? "bg-background/50" : ""}`}
                    >
                      <td className="py-3 pr-4 font-medium text-foreground align-top">
                        {row.statement}
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground align-top">
                        {row.question}
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground align-top hidden sm:table-cell">
                        {row.keyLines}
                      </td>
                      <td className="py-3 text-muted-foreground align-top hidden md:table-cell">
                        {row.watchFor}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Quick Wins */}
        <section className="py-16 border-t border-border/50">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="text-2xl font-bold mb-2">
              Four habits for reading statements well
            </h2>
            <p className="text-muted-foreground mb-8">
              These apply whether you're reading your own model or reviewing a
              company's financials.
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
              <Link href="/guides/getting-started">
                <div className="p-5 border border-border/60 rounded-xl hover:border-border transition-colors cursor-pointer bg-card">
                  <p
                    className="text-xs font-medium mb-1"
                    style={{ color: BRAND.gold }}
                  >
                    Getting Started
                  </p>
                  <h3 className="font-semibold text-sm mb-1">
                    Getting Started with Financial Modeling
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Build your first model in Horizon — step by step.
                  </p>
                  <div
                    className="flex items-center gap-1 mt-3 text-xs"
                    style={{ color: BRAND.gold }}
                  >
                    Read guide <ChevronRight className="h-3 w-3" />
                  </div>
                </div>
              </Link>
              <Link href="/blog/understanding-forecast-logic-flow">
                <div className="p-5 border border-border/60 rounded-xl hover:border-border transition-colors cursor-pointer bg-card">
                  <p
                    className="text-xs font-medium mb-1"
                    style={{ color: BRAND.gold }}
                  >
                    Financial Fundamentals
                  </p>
                  <h3 className="font-semibold text-sm mb-1">
                    Understanding Your Forecast's Flow: From Inputs to Net
                    Income
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    How revenue, expenses, and cash connect across your Income
                    Statement, Balance Sheet, and Cash Flow Statement.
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
              See your statements in Horizon
            </h2>
            <p className="text-muted-foreground mb-6">
              Horizon generates all three financial statements automatically
              from your model inputs. Free plan available — no credit card
              required.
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
