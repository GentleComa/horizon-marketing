/*
 * Design: "Warm Precision" — Homepage
 * This IS StartupAnthology.com. Horizon is the flagship product.
 * Brand: Startup Anthology. Gold #bb935b
 */
import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { IMAGES, BRAND, LOGIN_URL, DEMO_URL } from "@/lib/constants";
import {
  Layers, ShoppingCart, Briefcase, Store, MapPin, Building, Home as HomeIcon, Target,
  BarChart3, TrendingUp, Shield, Brain, Wallet, GitCompare,
  FileText, Users, Download, ArrowRight, CheckCircle2, Sparkles, HardHat, Rocket, BarChart2,
} from "lucide-react";

const BUSINESS_TYPES = [
  { label: "SaaS", Icon: Layers },
  { label: "E-Commerce", Icon: ShoppingCart },
  { label: "Professional Services", Icon: Briefcase },
  { label: "Marketplace", Icon: Store },
  { label: "Contractor / Construction", Icon: HardHat },
  { label: "Land Development", Icon: MapPin },
  { label: "Real Estate", Icon: Building },
  { label: "Homestead Development", Icon: HomeIcon },
  { label: "Custom", Icon: Target },
];

const CORE_FEATURES = [
  {
    Icon: BarChart3,
    title: "Custom Revenue Models",
    description: "Configure revenue drivers that match your business — subscriptions, transactions, retainers, marketplace fees, lot sales, or rental income.",
  },
  {
    Icon: Wallet,
    title: "Funding & Financing",
    description: "Track grants, investments, and loans. Auto-calculated payment schedules flow directly into your financial statements.",
  },
  {
    Icon: GitCompare,
    title: "Scenario Planning",
    description: "Compare optimistic, base, and pessimistic scenarios to prepare for any outcome with confidence.",
  },
  {
    Icon: Brain,
    title: "AI-Powered Insights",
    description: "Get supportive guidance from our AI assistant that explains KPIs, metrics, and actionable next steps.",
  },
];

const OBJECTION_BLOCKS = [
  {
    problem: "Spreadsheets break when your model gets complex.",
    solution: "Horizon handles the formulas, cross-references, and financial statement linkages automatically.",
  },
  {
    problem: "Forecasts go stale because they're too hard to update.",
    solution: "Change one assumption and watch every metric, chart, and statement update in real time.",
  },
  {
    problem: "Your team can't align on the numbers.",
    solution: "One source of truth with scenario comparisons, model changelogs, and exportable reports.",
  },
  {
    problem: "Building a usable financial model takes weeks.",
    solution: "Choose your business type, configure a few settings, and get a complete forecast in minutes.",
  },
];

type Tab = "digital" | "services" | "property";

const MODEL_TABS: { key: Tab; label: string }[] = [
  { key: "digital", label: "Digital & Tech" },
  { key: "services", label: "Services" },
  { key: "property", label: "Property & Development" },
];

const MODEL_CONTENT: Record<Tab, { title: string; desc: string; best: string }[]> = {
  digital: [
    { title: "SaaS", desc: "Subscription-based revenue with MRR, ARR, churn, and customer acquisition metrics. Built for recurring revenue businesses.", best: "Software companies, apps, subscription platforms" },
    { title: "E-Commerce", desc: "Transaction-based revenue with order value, purchase frequency, and seasonal adjustments for product-based businesses.", best: "Online stores, DTC brands, product businesses" },
    { title: "Marketplace", desc: "GMV-based revenue with take rates, buyer-seller dynamics, and network effects modeling for two-sided platforms.", best: "Two-sided platforms, peer-to-peer, gig economy" },
  ],
  services: [
    { title: "Professional Services", desc: "Retainer and project-based revenue modeling with utilization rates and billing structures for service businesses.", best: "Consulting firms, agencies, freelancers, law firms" },
    { title: "Contractor / Construction", desc: "Job pipeline management with per-job cost tracking, deposit and progress payment recognition, and overhead modeling for project-based businesses.", best: "General contractors, construction companies, subcontractors" },
    { title: "Hybrid & Custom", desc: "Combine multiple revenue streams or create a completely custom model flexible enough for any business structure.", best: "Unique business models, multi-revenue companies" },
  ],
  property: [
    { title: "Land Development", desc: "Project-based lot sale modeling with entitlement timelines, absorption rates, and development phase tracking.", best: "Land developers, subdivision projects, lot sales" },
    { title: "Real Estate", desc: "Rental unit modeling with vacancy rates, lease-up periods, rent escalation, and property management costs.", best: "Rental properties, commercial real estate, REITs" },
    { title: "Homestead Development", desc: "Dual-purpose facilities with phased construction, memberships, events, and multi-stream revenue modeling.", best: "Homestead communities, mixed-use developments" },
  ],
};

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("digital");

  useEffect(() => {
    document.title = "Startup Anthology — Financial Modeling Software for Startups";
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="pt-16">

        {/* ─── HERO ─── */}
        <section className="relative overflow-hidden py-24 lg:py-36">
          <div className="relative max-w-6xl mx-auto px-4">
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
              <div className="space-y-8">
                                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border/60 bg-secondary/50 text-sm mb-6">
                  <Sparkles className="h-4 w-4" style={{ color: BRAND.gold }} />
                  Startup Anthology presents Horizon
                </div>
                <p className="text-sm font-medium uppercase tracking-wider mb-4" style={{ color: BRAND.gold }}>
                  Financial Modeling Software to...
                </p>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
                  Educate. Equip.<br />
                  <span style={{ color: BRAND.gold }}>Elevate.</span>
                </h1>
                <p className="text-lg text-muted-foreground max-w-lg leading-relaxed">
                  Startup Anthology builds tools for startup employees and founders. Horizon is our flagship financial forecasting platform — purpose-built to replace fragile spreadsheets with a modeling environment that stays accurate as your business grows.
                </p>
                <div className="flex flex-wrap gap-4">
                  <a href={LOGIN_URL}>
                    <Button size="lg" className="text-white shadow-lg" style={{ backgroundColor: BRAND.gold }}>
                      Try Horizon Free
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </a>
                  <a href={DEMO_URL}>
                    <Button size="lg" variant="outline" className="border-border bg-background/50 backdrop-blur-sm">
                      See Live Demo
                    </Button>
                  </a>
                </div>
                <div className="flex items-center gap-6 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-green-600" />
                    <span>Free plan available</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-600" />
                    <span>No credit card required</span>
                  </div>
                </div>
              </div>
              <div className="relative hidden lg:block">
                <div className="relative rounded-2xl overflow-hidden shadow-2xl ring-1 ring-border/50">
                  <img
                    src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/AYpGtHRonMwcfibX.webp"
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

        {/* ─── BUSINESS TYPES STRIP ─── */}
        <section className="py-8 border-y border-border/50 bg-secondary/30">
          <div className="max-w-6xl mx-auto px-4">
            {/* SA Logo */}
            <div className="flex justify-center mb-6">
              <img
                src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/RwJghGaGGtvuGXfL.webp"
                alt="Startup Anthology Logo"
                className="h-16 w-auto object-contain"
                width="256"
                height="256"
              />
            </div>
            <p className="text-center text-sm text-muted-foreground mb-4 font-medium">Horizon supports every business type</p>
            <div className="flex flex-wrap justify-center gap-3">
              {BUSINESS_TYPES.map(({ label, Icon }) => (
                <div
                  key={label}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border/60 bg-card text-sm font-medium text-card-foreground shadow-sm"
                >
                  <Icon className="h-4 w-4 shrink-0" style={{ color: BRAND.gold }} />
                  <span>{label}</span>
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
                See Your Financials at a Glance
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                Track the metrics that matter most — MRR, LTV/CAC ratio, runway, burn rate, and more — all in one customizable dashboard.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {CORE_FEATURES.map((f) => (
                <Card
                  key={f.title}
                  className="p-6 space-y-4 bg-card border-border/60 shadow-sm hover:shadow-md transition-shadow duration-300"
                >
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${BRAND.gold}12` }}>
                    <f.Icon className="h-6 w-6" style={{ color: BRAND.gold }} />
                  </div>
                  <h3 className="text-lg font-semibold font-sans">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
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

        {/* ─── BRAND STATEMENT ─── */}
        <section className="py-20 border-y border-border/50">
          <div className="max-w-4xl mx-auto px-4">
            <div className="flex flex-col items-center text-center space-y-6">
              <img
                src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/xMAcqDsYLelxJDsQ.png"
                alt="Startup Anthology Logo"
                className="h-32 w-auto object-contain"
              />
              <h2 className="text-2xl sm:text-3xl font-bold max-w-2xl">
                Built for startup employees and founders who want clearer financial understanding and better decisions.
              </h2>
              <p className="text-lg text-muted-foreground max-w-xl">
                Startup Anthology makes startup finance accessible, practical, and actionable — regardless of your financial background.
              </p>
            </div>
          </div>
        </section>

        {/* ─── OBJECTION HANDLING ─── */}
        <section className="py-24 bg-secondary/30">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Stop Fighting Your Spreadsheet
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                Horizon replaces fragile spreadsheets with a purpose-built modeling environment that stays accurate as your business grows.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              {OBJECTION_BLOCKS.map((o, i) => (
                <div key={i} className="bg-card rounded-xl p-6 border border-border/60 shadow-sm">
                  <p className="text-sm font-medium text-destructive/80 mb-3 flex items-start gap-2">
                    <span className="shrink-0 mt-0.5 w-5 h-5 rounded-full bg-destructive/10 flex items-center justify-center text-xs text-destructive">✕</span>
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

        {/* ─── BUSINESS MODEL EXPLORER ─── */}
        <section className="py-24">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Find the Right Model for Your Business
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                Nine business types organized by category. Each model comes with tailored revenue drivers, industry-specific KPIs, and smart defaults.
              </p>
            </div>

            {/* Tabs */}
            <div className="flex justify-center gap-2 mb-10">
              {MODEL_TABS.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setActiveTab(t.key)}
                  className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    activeTab === t.key
                      ? "text-white shadow-md"
                      : "bg-card text-muted-foreground border border-border/60 hover:text-foreground hover:border-border"
                  }`}
                  style={activeTab === t.key ? { backgroundColor: BRAND.gold } : undefined}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="grid gap-6 md:grid-cols-3">
              {MODEL_CONTENT[activeTab].map((m) => (
                <Card key={m.title} className="p-6 space-y-4 bg-card border-border/60 shadow-sm hover:shadow-md transition-shadow">
                  <h3 className="text-xl font-semibold font-sans">{m.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{m.desc}</p>
                  <p className="text-xs text-muted-foreground/70 italic">Best for: {m.best}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* ─── PRICING SUMMARY ─── */}
        <section className="py-24 bg-secondary/30">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Simple, Transparent Pricing
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                Start free and upgrade when you're ready. No surprises, no hidden fees.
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
                <p className="text-sm text-muted-foreground mb-6">Perfect for exploring your first model.</p>
                <ul className="space-y-2.5 text-sm mb-6">
                  {["1 financial model", "Income Statement & Cash Flow", "Balance Sheet projections", "Core KPIs (MRR, ARR, Burn Rate)", "3 scenario comparisons", "Basic AI assistance"].map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <a href={LOGIN_URL}>
                  <Button variant="outline" className="w-full border-border">Get Started</Button>
                </a>
              </Card>

              {/* Pro */}
              <Card className="p-6 bg-card border-2 shadow-lg relative" style={{ borderColor: BRAND.gold }}>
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
                <p className="text-sm text-muted-foreground mb-6">For growing teams and multiple projects.</p>
                <ul className="space-y-2.5 text-sm mb-6">
                  {["Unlimited models", "All 9 business types", "Complete financial statements", "Full KPIs (CAC, LTV, Runway)", "TAM/SAM/SOM market sizing", "Staff team planning", "Custom branding"].map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <a href={LOGIN_URL}>
                  <Button className="w-full text-white" style={{ backgroundColor: BRAND.gold }}>Upgrade to Pro</Button>
                </a>
              </Card>

              {/* Premium */}
              <Card className="p-6 bg-card border-border/60 shadow-sm">
                <h3 className="text-xl font-semibold font-sans mb-1">Premium</h3>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl font-bold font-sans">$50</span>
                  <span className="text-sm text-muted-foreground">/month</span>
                </div>
                <p className="text-sm text-muted-foreground mb-6">Enhanced AI for deeper insights.</p>
                <ul className="space-y-2.5 text-sm mb-6">
                  {["Everything in Pro", "Enhanced AI insights", "Deep financial analysis", "Strategic recommendations", "Industry benchmarking", "Risk assessment guidance", "Priority support"].map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <a href={LOGIN_URL}>
                  <Button variant="outline" className="w-full border-border">Go Premium</Button>
                </a>
              </Card>
            </div>
            <div className="text-center mt-8">
              <Link href="/pricing">
                <Button variant="ghost" className="text-muted-foreground hover:text-foreground">
                  View full pricing details
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* ─── SUITE MENTION ─── */}
        <section className="py-10 border-y border-border/50">
          <div className="max-w-5xl mx-auto px-4 text-center">
            <p className="text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Rocket className="h-3.5 w-3.5 shrink-0" style={{ color: BRAND.gold }} />
                <span>Horizon is part of the upcoming <span className="font-medium text-foreground">Startup Anthology Suite</span> — more tools coming soon.</span>
              </span>
            </p>
          </div>
        </section>

        {/* ─── FINAL CTA ─── */}
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0">
            <img src={IMAGES.ctaBackground} alt="Warm abstract background with soft gradients" className="w-full h-full object-cover opacity-40" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/50" />
          </div>
          <div className="relative max-w-3xl mx-auto px-4 text-center">
            {/* SA Logo */}
            <div className="flex justify-center mb-8">
              <img
                src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/xMAcqDsYLelxJDsQ.png"
                alt="Startup Anthology Logo"
                className="h-20 w-auto object-contain opacity-90"
              />
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Ready to See Your Future?
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
              Start building your financial model in minutes. No spreadsheet experience required.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href={LOGIN_URL}>
                <Button size="lg" className="text-white shadow-lg" style={{ backgroundColor: BRAND.gold }}>
                  Try Horizon Free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </a>
              <a href={DEMO_URL}>
                <Button size="lg" variant="outline" className="border-border bg-background/50 backdrop-blur-sm">
                  See Live Demo
                </Button>
              </a>
            </div>
          </div>
        </section>

      </main>
      <Footer />
    </div>
  );
}
