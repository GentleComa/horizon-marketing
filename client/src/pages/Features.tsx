/*
 * Design: "Warm Precision" — Features Page
 * Positioning: What Horizon does, not who uses it.
 * Brand: Startup Anthology. Gold #bb935b
 */
import { Helmet } from "react-helmet-async";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { IMAGES, BRAND, SIGNUP_URL } from "@/lib/constants";
import { SITE_URL, SITE_NAME } from "@shared/const";
import {
  BarChart3,
  TrendingUp,
  Brain,
  Wallet,
  GitCompare,
  Target,
  FileText,
  Users,
  Download,
  ArrowRight,
  Sparkles,
  Layers,
  LayoutDashboard,
  BookOpen,
  Share2,
} from "lucide-react";

interface Feature {
  Icon: React.ComponentType<{
    className?: string;
    style?: React.CSSProperties;
  }>;
  title: string;
  description: string;
}

const MODELING_FEATURES: Feature[] = [
  {
    Icon: Layers,
    title: "11 Business Types, Built In",
    description:
      "SaaS, E-Commerce, Professional Services, Marketplace, Contractor, Land Development, Real Estate, Homestead Development, Equipment Leasing, Insurance Broker, and Custom. Each comes with tailored revenue drivers and smart defaults.",
  },
  {
    Icon: FileText,
    title: "Live Financial Statements",
    description:
      "Income Statement, Balance Sheet, and Cash Flow Statement that update instantly as you change any input. No formulas to write or maintain.",
  },
  {
    Icon: BarChart3,
    title: "Custom Revenue Drivers",
    description:
      "Model subscriptions, transactions, retainers, marketplace fees, lot sales, job pipelines, and more — with inputs that match how your business actually earns money.",
  },
  {
    Icon: Users,
    title: "Staff & Expense Planning",
    description:
      "Plan your team with revenue-based scaling triggers. Build expense categories that grow with your business automatically.",
  },
];

const ANALYTICS_FEATURES: Feature[] = [
  {
    Icon: LayoutDashboard,
    title: "KPI Dashboard",
    description:
      "Your command center for MRR, LTV/CAC, Runway, Burn Rate, and more. Toggle and reorder widgets to show what matters to you.",
  },
  {
    Icon: GitCompare,
    title: "Scenario Planning",
    description:
      "Model best-case, base-case, and worst-case outcomes side by side. Use simple multipliers to stress-test your assumptions in seconds.",
  },
  {
    Icon: Target,
    title: "What-If Analysis",
    description:
      "Interactive sliders for traffic, conversion rates, unit value, CAC, churn, expense growth, and workforce scaling. See the impact of every assumption in real time.",
  },
  {
    Icon: BarChart3,
    title: "Scenario Snapshots",
    description:
      "Save named scenario states and compare them side by side. Track how your assumptions evolve over time.",
  },
];

const AI_FEATURES: Feature[] = [
  {
    Icon: Brain,
    title: "AI Financial Assistant",
    description:
      "Ask questions about your model in plain language. The assistant understands your numbers and explains what they mean — no finance background required. Included in all plans.",
  },
  {
    Icon: Sparkles,
    title: "Forecaster Pro AI Agent",
    description:
      "Your personal AI modeling agent with 23 specialized tools. Describe your business, and it builds the model. Run deep analysis, import P&L data, get health scores and risk flags. Included in the Premium plan and Beta program.",
  },
];

const WORKFLOW_FEATURES: Feature[] = [
  {
    Icon: Wallet,
    title: "Funding & Financing",
    description:
      "Integrate equity, grants, and SBA loans into your plan. Auto-calculated payment schedules flow directly into your financial statements.",
  },
  {
    Icon: Download,
    title: "Data Export",
    description:
      "Export to PDF, Excel, or CSV for lender packages, partner presentations, and internal reviews.",
  },
  {
    Icon: Share2,
    title: "Sharing & Collaboration",
    description:
      "Share forecasts with read-only links, password-protected links, or expiring links with a 30-day default. Track views and manage all shared links from one place.",
  },
];

function FeatureGrid({
  features,
  columns = 4,
}: {
  features: Feature[];
  columns?: number;
}) {
  const colClass =
    columns === 3
      ? "md:grid-cols-3"
      : columns === 2
        ? "md:grid-cols-2"
        : "sm:grid-cols-2 lg:grid-cols-4";
  return (
    <div className={`grid gap-6 ${colClass}`}>
      {features.map(f => (
        <Card
          key={f.title}
          className="p-6 space-y-3 bg-card border-border/60 shadow-sm hover:shadow-md transition-shadow duration-300"
        >
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${BRAND.gold}12` }}
          >
            <f.Icon className="h-5 w-5" style={{ color: BRAND.gold }} />
          </div>
          <h3 className="text-base font-semibold font-sans">{f.title}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {f.description}
          </p>
        </Card>
      ))}
    </div>
  );
}

export default function Features() {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>
          Horizon Features — Everything You Need to Model Your Future | Startup
          Anthology
        </title>
        <meta
          name="description"
          content="Explore Horizon's full feature set: custom revenue models for 11 business types, scenario planning, AI-powered insights, full financial statements, and real-time KPI dashboards."
        />
        <meta
          property="og:title"
          content="Horizon Features — Everything You Need to Model Your Future"
        />
        <meta
          property="og:description"
          content="Explore Horizon's full feature set: custom revenue models for 11 business types, scenario planning, AI-powered insights, full financial statements, and real-time KPI dashboards."
        />
        <meta property="og:image" content={IMAGES.dashboardShowcase} />
        <meta
          property="og:url"
          content={`${SITE_URL}/features`}
        />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={SITE_NAME} />
        <link rel="canonical" href={`${SITE_URL}/features`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={IMAGES.dashboardShowcase} />
        <meta
          name="twitter:title"
          content="Horizon Features — Everything You Need to Model Your Future"
        />
        <meta
          name="twitter:description"
          content="Explore Horizon's full feature set: custom revenue models for 11 business types, scenario planning, AI-powered insights, full financial statements, and real-time KPI dashboards."
        />
      </Helmet>
      <Nav />
      <main className="pt-16">
        {/* Hero */}
        <section className="py-24 lg:py-32">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              Everything You Need to Model Your Future
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Horizon gives you the tools to understand your business, plan for
              what's ahead, and make decisions with confidence — without
              wrestling with financial complexity.
            </p>
          </div>
        </section>

        {/* Core Modeling */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4">
            <div className="mb-12">
              <p
                className="text-sm font-medium uppercase tracking-wider mb-2"
                style={{ color: BRAND.gold }}
              >
                Core Modeling
              </p>
              <h2 className="text-3xl font-bold mb-3">
                Business Models That Fit Your Business
              </h2>
              <p className="text-muted-foreground max-w-xl">
                Whether you're running a SaaS company, an e-commerce store, a
                services firm, a marketplace, a contracting business, a land or
                real estate development, a homestead project, an equipment
                leasing operation, an insurance brokerage, or a custom model —
                we've got you covered with tailored revenue drivers.
              </p>
            </div>
            <FeatureGrid features={MODELING_FEATURES} />
          </div>
        </section>

        {/* How Your Forecast Comes Together */}
        <section className="py-20 bg-secondary/30">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-12">
              <p
                className="text-sm font-medium uppercase tracking-wider mb-2"
                style={{ color: BRAND.gold }}
              >
                The Flow
              </p>
              <h2 className="text-3xl font-bold mb-3">
                How Your Forecast Comes Together
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Horizon guides you through a logical flow — from customer
                acquisition to net income — so every number connects and makes
                sense.
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  step: "1",
                  title: "Customer Acquisition",
                  desc: "Define how you attract customers — traffic, conversion rates, and growth patterns.",
                },
                {
                  step: "2",
                  title: "Revenue Generation",
                  desc: "Configure pricing, purchase frequency, and revenue streams that match your model.",
                },
                {
                  step: "3",
                  title: "Cost Structure",
                  desc: "Add expenses, staff costs, and operational overhead that scale with your business.",
                },
                {
                  step: "4",
                  title: "Financial Statements",
                  desc: "Income Statement, Cash Flow, and Balance Sheet generate automatically from your inputs.",
                },
              ].map(item => (
                <div key={item.step} className="text-center">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-lg"
                    style={{ backgroundColor: BRAND.gold }}
                  >
                    {item.step}
                  </div>
                  <h3 className="font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-10 p-6 rounded-xl border border-border/60 bg-card">
              <div className="flex items-start gap-3">
                <BookOpen
                  className="h-5 w-5 mt-0.5 shrink-0"
                  style={{ color: BRAND.gold }}
                />
                <div>
                  <h4 className="font-semibold mb-1">
                    Guided Inputs with Benchmarks
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Not sure what numbers to use? Our "What's typical?" hints
                    show you industry benchmarks so you can make informed
                    decisions, even if you're new to financial modeling.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Financial Statements */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-12">
              <p
                className="text-sm font-medium uppercase tracking-wider mb-2"
                style={{ color: BRAND.gold }}
              >
                Outputs
              </p>
              <h2 className="text-3xl font-bold mb-3">
                Professional-Grade Financial Statements
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Generate the same financial projections that lenders and
                accountants expect, without needing an accounting degree.
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  Icon: FileText,
                  title: "Income Statement",
                  desc: "Track revenue, expenses, and profitability over time. See exactly how your business is performing month by month.",
                },
                {
                  Icon: TrendingUp,
                  title: "Cash Flow Statement",
                  desc: "Understand where your cash is coming from and where it's going. Never be surprised by a cash crunch again.",
                },
                {
                  Icon: BarChart3,
                  title: "Balance Sheet",
                  desc: "Project your assets, liabilities, and equity. See the full picture of your company's financial health.",
                },
              ].map(({ Icon, title, desc }) => (
                <Card
                  key={title}
                  className="p-6 space-y-3 bg-card border-border/60 shadow-sm"
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${BRAND.gold}12` }}
                  >
                    <Icon className="h-5 w-5" style={{ color: BRAND.gold }} />
                  </div>
                  <h3 className="text-base font-semibold">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {desc}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Funding & Financing */}
        <section className="py-20 bg-secondary/30">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-12">
              <p
                className="text-sm font-medium uppercase tracking-wider mb-2"
                style={{ color: BRAND.gold }}
              >
                Capital
              </p>
              <h2 className="text-3xl font-bold mb-3">
                Funding & Financing Built In
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Every business needs capital. Whether you're applying for an SBA
                loan, securing a construction loan, or financing a rental
                property, Horizon tracks it all and integrates it into your
                financial statements.
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  Icon: Wallet,
                  title: "Grants & Investments",
                  desc: "Track grants, angel investments, and venture capital. Capital inflows appear on your Cash Flow Statement and boost your cash position on the Balance Sheet.",
                },
                {
                  Icon: FileText,
                  title: "Loan Repayment Schedules",
                  desc: "Add SBA loans, construction financing, or mortgages. Monthly payments are auto-calculated with interest and principal splits flowing into the correct financial statements.",
                },
                {
                  Icon: TrendingUp,
                  title: "Cash Flow Integration",
                  desc: "See how funding and debt service affect your runway. Negative cash flow triggers smart nudges suggesting when to explore additional capital sources.",
                },
              ].map(({ Icon, title, desc }) => (
                <Card
                  key={title}
                  className="p-6 space-y-3 bg-card border-border/60 shadow-sm"
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${BRAND.gold}12` }}
                  >
                    <Icon className="h-5 w-5" style={{ color: BRAND.gold }} />
                  </div>
                  <h3 className="text-base font-semibold">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {desc}
                  </p>
                </Card>
              ))}
            </div>
            <p className="text-sm text-muted-foreground text-center mt-8">
              Available for all business types: SaaS, E-Commerce, Services,
              Marketplace, Contractor, Land Development, Real Estate, Homestead
              Development, Equipment Leasing, Insurance Broker, and Custom.
            </p>
          </div>
        </section>

        {/* KPIs That Actually Matter */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-12">
              <p
                className="text-sm font-medium uppercase tracking-wider mb-2"
                style={{ color: BRAND.gold }}
              >
                Metrics
              </p>
              <h2 className="text-3xl font-bold mb-3">
                KPIs That Actually Matter
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                We calculate the metrics that lenders ask about and that help
                you run your business better.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {[
                "CAC",
                "LTV",
                "LTV/CAC Ratio",
                "CAC Payback Period",
                "MRR / ARR",
                "Burn Rate",
                "Cash Runway",
                "Cash Position",
                "Gross Margin",
                "Net Margin",
                "Break-Even Month",
                "Churn Rate",
              ].map(kpi => (
                <div
                  key={kpi}
                  className="flex items-center gap-3 p-4 rounded-lg border border-border/60 bg-card"
                >
                  <BarChart3
                    className="h-4 w-4 shrink-0"
                    style={{ color: BRAND.gold }}
                  />
                  <span className="text-sm font-medium">{kpi}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Scenario Planning */}
        <section className="py-20 bg-secondary/30">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-12">
              <p
                className="text-sm font-medium uppercase tracking-wider mb-2"
                style={{ color: BRAND.gold }}
              >
                Scenarios
              </p>
              <h2 className="text-3xl font-bold mb-3">
                Plan for Every Possibility
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Life rarely goes exactly as planned. That's why we help you
                model multiple scenarios.
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  title: "Optimistic",
                  desc: "What happens when things go better than expected? Model your upside to plan for rapid growth.",
                },
                {
                  title: "Base Case",
                  desc: "Your most likely outcome. The foundation for budgets, hiring plans, and lender conversations.",
                },
                {
                  title: "Pessimistic",
                  desc: "What if growth stalls or costs spike? Know your floor so you can prepare, not panic.",
                },
              ].map(s => (
                <Card
                  key={s.title}
                  className="p-6 space-y-3 bg-card border-border/60 shadow-sm"
                >
                  <h3 className="text-base font-semibold">{s.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {s.desc}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* AI-Powered */}
        <section className="py-20 bg-secondary/30">
          <div className="max-w-6xl mx-auto px-4">
            <div className="mb-12">
              <p
                className="text-sm font-medium uppercase tracking-wider mb-2"
                style={{ color: BRAND.gold }}
              >
                AI-Powered Assistance
              </p>
              <h2 className="text-3xl font-bold mb-3">
                Ask questions. Get answers. Skip the finance degree.
              </h2>
              <p className="text-muted-foreground max-w-xl">
                From explaining KPIs to building entire models through
                conversation, the AI tools in Horizon meet you where you are.
              </p>
            </div>
            <FeatureGrid features={AI_FEATURES} columns={3} />
          </div>
        </section>

        {/* Forecaster Pro Deep Dive */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4">
            <div className="grid gap-12 lg:grid-cols-2 items-center">
              <div className="order-2 lg:order-1">
                <div className="rounded-2xl overflow-hidden shadow-xl ring-1 ring-border/50 bg-gradient-to-br from-secondary/50 to-secondary/20 p-8">
                  <div className="space-y-6">
                    {[
                      {
                        Icon: Sparkles,
                        title: "Conversational Model Building",
                        desc: "Describe your business, and Forecaster Pro creates a complete financial model.",
                      },
                      {
                        Icon: Brain,
                        title: "AI-Powered Modifications",
                        desc: 'Ask for changes in plain language. "Increase growth by 20%" just works.',
                      },
                      {
                        Icon: Target,
                        title: "Deep Financial Analysis",
                        desc: "Run a comprehensive model review in 10-30 seconds. Get health scores, risk flags, and action items.",
                      },
                      {
                        Icon: Download,
                        title: "P&L Import",
                        desc: "Upload a real P&L and get a model built from your actual financial data.",
                      },
                    ].map(({ Icon, title, desc }) => (
                      <div key={title} className="flex items-start gap-4">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                          style={{ backgroundColor: `${BRAND.gold}20` }}
                        >
                          <Icon
                            className="h-5 w-5"
                            style={{ color: BRAND.gold }}
                          />
                        </div>
                        <div>
                          <h4 className="font-semibold mb-1">{title}</h4>
                          <p className="text-sm text-muted-foreground">
                            {desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="order-1 lg:order-2">
                <p
                  className="text-sm font-medium uppercase tracking-wider mb-2"
                  style={{ color: BRAND.gold }}
                >
                  Premium Feature
                </p>
                <h2 className="text-3xl font-bold mb-4">Meet Forecaster Pro</h2>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  Your personal AI financial modeling agent. Forecaster Pro
                  doesn't just answer questions — it builds and modifies your
                  forecast models through natural conversation.
                </p>
                <p className="text-muted-foreground mb-8 leading-relaxed">
                  Tell it about your business in plain English. It creates the
                  model. You review the numbers and run your business.
                </p>
                <Link href="/pricing">
                  <Button
                    className="text-white"
                    style={{ backgroundColor: BRAND.gold }}
                  >
                    See Premium Pricing
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Workflow & Collaboration */}
        <section className="py-20 bg-secondary/30">
          <div className="max-w-6xl mx-auto px-4">
            <div className="mb-12">
              <p
                className="text-sm font-medium uppercase tracking-wider mb-2"
                style={{ color: BRAND.gold }}
              >
                Workflow & Tools
              </p>
              <h2 className="text-3xl font-bold mb-3">
                Everything else you need.
              </h2>
              <p className="text-muted-foreground max-w-xl">
                Funding integration, version history, exports, and support tools
                that round out the platform.
              </p>
            </div>
            <FeatureGrid features={WORKFLOW_FEATURES} />
          </div>
        </section>

        {/* Beta Access Program */}
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <p
              className="text-sm font-medium uppercase tracking-wider mb-2"
              style={{ color: BRAND.gold }}
            >
              Beta Program
            </p>
            <h2 className="text-3xl font-bold mb-4">Beta Access Program</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-10">
              We're capping the beta at 100 seats so we can stay close to early
              users and iterate on feedback.
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 max-w-3xl mx-auto">
              {[
                { count: "100", label: "Seats total" },
                { count: "$25/mo", label: "Full Premium access" },
                { count: "12-mo", label: "Price lock" },
                { count: "NDA", label: "Required to join" },
              ].map(item => (
                <div
                  key={item.label}
                  className="p-6 rounded-xl border border-border/60 bg-card"
                >
                  <p
                    className="text-2xl font-bold mb-1"
                    style={{ color: BRAND.gold }}
                  >
                    {item.count}
                  </p>
                  <p className="text-sm text-muted-foreground">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section
          className="py-20"
          style={{ backgroundColor: `${BRAND.gold}08` }}
        >
          <div className="max-w-3xl mx-auto px-4 text-center">
            <div className="flex justify-center mb-8">
              <img
                src={BRAND.logoSquare}
                alt="Startup Anthology Logo"
                className="h-20 w-auto object-contain opacity-90"
              />
            </div>
            <h2 className="text-3xl font-bold mb-4">
              Ready to See Your Future More Clearly?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Join the business owners, operators, and finance teams who trust
              Horizon to model their growth and plan their next moves.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href={SIGNUP_URL("beta")}>
                <Button
                  size="lg"
                  className="text-white"
                  style={{ backgroundColor: BRAND.gold }}
                >
                  Join Beta
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </a>
              <Link href="/pricing">
                <Button size="lg" variant="outline" className="border-border">
                  View Pricing
                </Button>
              </Link>
            </div>
            <p className="text-sm text-muted-foreground mt-6">
              Want to understand how we build trust through transparency?{" "}
              <Link
                href="/methodology"
                className="underline"
                style={{ color: BRAND.gold }}
              >
                Read our methodology report
              </Link>
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
