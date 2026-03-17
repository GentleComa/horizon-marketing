/*
 * Design: "Warm Precision" — Features Page
 * Positioning: What Horizon does, not who uses it.
 * Brand: Startup Anthology. Gold #bb935b
 */
import { useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { IMAGES, BRAND, SIGNUP_URL } from "@/lib/constants";
import {
  BarChart3, TrendingUp, Brain, Wallet, GitCompare, Target,
  FileText, Users, Download, ArrowRight, Sparkles, Layers,
  LayoutDashboard, BookOpen, History, MessageCircle, Shield,
  Globe, PieChart, Newspaper, Settings2, HardHat,
} from "lucide-react";

interface Feature {
  Icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  title: string;
  description: string;
}

const MODELING_FEATURES: Feature[] = [
  { Icon: Layers, title: "11 Business Types, Built In", description: "SaaS, E-Commerce, Professional Services, Marketplace, Contractor, Land Development, Real Estate, Homestead Development, Equipment Leasing, Insurance Broker, and Custom. Each comes with tailored revenue drivers and smart defaults." },
  { Icon: FileText, title: "Live Financial Statements", description: "Income Statement, Balance Sheet, and Cash Flow Statement that update instantly as you change any input. No formulas to write or maintain." },
  { Icon: BarChart3, title: "Custom Revenue Drivers", description: "Model subscriptions, transactions, retainers, marketplace fees, lot sales, job pipelines, and more — with inputs that match how your business actually earns money." },
  { Icon: Users, title: "Staff & Expense Planning", description: "Plan your team with revenue-based scaling triggers. Build expense categories that grow with your business automatically." },
];

const ANALYTICS_FEATURES: Feature[] = [
  { Icon: LayoutDashboard, title: "KPI Dashboard", description: "Your command center for MRR, LTV/CAC, Runway, Burn Rate, and more. Toggle and reorder widgets to show what matters to you." },
  { Icon: GitCompare, title: "Scenario Planning", description: "Model best-case, base-case, and worst-case outcomes side by side. Use simple multipliers to stress-test your assumptions in seconds." },
  { Icon: PieChart, title: "Market Sizing (TAM/SAM/SOM)", description: "Define and quantify your total, serviceable, and obtainable addressable markets. Useful for planning and investor conversations." },
  { Icon: Globe, title: "Market Insights & Benchmarks", description: "Real-time economic indicators, industry performance data, and competitive benchmarks — inside the platform." },
];

const AI_FEATURES: Feature[] = [
  { Icon: Brain, title: "AI Financial Assistant", description: "Ask questions about your model in plain language. The assistant understands your numbers and explains what they mean — no finance background required." },
  { Icon: Sparkles, title: "Forecaster Pro AI Agent", description: "Your personal AI modeling agent. Describe your business, and Forecaster Pro builds the model for you. Modify it through conversation. Available as a +$50/mo add-on." },
  { Icon: TrendingUp, title: "Enhanced AI Insights", description: "Deeper analysis, strategic recommendations, investor-ready insights, and risk assessment. Included in the Premium plan." },
];

const WORKFLOW_FEATURES: Feature[] = [
  { Icon: Wallet, title: "Funding & Financing", description: "Integrate equity, grants, and SBA loans into your plan. Auto-calculated payment schedules flow directly into your financial statements." },
  { Icon: History, title: "Model Changelog", description: "Every change to your forecast is tracked with user and AI attribution. Revert to any previous version at any time." },
  { Icon: Download, title: "Data Export", description: "Export to PDF, Excel, or CSV for investor updates, board presentations, and internal reviews." },
  { Icon: BookOpen, title: "Financial Glossary", description: "Definitions, examples, healthy ranges, and industry benchmarks for every financial term in the platform." },
  { Icon: Newspaper, title: "Financial News Feed", description: "Relevant financial news and market updates inside the app, so you don't have to leave to stay current." },
  { Icon: MessageCircle, title: "In-App Support", description: "Integrated support chat with file attachments. Get help without leaving the platform." },
  { Icon: Shield, title: "Balance Sheet Audit", description: "Automatic verification that Assets = Liabilities + Equity across all periods. Errors are flagged before they compound." },
  { Icon: Settings2, title: "Guided Setup & Tutorials", description: "Interactive onboarding tours and module-specific tutorials. You don't need to figure it out on your own." },
];

function FeatureGrid({ features, columns = 4 }: { features: Feature[]; columns?: number }) {
  const colClass = columns === 3 ? "md:grid-cols-3" : columns === 2 ? "md:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-4";
  return (
    <div className={`grid gap-6 ${colClass}`}>
      {features.map((f) => (
        <Card key={f.title} className="p-6 space-y-3 bg-card border-border/60 shadow-sm hover:shadow-md transition-shadow duration-300">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${BRAND.gold}12` }}>
            <f.Icon className="h-5 w-5" style={{ color: BRAND.gold }} />
          </div>
          <h3 className="text-base font-semibold font-sans">{f.title}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
        </Card>
      ))}
    </div>
  );
}

export default function Features() {
  useEffect(() => {
    document.title = "Horizon Features — Financial Modeling Without the Spreadsheet | Startup Anthology";
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="pt-16">

        {/* Hero */}
        <section className="py-24 lg:py-32">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              Everything You Need to Model Your Future
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Horizon gives you the tools to understand your business, plan for what's ahead, and make decisions with confidence — without wrestling with spreadsheets.
            </p>
          </div>
        </section>

        {/* Core Modeling */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4">
            <div className="mb-12">
              <p className="text-sm font-medium uppercase tracking-wider mb-2" style={{ color: BRAND.gold }}>Core Modeling</p>
              <h2 className="text-3xl font-bold mb-3">Business Models That Fit Your Business</h2>
              <p className="text-muted-foreground max-w-xl">Whether you're running a SaaS company, an e-commerce store, a services firm, a marketplace, a contracting business, a land or real estate development, a homestead project, an equipment leasing operation, an insurance brokerage, or a custom model — we've got you covered with tailored revenue drivers.</p>
            </div>
            <FeatureGrid features={MODELING_FEATURES} />
          </div>
        </section>

        {/* How Your Forecast Comes Together */}
        <section className="py-20 bg-secondary/30">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-12">
              <p className="text-sm font-medium uppercase tracking-wider mb-2" style={{ color: BRAND.gold }}>The Flow</p>
              <h2 className="text-3xl font-bold mb-3">How Your Forecast Comes Together</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">Horizon guides you through a logical flow — from customer acquisition to net income — so every number connects and makes sense.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {[
                { step: "1", title: "Customer Acquisition", desc: "Define how you attract customers — traffic, conversion rates, and growth patterns." },
                { step: "2", title: "Revenue Generation", desc: "Configure pricing, purchase frequency, and revenue streams that match your model." },
                { step: "3", title: "Cost Structure", desc: "Add expenses, staff costs, and operational overhead that scale with your business." },
                { step: "4", title: "Financial Statements", desc: "Income Statement, Cash Flow, and Balance Sheet generate automatically from your inputs." },
              ].map((item) => (
                <div key={item.step} className="text-center">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-lg" style={{ backgroundColor: BRAND.gold }}>
                    {item.step}
                  </div>
                  <h3 className="font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-10 p-6 rounded-xl border border-border/60 bg-card">
              <div className="flex items-start gap-3">
                <BookOpen className="h-5 w-5 mt-0.5 shrink-0" style={{ color: BRAND.gold }} />
                <div>
                  <h4 className="font-semibold mb-1">Guided Inputs with Benchmarks</h4>
                  <p className="text-sm text-muted-foreground">Not sure what numbers to use? Our "What's typical?" hints show you industry benchmarks so you can make informed decisions, even if you're new to financial modeling.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Financial Statements */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-12">
              <p className="text-sm font-medium uppercase tracking-wider mb-2" style={{ color: BRAND.gold }}>Outputs</p>
              <h2 className="text-3xl font-bold mb-3">Professional-Grade Financial Statements</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">Generate the same financial projections that investors and lenders expect, without needing an accounting degree.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {[
                { Icon: FileText, title: "Income Statement", desc: "Track revenue, expenses, and profitability over time. See exactly how your business is performing month by month." },
                { Icon: TrendingUp, title: "Cash Flow Statement", desc: "Understand where your cash is coming from and where it's going. Never be surprised by a cash crunch again." },
                { Icon: BarChart3, title: "Balance Sheet", desc: "Project your assets, liabilities, and equity. See the full picture of your company's financial health." },
              ].map(({ Icon, title, desc }) => (
                <Card key={title} className="p-6 space-y-3 bg-card border-border/60 shadow-sm">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${BRAND.gold}12` }}>
                    <Icon className="h-5 w-5" style={{ color: BRAND.gold }} />
                  </div>
                  <h3 className="text-base font-semibold">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Funding & Financing */}
        <section className="py-20 bg-secondary/30">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-12">
              <p className="text-sm font-medium uppercase tracking-wider mb-2" style={{ color: BRAND.gold }}>Capital</p>
              <h2 className="text-3xl font-bold mb-3">Funding & Financing Built In</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">Every business needs capital. Whether you're raising a seed round, securing a construction loan, or financing a rental property, Horizon tracks it all and integrates it into your financial statements.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {[
                { Icon: Wallet, title: "Grants & Investments", desc: "Track grants, angel investments, and venture capital. Capital inflows appear on your Cash Flow Statement and boost your cash position on the Balance Sheet." },
                { Icon: FileText, title: "Loan Repayment Schedules", desc: "Add SBA loans, construction financing, or mortgages. Monthly payments are auto-calculated with interest and principal splits flowing into the correct financial statements." },
                { Icon: TrendingUp, title: "Cash Flow Integration", desc: "See how funding and debt service affect your runway. Negative cash flow triggers smart nudges suggesting when to explore additional capital sources." },
              ].map(({ Icon, title, desc }) => (
                <Card key={title} className="p-6 space-y-3 bg-card border-border/60 shadow-sm">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${BRAND.gold}12` }}>
                    <Icon className="h-5 w-5" style={{ color: BRAND.gold }} />
                  </div>
                  <h3 className="text-base font-semibold">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                </Card>
              ))}
            </div>
            <p className="text-sm text-muted-foreground text-center mt-8">Available for all business types: SaaS, E-Commerce, Services, Marketplace, Contractor, Land Development, Real Estate, Homestead Development, Equipment Leasing, Insurance Broker, and Custom.</p>
          </div>
        </section>

        {/* KPIs That Actually Matter */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-12">
              <p className="text-sm font-medium uppercase tracking-wider mb-2" style={{ color: BRAND.gold }}>Metrics</p>
              <h2 className="text-3xl font-bold mb-3">KPIs That Actually Matter</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">We calculate the metrics that investors ask about and that help you run your business better.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {[
                "MRR / ARR", "Burn Rate", "Runway", "Gross Margin",
                "CAC", "LTV", "NOI", "Cap Rate",
                "Occupancy", "Absorption Rate", "Churn Rate", "LTV:CAC Ratio",
              ].map((kpi) => (
                <div key={kpi} className="flex items-center gap-3 p-4 rounded-lg border border-border/60 bg-card">
                  <BarChart3 className="h-4 w-4 shrink-0" style={{ color: BRAND.gold }} />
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
              <p className="text-sm font-medium uppercase tracking-wider mb-2" style={{ color: BRAND.gold }}>Scenarios</p>
              <h2 className="text-3xl font-bold mb-3">Plan for Every Possibility</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">Life rarely goes exactly as planned. That's why we help you model multiple scenarios.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {[
                { title: "Optimistic", desc: "What happens when things go better than expected? Model your upside to plan for rapid growth." },
                { title: "Base Case", desc: "Your most likely outcome. The foundation for budgets, hiring plans, and investor conversations." },
                { title: "Pessimistic", desc: "What if growth stalls or costs spike? Know your floor so you can prepare, not panic." },
              ].map((s) => (
                <Card key={s.title} className="p-6 space-y-3 bg-card border-border/60 shadow-sm">
                  <h3 className="text-base font-semibold">{s.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>



        {/* AI-Powered */}
        <section className="py-20 bg-secondary/30">
          <div className="max-w-6xl mx-auto px-4">
            <div className="mb-12">
              <p className="text-sm font-medium uppercase tracking-wider mb-2" style={{ color: BRAND.gold }}>AI-Powered Assistance</p>
              <h2 className="text-3xl font-bold mb-3">Ask questions. Get answers. Skip the finance degree.</h2>
              <p className="text-muted-foreground max-w-xl">From explaining KPIs to building entire models through conversation, the AI tools in Horizon meet you where you are.</p>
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
                      { Icon: Sparkles, title: "Conversational Model Building", desc: "Describe your business, and Forecaster Pro creates a complete financial model." },
                      { Icon: Brain, title: "AI-Powered Modifications", desc: "Ask for changes in plain language. \"Increase growth by 20%\" just works." },
                      { Icon: Target, title: "Full Context Awareness", desc: "Forecaster Pro understands your entire model and suggests improvements." },
                      { Icon: Sparkles, title: "Credit-Based System", desc: "Use credits for AI interactions. Included credits refresh monthly." },
                    ].map(({ Icon, title, desc }) => (
                      <div key={title} className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${BRAND.gold}20` }}>
                          <Icon className="h-5 w-5" style={{ color: BRAND.gold }} />
                        </div>
                        <div>
                          <h4 className="font-semibold mb-1">{title}</h4>
                          <p className="text-sm text-muted-foreground">{desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="order-1 lg:order-2">
                <p className="text-sm font-medium uppercase tracking-wider mb-2" style={{ color: BRAND.gold }}>Featured Add-On</p>
                <h2 className="text-3xl font-bold mb-4">Meet Forecaster Pro</h2>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  Your personal AI financial modeling agent. Forecaster Pro doesn't just answer questions — it builds and modifies your forecast models through natural conversation.
                </p>
                <p className="text-muted-foreground mb-8 leading-relaxed">
                  Tell it about your business in plain English. It creates the model. You review the numbers and run your business.
                </p>
                <Link href="/pricing">
                  <Button className="text-white" style={{ backgroundColor: BRAND.gold }}>
                    Learn More About Forecaster Pro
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
              <p className="text-sm font-medium uppercase tracking-wider mb-2" style={{ color: BRAND.gold }}>Workflow & Tools</p>
              <h2 className="text-3xl font-bold mb-3">Everything else you need.</h2>
              <p className="text-muted-foreground max-w-xl">Funding integration, version history, exports, and support tools that round out the platform.</p>
            </div>
            <FeatureGrid features={WORKFLOW_FEATURES} />
          </div>
        </section>

        {/* Beta Access Program */}
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <p className="text-sm font-medium uppercase tracking-wider mb-2" style={{ color: BRAND.gold }}>Limited Availability</p>
            <h2 className="text-3xl font-bold mb-4">Beta Access Program</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-10">Horizon is currently in beta with limited slots available across each tier.</p>
            <div className="grid gap-6 md:grid-cols-3">
              {[
                { count: "10", label: "Pro Tier Slots" },
                { count: "10", label: "Premium Tier Slots" },
                { count: "80", label: "Full Access Slots" },
              ].map((slot) => (
                <div key={slot.label} className="p-6 rounded-xl border border-border/60 bg-card">
                  <p className="text-3xl font-bold mb-1" style={{ color: BRAND.gold }}>{slot.count}</p>
                  <p className="text-sm text-muted-foreground">{slot.label}</p>
                </div>
              ))}
            </div>
            <p className="text-sm text-muted-foreground mt-6">100 total beta slots. Sign up free to reserve your spot.</p>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20" style={{ backgroundColor: `${BRAND.gold}08` }}>
          <div className="max-w-3xl mx-auto px-4 text-center">
            <div className="flex justify-center mb-8">
              <img
                src={BRAND.logoSquare}
                alt="Startup Anthology Logo"
                className="h-20 w-auto object-contain opacity-90"
              />
            </div>
            <h2 className="text-3xl font-bold mb-4">Ready to See Your Future More Clearly?</h2>
            <p className="text-lg text-muted-foreground mb-8">
              Join the business owners, operators, and finance teams who trust Horizon to model their growth and plan their next moves.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href={SIGNUP_URL("beta")}>
                <Button size="lg" className="text-white" style={{ backgroundColor: BRAND.gold }}>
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
              <Link href="/methodology" className="underline" style={{ color: BRAND.gold }}>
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
