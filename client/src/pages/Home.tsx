/*
 * Design: "Warm Precision" — Homepage
 * Positioning: Describe your business. Horizon builds the model.
 * Audience: Small business owners who need a financial model but not a finance degree.
 * Brand: Startup Anthology. Gold #bb935b
 */
import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { IMAGES, BRAND, SIGNUP_URL } from "@/lib/constants";
import { SITE_URL, SITE_NAME } from "@shared/const";
import { useSiteContent } from "@/hooks/useSiteContent";
import {
  Layers,
  ShoppingCart,
  Briefcase,
  Store,
  MapPin,
  Building,
  Home as HomeIcon,
  Target,
  BarChart3,
  Brain,
  Wallet,
  GitCompare,
  ArrowRight,
  CheckCircle2,
  HardHat,
  Shield,
  Users,
  Truck,
  ShieldCheck,
  Rocket,
  FileText,
  Download,
} from "lucide-react";

const BUSINESS_TYPES = [
  { label: "SaaS", Icon: Layers },
  { label: "E-Commerce", Icon: ShoppingCart },
  { label: "Professional Services", Icon: Briefcase },
  { label: "Marketplace", Icon: Store },
  { label: "Land Development", Icon: MapPin },
  { label: "Real Estate", Icon: Building },
  { label: "Homestead Development", Icon: HomeIcon },
  { label: "Contractor", Icon: HardHat },
  { label: "Equipment Leasing", Icon: Truck },
  { label: "Insurance Broker", Icon: ShieldCheck },
  { label: "Custom", Icon: Target },
];

const CORE_FEATURES = [
  {
    Icon: BarChart3,
    title: "Custom Revenue Models",
    description:
      "Configure revenue drivers that match how you actually make money — subscriptions, transactions, retainers, project fees, rental income, or any combination of revenue streams.",
  },
  {
    Icon: Wallet,
    title: "Funding & Financing",
    description:
      "Track grants, investments, and loans. Auto-calculated payment schedules flow directly into your financial statements.",
  },
  {
    Icon: GitCompare,
    title: "Scenario Planning",
    description:
      "Compare optimistic, base, and pessimistic scenarios to prepare for any outcome with confidence.",
  },
  {
    Icon: Brain,
    title: "AI-Powered Insights",
    description:
      "Every plan includes an AI assistant that explains KPIs and metrics. Premium adds Forecaster Pro — a 23-tool AI agent that builds models through conversation.",
  },
];

const PAIN_BLOCKS = [
  {
    problem: "You're spending hours fixing broken formulas.",
    solution:
      "Horizon handles every formula, cross-reference, and financial statement linkage automatically.",
  },
  {
    problem: "Your forecast is out of date the moment you finish it.",
    solution:
      "Change one assumption and every metric, chart, and statement updates in real time.",
  },
  {
    problem: "You need a financial model but not a finance degree.",
    solution:
      "Choose your business type, answer a few questions, and get a complete forecast in minutes.",
  },
  {
    problem: "You can't get a clear answer on cash flow or monthly expenses.",
    solution:
      "Horizon calculates the numbers that matter and shows them on a single dashboard — no digging required.",
  },
];

type Tab = "digital" | "services" | "property" | "specialty";

const MODEL_TABS: { key: Tab; label: string }[] = [
  { key: "digital", label: "Digital & Tech" },
  { key: "services", label: "Services" },
  { key: "property", label: "Property & Development" },
  { key: "specialty", label: "Specialty" },
];

const MODEL_CONTENT: Record<
  Tab,
  { title: string; desc: string; best: string }[]
> = {
  digital: [
    {
      title: "SaaS",
      desc: "Subscription-based revenue with MRR, ARR, churn, and customer acquisition metrics. Built for recurring revenue businesses.",
      best: "Software companies, apps, subscription platforms",
    },
    {
      title: "E-Commerce",
      desc: "Transaction-based revenue with order value, purchase frequency, and seasonal adjustments for product-based businesses.",
      best: "Online stores, DTC brands, product businesses, retail operators",
    },
    {
      title: "Marketplace",
      desc: "GMV-based revenue with take rates, buyer-seller dynamics, and network effects modeling for two-sided platforms.",
      best: "Two-sided platforms, peer-to-peer, gig economy, booking platforms",
    },
  ],
  services: [
    {
      title: "Professional Services",
      desc: "Retainer and project-based revenue modeling with utilization rates and billing structures for service businesses.",
      best: "Consulting firms, agencies, freelancers, law firms",
    },
    {
      title: "Hybrid & Custom",
      desc: "Combine multiple revenue streams or build a completely custom model for any business structure.",
      best: "Unique business models, multi-revenue companies",
    },
  ],
  property: [
    {
      title: "Land Development",
      desc: "Project-based lot sale modeling with entitlement timelines, absorption rates, and development phase tracking.",
      best: "Land developers, subdivision projects, lot sales",
    },
    {
      title: "Real Estate",
      desc: "Rental unit modeling with vacancy rates, lease-up periods, rent escalation, and property management costs.",
      best: "Rental properties, commercial real estate, REITs",
    },
    {
      title: "Homestead Development",
      desc: "Phased construction with memberships, events, and multi-stream revenue modeling for mixed-use developments.",
      best: "Homestead communities, mixed-use developments",
    },
  ],
  specialty: [
    {
      title: "Contractor",
      desc: "Job-based revenue modeling with bid pipeline tracking, win rates, and job costing for materials, labor, and overhead.",
      best: "General contractors, construction companies, subcontractors",
    },
    {
      title: "Equipment Leasing",
      desc: "Fleet-based revenue modeling with fleet utilization, lease terms, maintenance costs, and depreciation tracking.",
      best: "Equipment rental companies, fleet operators, leasing firms",
    },
    {
      title: "Insurance Broker",
      desc: "Commission-based revenue modeling with policy renewals, carrier bonuses, and multi-line portfolio management.",
      best: "Insurance brokers, agencies, independent agents",
    },
  ],
};

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("digital");
  const content = useSiteContent("home");

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Horizon — Financial Modeling, without the spreadsheets.</title>
        <meta
          name="description"
          content="Horizon by Startup Anthology is the financial forecasting platform for small business owners. Describe your business in plain language — Horizon builds the financial model."
        />
        <meta
          property="og:title"
          content="Horizon — Financial Modeling, without the spreadsheets."
        />
        <meta
          property="og:description"
          content="Horizon by Startup Anthology is the financial forecasting platform for small business owners. Describe your business in plain language — Horizon builds the financial model."
        />
        <meta property="og:image" content={IMAGES.dashboardShowcase} />
        <meta property="og:url" content={`${SITE_URL}/`} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={SITE_NAME} />
        <link rel="canonical" href={`${SITE_URL}/`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={IMAGES.dashboardShowcase} />
        <meta
          name="twitter:title"
          content="Horizon — Financial Modeling, without the spreadsheets."
        />
        <meta
          name="twitter:description"
          content="Horizon by Startup Anthology is the financial forecasting platform for small business owners. Describe your business in plain language — Horizon builds the financial model."
        />
        <script type="application/ld+json">
          {JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: SITE_NAME,
              url: SITE_URL,
            },
            {
              "@context": "https://schema.org",
              "@type": "Organization",
              name: SITE_NAME,
              url: SITE_URL,
              logo: BRAND.logoSquare,
              sameAs: [
                "https://instagram.com/startupanthology",
                "https://facebook.com/StartupAntholo",
                "https://linkedin.com/company/startup-anthology-llc",
                "https://www.youtube.com/@StartupAnthology",
                "https://x.com/StartupAntholo",
              ],
            },
            {
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              name: "Horizon",
              applicationCategory: "FinancialApplication",
              operatingSystem: "Web",
              offers: {
                "@type": "Offer",
                priceCurrency: "USD",
                price: "0",
                description: "Free plan available",
              },
            },
          ])}
        </script>
      </Helmet>
      <Nav />
      <main className="pt-16">
        {/* ─── BETA BANNER (TOP) ─── */}
        <div
          className="border-b border-border/50"
          style={{ backgroundColor: `${BRAND.gold}10` }}
        >
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-center gap-3 text-sm">
            <span
              className="font-semibold px-2 py-0.5 rounded-full text-xs text-white"
              style={{ backgroundColor: BRAND.gold }}
            >
              Beta
            </span>
            <span className="text-foreground">
              Horizon is now in beta — $25/mo for Premium + Forecaster Pro (full
              value: $100/mo). 100-seat beta.
            </span>
            <a
              href={SIGNUP_URL("beta")}
              className="font-medium no-underline hover:underline"
              style={{ color: BRAND.gold }}
            >
              Join Beta <span aria-hidden="true">&rarr;</span>
            </a>
          </div>
        </div>

        {/* ─── HERO ─── */}
        <section className="relative overflow-hidden py-24 lg:py-36">
          <div className="relative max-w-6xl mx-auto px-4">
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
              <div className="space-y-8">
                <p
                  className="text-sm font-medium uppercase tracking-wider"
                  style={{ color: BRAND.gold }}
                >
                  Horizon by Startup Anthology
                </p>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
                  {(() => {
                    const h = content["home.hero.headline"] ?? "";
                    const commaIdx = h.lastIndexOf(",");
                    if (commaIdx === -1)
                      return <span style={{ color: BRAND.gold }}>{h}</span>;
                    return (
                      <>
                        {h.slice(0, commaIdx + 1)}
                        <br />
                        <span style={{ color: BRAND.gold }}>
                          {h.slice(commaIdx + 1).trim()}
                        </span>
                      </>
                    );
                  })()}
                </h1>
                <p className="text-lg text-muted-foreground max-w-lg leading-relaxed">
                  {content["home.hero.subheadline"]} {content["home.hero.body"]}
                </p>
                <div className="flex flex-wrap gap-4">
                  <a href={SIGNUP_URL("beta")}>
                    <Button
                      size="lg"
                      className="text-white shadow-lg"
                      style={{ backgroundColor: BRAND.gold }}
                    >
                      {content["home.hero.cta_primary"]}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </a>
                  <Link href="/demo">
                    <Button
                      size="lg"
                      variant="outline"
                      className="border-border bg-background/50 backdrop-blur-sm"
                    >
                      {content["home.hero.cta_secondary"]}
                    </Button>
                  </Link>
                </div>
                <div className="flex items-center gap-6 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-green-600" />
                    <span>{content["home.hero.trust_signal"]}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-600" />
                    <span>No credit card required</span>
                  </div>
                </div>
              </div>
              <div className="relative max-w-sm mx-auto lg:max-w-none">
                <div className="relative rounded-2xl overflow-hidden shadow-2xl ring-1 ring-border/50">
                  <img
                    src={IMAGES.dashboardShowcase}
                    alt="Horizon dashboard showing financial KPIs including MRR, Runway, and Burn Rate"
                    className="w-full h-auto"
                    width="600"
                    height="516"
                    fetchPriority="high"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── BETA CTA STRIP ─── */}
        <section
          className="py-6"
          style={{ backgroundColor: `${BRAND.gold}08` }}
        >
          <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left">
            <div>
              <p className="text-base font-semibold text-foreground">
                Join the Horizon Beta
              </p>
              <p className="text-sm text-muted-foreground">
                Beta: $25/mo for Premium + Forecaster Pro (full value: $100/mo).
                Free plan available.
              </p>
            </div>
            <a href={SIGNUP_URL("beta")} className="shrink-0">
              <Button
                className="text-white"
                style={{ backgroundColor: BRAND.gold }}
              >
                Join Beta
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </a>
          </div>
        </section>

        {/* ─── BUSINESS TYPES STRIP ─── */}
        <section className="py-8 border-y border-border/50 bg-secondary/30">
          <div className="max-w-6xl mx-auto px-4">
            <div className="flex justify-center mb-6">
              <img
                src={BRAND.logoSquare}
                alt="Startup Anthology Logo"
                className="h-16 w-auto object-contain"
                width="256"
                height="256"
                loading="lazy"
                decoding="async"
              />
            </div>
            <p className="text-center text-sm text-muted-foreground mb-4 font-medium">
              Built for every business type
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {BUSINESS_TYPES.map(({ label, Icon }) => (
                <div
                  key={label}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border/60 bg-card text-sm font-medium text-card-foreground shadow-sm"
                >
                  <Icon
                    className="h-4 w-4 shrink-0"
                    style={{ color: BRAND.gold }}
                  />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── PAIN / SOLUTION ─── */}
        <section className="py-24 bg-secondary/30">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Your job isn't wrestling with financial models.
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                Horizon handles the financial modeling so you can focus on
                running your business.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              {PAIN_BLOCKS.map((o, i) => (
                <div
                  key={i}
                  className="bg-card rounded-xl p-6 border border-border/60 shadow-sm"
                >
                  <p className="text-sm font-medium text-destructive/80 mb-3 flex items-start gap-2">
                    <span className="shrink-0 mt-0.5 w-5 h-5 rounded-full bg-destructive/10 flex items-center justify-center text-xs text-destructive">
                      ✕
                    </span>
                    {o.problem}
                  </p>
                  <p className="text-sm text-foreground flex items-start gap-2">
                    <CheckCircle2 className="shrink-0 mt-0.5 h-5 w-5 text-green-600" />
                    {o.solution}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── CORE FEATURES ─── */}
        <section className="py-24">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Your Financial Dashboard, Built from a Conversation
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                See the numbers that matter at a glance — revenue, margins, cash
                runway, break-even, and more — all in one customizable dashboard
                built for decision-making.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {CORE_FEATURES.map(f => (
                <Card
                  key={f.title}
                  className="p-6 space-y-4 bg-card border-border/60 shadow-sm hover:shadow-md transition-shadow duration-300"
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${BRAND.gold}12` }}
                  >
                    <f.Icon className="h-6 w-6" style={{ color: BRAND.gold }} />
                  </div>
                  <h3 className="text-lg font-semibold font-sans">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {f.description}
                  </p>
                </Card>
              ))}
            </div>
            <div className="text-center mt-10">
              <Link href="/features">
                <Button variant="outline" className="border-border">
                  Explore All Features
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* ─── WHO IT'S FOR ─── */}
        <section className="py-20 border-y border-border/50">
          <div className="max-w-5xl mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold mb-4">
                If you need a financial model, Horizon is for you.
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                You don't need to be a finance expert. You just need to know
                your business.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  title: "Business Owners",
                  desc: "Get a clear picture of revenue, expenses, and cash flow without hiring a CFO or learning Excel.",
                },
                {
                  title: "Owners & Operators",
                  desc: "Model growth, plan your next hire, and answer lender questions with confidence.",
                },
                {
                  title: "Contractors & Builders",
                  desc: "Track job pipeline, costs, and cash flow across multiple projects without a custom spreadsheet.",
                },
                {
                  title: "Real Estate Investors",
                  desc: "Model rental income, vacancy rates, debt service, and property-level returns in one place.",
                },
                {
                  title: "Land Developers",
                  desc: "Forecast lot sales, absorption rates, and development phases with purpose-built inputs.",
                },
                {
                  title: "New Businesses",
                  desc: "Model your cash flow before you've earned your first dollar. Know how long your savings last.",
                },
              ].map(item => (
                <div
                  key={item.title}
                  className="p-5 rounded-xl border border-border/60 bg-card"
                >
                  <h4
                    className="font-semibold font-sans mb-2"
                    style={{ color: BRAND.gold }}
                  >
                    {item.title}
                  </h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
              {/* Business Coaches & Consultants */}
              <div className="p-5 rounded-xl border border-border/60 bg-card">
                <h4
                  className="font-semibold font-sans mb-2"
                  style={{ color: BRAND.gold }}
                >
                  Business Coaches &amp; Consultants
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Recommend a tool your clients can use on their own.
                  Export-quality financials. 25% recurring commission.{" "}
                  <Link
                    href="/contact"
                    className="underline hover:no-underline"
                    style={{ color: BRAND.gold }}
                  >
                    Become a partner
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── BUSINESS MODEL EXPLORER ─── */}
        <section className="py-24">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Find the Right Model for Your Business
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                Eleven business types organized by category. Each comes with
                tailored revenue drivers, industry-specific KPIs, and smart
                defaults to get you started fast.
              </p>
            </div>

            <div className="flex justify-center gap-2 mb-10">
              {MODEL_TABS.map(t => (
                <button
                  key={t.key}
                  onClick={() => setActiveTab(t.key)}
                  className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    activeTab === t.key
                      ? "text-white shadow-md"
                      : "bg-card text-muted-foreground border border-border/60 hover:text-foreground hover:border-border"
                  }`}
                  style={
                    activeTab === t.key
                      ? { backgroundColor: BRAND.gold }
                      : undefined
                  }
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {MODEL_CONTENT[activeTab].map(m => (
                <Card
                  key={m.title}
                  className="p-6 space-y-4 bg-card border-border/60 shadow-sm hover:shadow-md transition-shadow"
                >
                  <h3 className="text-xl font-semibold font-sans">{m.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {m.desc}
                  </p>
                  <p className="text-xs text-muted-foreground/70 italic">
                    Best for: {m.best}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* ─── SBA LOAN PROJECTIONS ─── */}
        <section className="py-24 bg-secondary/30">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-12">
              <p
                className="text-sm font-medium uppercase tracking-wider mb-2"
                style={{ color: BRAND.gold }}
              >
                Lender-Ready Financials
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Built for SBA Loan Applications
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                Horizon produces the P&amp;L and cash-flow projections your
                lender requires — formatted, documented, and ready to submit.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3 max-w-4xl mx-auto mb-10">
              <Card className="p-6 space-y-3 bg-card border-border/60 shadow-sm hover:shadow-md transition-shadow duration-300">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${BRAND.gold}12` }}
                >
                  <BarChart3
                    className="w-5 h-5"
                    style={{ color: BRAND.gold }}
                  />
                </div>
                <h3 className="font-semibold text-base">
                  3-Year Financial Projections
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  The bank wants to see where your business is headed. Horizon
                  builds month-by-month P&amp;L, cash flow, and balance sheet
                  projections — the same documents your lender&apos;s
                  underwriter reviews.
                </p>
              </Card>

              <Card className="p-6 space-y-3 bg-card border-border/60 shadow-sm hover:shadow-md transition-shadow duration-300">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${BRAND.gold}12` }}
                >
                  <FileText className="w-5 h-5" style={{ color: BRAND.gold }} />
                </div>
                <h3 className="font-semibold text-base">
                  Every Number Backed Up
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  No black boxes. Every projection ties back to assumptions you
                  control — seasonal revenue swings, slow-season expenses, cash
                  on hand. Your lender sees exactly how you got there.
                </p>
              </Card>

              <Card className="p-6 space-y-3 bg-card border-border/60 shadow-sm hover:shadow-md transition-shadow duration-300">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${BRAND.gold}12` }}
                >
                  <Download className="w-5 h-5" style={{ color: BRAND.gold }} />
                </div>
                <h3 className="font-semibold text-base">Export and Submit</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Download your full projection package as a formatted PDF. Hand
                  it to your lender, your accountant, or attach it to your SBA
                  application — no reformatting needed.
                </p>
              </Card>
            </div>

            <div className="text-center">
              <a href={SIGNUP_URL("free")}>
                <Button
                  size="lg"
                  className="text-white"
                  style={{ backgroundColor: BRAND.gold }}
                >
                  Start your SBA projections free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </a>
            </div>
          </div>
        </section>

        {/* ─── PRICING SUMMARY ─── */}
        <section className="py-24">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Simple, Transparent Pricing
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                Start free and upgrade when you're ready. No surprises, no
                hidden fees.
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-3 max-w-4xl mx-auto">
              {/* Free */}
              <Card className="p-6 bg-card border-border/60 shadow-sm">
                <h3 className="text-xl font-semibold font-sans mb-1">Free</h3>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl font-bold font-sans">$0</span>
                  <span className="text-sm text-muted-foreground">/month</span>
                </div>
                <p className="text-sm text-muted-foreground mb-6">
                  Try it with one model. No card required.
                </p>
                <ul className="space-y-2.5 text-sm mb-6">
                  {[
                    "1 financial model",
                    "All 11 business types",
                    "Full financial statements",
                    "All KPIs and metrics",
                    "Scenario planning",
                    "PDF, Excel, and CSV export",
                  ].map(f => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <a href={SIGNUP_URL("free")}>
                  <Button variant="outline" className="w-full border-border">
                    Get Started — Free
                  </Button>
                </a>
              </Card>

              {/* Pro */}
              <Card
                className="p-6 bg-card border-2 shadow-lg relative"
                style={{ borderColor: BRAND.gold }}
              >
                <div
                  className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 text-white text-xs font-medium rounded-full"
                  style={{ backgroundColor: BRAND.gold }}
                >
                  Popular
                </div>
                <h3 className="text-xl font-semibold font-sans mb-1">Pro</h3>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl font-bold font-sans">$25</span>
                  <span className="text-sm text-muted-foreground">/month</span>
                </div>
                <p className="text-sm text-muted-foreground mb-6">
                  Unlimited models. Enhanced scenario planning.
                </p>
                <ul className="space-y-2.5 text-sm mb-6">
                  {[
                    "Everything in Free",
                    "Unlimited financial models",
                    "What-If simulations",
                    "Scenario snapshots",
                    "Priority support",
                    "Ad-free experience",
                  ].map(f => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <a href={SIGNUP_URL("pro")}>
                  <Button
                    className="w-full text-white"
                    style={{ backgroundColor: BRAND.gold }}
                  >
                    Get Started — Pro
                  </Button>
                </a>
              </Card>

              {/* Premium */}
              <Card className="p-6 bg-card border-border/60 shadow-sm">
                <h3 className="text-xl font-semibold font-sans mb-1">
                  Premium
                </h3>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl font-bold font-sans">$50</span>
                  <span className="text-sm text-muted-foreground">/month</span>
                </div>
                <p className="text-sm text-muted-foreground mb-6">
                  Forecaster Pro AI agent included.
                </p>
                <ul className="space-y-2.5 text-sm mb-6">
                  {[
                    "Everything in Pro",
                    "Forecaster Pro — 23-tool AI agent",
                    "Deep financial analysis",
                    "P&L import analysis",
                    "AI health scores & risk flags",
                  ].map(f => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <a href={SIGNUP_URL("premium")}>
                  <Button variant="outline" className="w-full border-border">
                    Get Started — Premium
                  </Button>
                </a>
              </Card>
            </div>
            <div className="text-center mt-8">
              <Link href="/pricing">
                <Button
                  variant="ghost"
                  className="text-muted-foreground hover:text-foreground"
                >
                  View full pricing details
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* ─── FINAL CTA ─── */}
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0">
            <img
              src={IMAGES.ctaBackground}
              alt="Abstract background pattern"
              className="w-full h-full object-cover opacity-40"
              loading="lazy"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/50" />
          </div>
          <div className="relative max-w-3xl mx-auto px-4 text-center">
            <div className="flex justify-center mb-8">
              <img
                src={BRAND.logoSquare}
                alt="Startup Anthology Logo"
                className="h-20 w-auto object-contain opacity-90"
                width="256"
                height="256"
                loading="lazy"
                decoding="async"
              />
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Stop guessing. Start modeling.
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
              Get a complete financial forecast in minutes — no formulas, no
              version control, no finance degree required.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href={SIGNUP_URL("beta")}>
                <Button
                  size="lg"
                  className="text-white shadow-lg"
                  style={{ backgroundColor: BRAND.gold }}
                >
                  Join Beta
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </a>
              <Link href="/demo">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-border bg-background/50 backdrop-blur-sm"
                >
                  See Live Demo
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
