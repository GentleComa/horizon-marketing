/*
 * Design: "Warm Precision" — Features Hub
 * This IS StartupAnthology.com. Horizon is the flagship product.
 * Grouped feature grid with categories, linking to verified capabilities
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
  Globe, PieChart, Newspaper, Settings2,
} from "lucide-react";

interface Feature {
  Icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  title: string;
  description: string;
}

const MODELING_FEATURES: Feature[] = [
  { Icon: Layers, title: "Multi-Business Support", description: "From SaaS to Contractor/Construction, the platform adapts to your specific business model with 9 tailored types and smart defaults." },
  { Icon: FileText, title: "Dynamic Financial Statements", description: "Live-updating Income Statements, Balance Sheets, and Cash Flow statements that reflect every change you make instantly." },
  { Icon: BarChart3, title: "Custom Revenue Drivers", description: "Model subscriptions, transactions, retainers, marketplace fees, lot sales, and more with precision and flexibility." },
  { Icon: Users, title: "Staff & Expense Planning", description: "Plan your team with revenue-based scaling triggers and create custom expense categories that grow with your business." },
];

const ANALYTICS_FEATURES: Feature[] = [
  { Icon: LayoutDashboard, title: "Customizable KPI Dashboard", description: "Your command center for tracking MRR, LTV/CAC, Runway, Burn Rate, and other vital metrics. Toggle and reorder widgets to fit your workflow." },
  { Icon: GitCompare, title: "Scenario Planning", description: "Stress-test your model against best-case, worst-case, and base-case scenarios. Use multipliers to adjust key drivers instantly." },
  { Icon: PieChart, title: "Market Sizing (TAM/SAM/SOM)", description: "Define and quantify your total, serviceable, and obtainable addressable markets to inform your growth strategy." },
  { Icon: Globe, title: "Market Insights & Benchmarks", description: "Stay informed with real-time economic indicators, industry performance data, and competitive benchmarks." },
];

const AI_FEATURES: Feature[] = [
  { Icon: Brain, title: "AI Financial Assistant", description: "Get context-aware explanations and guidance on your financial data. The assistant understands your model and provides actionable insights." },
  { Icon: Sparkles, title: "Forecaster Pro AI Agent", description: "Your personal AI financial modeling agent. Build and modify forecast models through natural conversation. No spreadsheet wizardry required. Available as a +$50/mo add-on." },
  { Icon: TrendingUp, title: "Enhanced AI Insights", description: "Unlock deeper analysis, strategic recommendations, investor-ready insights, and risk assessment with the Premium plan." },
];

const WORKFLOW_FEATURES: Feature[] = [
  { Icon: Wallet, title: "Funding & Financing Module", description: "Seamlessly integrate equity, grants, and SBA loans into your financial plan with auto-calculated payment schedules." },
  { Icon: History, title: "Model Changelog", description: "Track every modification to your forecast with user and AI attribution. Revert to previous versions at any time." },
  { Icon: Download, title: "Data Export", description: "Export your reports to PDF, Excel, or CSV for investor updates, board presentations, and internal reviews." },
  { Icon: BookOpen, title: "Financial Glossary", description: "Access a library of financial terms with definitions, examples, healthy ranges, and industry benchmarks." },
  { Icon: Newspaper, title: "Financial News Feed", description: "Stay current with relevant financial news and market updates directly within the application." },
  { Icon: MessageCircle, title: "In-App Support", description: "Get help when you need it with integrated support chat. Attach files and get responses directly in the app." },
  { Icon: Shield, title: "Balance Sheet Audit", description: "Automatic verification that Assets = Liabilities + Equity across all periods, catching errors before they compound. Learn more about our transparent methodology." },
  { Icon: Settings2, title: "Guided Setup & Tutorials", description: "Interactive onboarding tours and module-specific tutorials help you get the most out of every feature." },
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
    document.title = "Horizon Features — Financial Modeling & Forecasting for Startups | Startup Anthology";
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="pt-16">

        {/* Hero */}
        <section className="py-24 lg:py-32">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              Every Tool You Need to Model Your Financial Future
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Horizon is a purpose-built financial modeling platform for startup employees, founders, and operators. Nine business types. Full financial statements. AI-powered insights.
            </p>
          </div>
        </section>

        {/* Core Modeling */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4">
            <div className="mb-12">
              <p className="text-sm font-medium uppercase tracking-wider mb-2" style={{ color: BRAND.gold }}>Core Modeling</p>
              <h2 className="text-3xl font-bold mb-3">Build Your Financial Foundation</h2>
              <p className="text-muted-foreground max-w-xl">The building blocks of every forecast — revenue models, financial statements, and operational planning tools.</p>
            </div>
            <FeatureGrid features={MODELING_FEATURES} />
          </div>
        </section>

        {/* Analytics & Insights */}
        <section className="py-20 bg-secondary/30">
          <div className="max-w-6xl mx-auto px-4">
            <div className="mb-12">
              <p className="text-sm font-medium uppercase tracking-wider mb-2" style={{ color: BRAND.gold }}>Analytics & Insights</p>
              <h2 className="text-3xl font-bold mb-3">Understand Your Numbers</h2>
              <p className="text-muted-foreground max-w-xl">Dashboards, scenarios, and market data that turn raw numbers into strategic decisions.</p>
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
                <h2 className="text-3xl font-bold mb-4">Scenario Planning: Prepare for Any Future</h2>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  Don't just forecast one future — plan for three. Instantly see how changes in your assumptions impact your runway, cash flow, and profitability. Use simple multipliers to adjust growth rates, churn, revenue, and expenses.
                </p>
                <p className="text-muted-foreground mb-8 leading-relaxed">
                  Make smarter strategic decisions. Understand your financial guardrails, identify key risks, and confidently answer the toughest questions from investors.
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
              <h2 className="text-3xl font-bold mb-3">Intelligent Guidance at Every Step</h2>
              <p className="text-muted-foreground max-w-xl">From explaining KPIs to building entire models through conversation, our AI tools meet you where you are.</p>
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
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${BRAND.gold}20` }}>
                        <Sparkles className="h-5 w-5" style={{ color: BRAND.gold }} />
                      </div>
                      <div>
                        <h4 className="font-semibold mb-1">Conversational Model Building</h4>
                        <p className="text-sm text-muted-foreground">Describe your business, and Forecaster Pro creates a complete financial model.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${BRAND.gold}20` }}>
                        <Brain className="h-5 w-5" style={{ color: BRAND.gold }} />
                      </div>
                      <div>
                        <h4 className="font-semibold mb-1">AI-Powered Modifications</h4>
                        <p className="text-sm text-muted-foreground">Ask for changes in natural language. "Increase growth by 20%" just works.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${BRAND.gold}20` }}>
                        <Target className="h-5 w-5" style={{ color: BRAND.gold }} />
                      </div>
                      <div>
                        <h4 className="font-semibold mb-1">Full Context Awareness</h4>
                        <p className="text-sm text-muted-foreground">Forecaster Pro understands your entire model and suggests improvements.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${BRAND.gold}20` }}>
                        <Sparkles className="h-5 w-5" style={{ color: BRAND.gold }} />
                      </div>
                      <div>
                        <h4 className="font-semibold mb-1">Credit-Based System</h4>
                        <p className="text-sm text-muted-foreground">Use credits for AI interactions. Included credits refresh monthly.</p>
                      </div>
                    </div>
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
                  Tell Forecaster Pro about your business in plain English, and it creates professional financial models for you. No spreadsheet wizardry required.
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
              <p className="text-sm font-medium uppercase tracking-wider mb-2" style={{ color: BRAND.gold }}>Workflow & Collaboration</p>
              <h2 className="text-3xl font-bold mb-3">Everything Else You Need</h2>
              <p className="text-muted-foreground max-w-xl">Funding integration, version history, exports, and support tools that round out the platform.</p>
            </div>
            <FeatureGrid features={WORKFLOW_FEATURES} />
          </div>
        </section>

        {/* CTA */}
        <section className="py-20" style={{ backgroundColor: `${BRAND.gold}08` }}>
          <div className="max-w-3xl mx-auto px-4 text-center">
            {/* SA Logo */}
            <div className="flex justify-center mb-8">
              <img
                src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/xMAcqDsYLelxJDsQ.png"
                alt="Startup Anthology Logo"
                className="h-20 w-auto object-contain opacity-90"
              />
            </div>
            <h2 className="text-3xl font-bold mb-4">Start Modeling Your Future Today</h2>
            <p className="text-lg text-muted-foreground mb-8">
              Every feature above is available now. Choose your business type, configure your settings, and get a complete financial forecast in minutes.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href={LOGIN_URL}>
                <Button size="lg" className="text-white" style={{ backgroundColor: BRAND.gold }}>
                  Try Horizon Free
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
            <p className="text-xs text-muted-foreground/60 mt-3">
              Horizon is part of the upcoming Startup Anthology Suite.
            </p>
          </div>
        </section>

      </main>
      <Footer />
    </div>
  );
}
