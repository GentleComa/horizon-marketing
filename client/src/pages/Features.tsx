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
import { IMAGES, BRAND, LOGIN_URL, DEMO_URL } from "@/lib/constants";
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
  { Icon: Layers, title: "9 Business Types, Built In", description: "SaaS, E-Commerce, Professional Services, Marketplace, Contractor/Construction, Land Development, Real Estate, Homestead Development, and Custom. Each comes with tailored revenue drivers and smart defaults." },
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
              Everything you need to model your finances — without building a spreadsheet.
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Horizon is a purpose-built financial modeling platform. Pick your business type, configure your inputs, and get a complete forecast — income statement, cash flow, balance sheet, and KPIs — in minutes. No formulas. No version control. No spreadsheet skills required.
            </p>
          </div>
        </section>

        {/* Core Modeling */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4">
            <div className="mb-12">
              <p className="text-sm font-medium uppercase tracking-wider mb-2" style={{ color: BRAND.gold }}>Core Modeling</p>
              <h2 className="text-3xl font-bold mb-3">Your financial model, built for you.</h2>
              <p className="text-muted-foreground max-w-xl">Revenue models, financial statements, and operational planning — all connected, all automatic.</p>
            </div>
            <FeatureGrid features={MODELING_FEATURES} />
          </div>
        </section>

        {/* Analytics & Insights */}
        <section className="py-20 bg-secondary/30">
          <div className="max-w-6xl mx-auto px-4">
            <div className="mb-12">
              <p className="text-sm font-medium uppercase tracking-wider mb-2" style={{ color: BRAND.gold }}>Analytics & Insights</p>
              <h2 className="text-3xl font-bold mb-3">Know your numbers without digging for them.</h2>
              <p className="text-muted-foreground max-w-xl">Dashboards, scenarios, and market data that turn raw numbers into decisions you can act on.</p>
            </div>
            <FeatureGrid features={ANALYTICS_FEATURES} />
          </div>
        </section>

        {/* Scenario Planning Deep Dive */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4">
            <div className="grid gap-12 lg:grid-cols-2 items-center">
              <div>
                <p className="text-sm font-medium uppercase tracking-wider mb-2" style={{ color: BRAND.gold }}>Featured</p>
                <h2 className="text-3xl font-bold mb-4">Scenario Planning: Know what happens before it happens.</h2>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  Don't just forecast one future — plan for three. See instantly how changes in your assumptions affect runway, cash flow, and profitability. Use simple multipliers to adjust growth rates, churn, revenue, and expenses.
                </p>
                <p className="text-muted-foreground mb-8 leading-relaxed">
                  Know your financial guardrails. Identify key risks. Answer tough questions from investors or partners with actual numbers behind you.
                </p>
                <a href={DEMO_URL}>
                  <Button className="text-white" style={{ backgroundColor: BRAND.gold }}>
                    Try It in the Demo
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </a>
              </div>
              <div className="rounded-2xl overflow-hidden shadow-xl ring-1 ring-border/50">
                <img
                  src={IMAGES.scenarioPlanning}
                  alt="Three diverging financial scenario paths — optimistic, base, and pessimistic"
                  className="w-full h-auto"
                />
              </div>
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

        {/* CTA */}
        <section className="py-20" style={{ backgroundColor: `${BRAND.gold}08` }}>
          <div className="max-w-3xl mx-auto px-4 text-center">
            <div className="flex justify-center mb-8">
              <img
                src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/xMAcqDsYLelxJDsQ.png"
                alt="Startup Anthology Logo"
                className="h-20 w-auto object-contain opacity-90"
              />
            </div>
            <h2 className="text-3xl font-bold mb-4">Stop building spreadsheets. Start modeling.</h2>
            <p className="text-lg text-muted-foreground mb-8">
              Every feature above is available now. Pick your business type and get a complete financial forecast in minutes.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href={LOGIN_URL}>
                <Button size="lg" className="text-white" style={{ backgroundColor: BRAND.gold }}>
                  Start Free Today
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
