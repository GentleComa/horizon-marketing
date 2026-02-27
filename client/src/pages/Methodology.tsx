/**
 * Design: "Warm Precision" — Methodology Page
 * Transparency report on Horizon's Health Score methodology
 */
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import DownloadForm from "@/components/DownloadForm";
import { BRAND, DEMO_URL, IMAGES } from "@/lib/constants";
import { ArrowRight, CheckCircle2, AlertTriangle, TrendingUp } from "lucide-react";
import { Helmet } from "react-helmet-async";

export default function Methodology() {
  return (
    <div className="min-h-screen flex flex-col">
      <Helmet>
        <title>Methodology - Horizon Financial Health Score | Startup Anthology</title>
        <meta name="description" content="Transparent documentation of Horizon's AI-powered Health Score methodology. Learn how we evaluate startup financial health across 9 business types with industry-specific benchmarks and data-driven scoring." />
        <meta name="keywords" content="financial health score, startup methodology, financial scoring system, AI financial analysis, startup benchmarks, financial transparency, Horizon methodology" />
        <meta property="og:title" content="Methodology - Horizon Financial Health Score" />
        <meta property="og:description" content="Transparent documentation of Horizon's AI-powered Health Score methodology for startups." />
        <meta property="og:type" content="article" />
        <meta property="og:image" content="https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/AYpGtHRonMwcfibX.webp" />
        <meta property="og:url" content="https://startupanthology.com/methodology" />
        <meta property="og:site_name" content="Startup Anthology" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Methodology - Horizon Financial Health Score" />
        <meta name="twitter:description" content="Transparent documentation of Horizon's AI-powered Health Score methodology for startups." />
        <link rel="canonical" href="https://startupanthology.com/methodology" />
      </Helmet>
      <Nav />
      <main className="pt-16 flex-1">

        {/* Hero */}
        <section className="py-24 lg:py-32">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <p className="text-sm font-medium uppercase tracking-wider mb-4" style={{ color: BRAND.gold }}>
              Transparency Report
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              How We Score Your Financial Health
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              The AI-powered methodology behind Horizon's Health Score — documented openly so you know exactly how your financial data gets evaluated.
            </p>
          </div>
        </section>

        {/* Two-Path System */}
        <section className="py-16 bg-secondary/30">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-3xl font-bold mb-4">Two-Path Scoring System</h2>
            <p className="text-lg text-muted-foreground mb-8">
              Reliable analysis with a built-in safety net
            </p>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Every Health Score is generated through a two-path system designed for accuracy and reliability:
            </p>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-6 rounded-lg border border-border bg-background">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${BRAND.gold}20` }}>
                    <TrendingUp className="h-5 w-5" style={{ color: BRAND.gold }} />
                  </div>
                  <h3 className="text-xl font-bold">AI-Driven Analysis</h3>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  Your KPIs are evaluated by an expert AI financial analyst that specializes in your specific business type. It scores your metrics against real industry benchmarks and returns a comprehensive assessment.
                </p>
              </div>

              <div className="p-6 rounded-lg border border-border bg-background">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${BRAND.gold}20` }}>
                    <CheckCircle2 className="h-5 w-5" style={{ color: BRAND.gold }} />
                  </div>
                  <h3 className="text-xl font-bold">Deterministic Fallback</h3>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  If the AI response is unavailable, a rules-based system kicks in. It evaluates your core financial metrics using transparent, fixed rules to produce a consistent score.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Industry-Specific */}
        <section className="py-16">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-3xl font-bold mb-4">Industry-Specific Evaluation</h2>
            <p className="text-lg text-muted-foreground mb-8">
              Tailored analysis for 9 business types
            </p>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Different businesses have different definitions of "healthy." A SaaS company's key metrics look nothing like a real estate project's. That's why the AI analyst is given industry-specific context, benchmarks, and focus areas for each model type:
            </p>

            <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3 mb-8">
              {["SaaS", "E-Commerce", "Professional Services", "Marketplace", "Contractor / Construction", "Land Development", "Homestead Development", "Real Estate", "Custom"].map((type) => (
                <div key={type} className="px-4 py-3 rounded-lg border border-border bg-secondary/50 text-center font-medium">
                  {type}
                </div>
              ))}
            </div>

            <blockquote className="border-l-4 pl-4 py-2 italic text-muted-foreground" style={{ borderColor: BRAND.gold }}>
              The specific KPIs collected, benchmark ranges, and focus areas for each business type are detailed in the full methodology report available to Premium members.
            </blockquote>
          </div>
        </section>

        {/* What AI Evaluates */}
        <section className="py-16 bg-secondary/30">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-3xl font-bold mb-4">What the AI Evaluates</h2>
            <p className="text-lg text-muted-foreground mb-8">
              A comprehensive financial assessment
            </p>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              The AI analyst doesn't just produce a number. It delivers a structured report covering multiple dimensions of your financial health:
            </p>

            <ul className="space-y-3">
              {[
                { label: "Health Score", desc: "A number from 1 to 100" },
                { label: "Health Label", desc: "Plain-language rating of your financial position" },
                { label: "Key Strengths", desc: "Where your model is performing well" },
                { label: "Areas of Concern", desc: "Metrics that need attention, with severity levels" },
                { label: "Action Items", desc: "Prioritized recommendations with timeframes" },
                { label: "Benchmark Comparisons", desc: "Your values vs. industry standards" },
                { label: "Forecast Outlook", desc: "Forward-looking assessment with risks and opportunities" },
                { label: "Data Audit Warnings", desc: "Flags for inputs that look unusual" },
              ].map((item) => (
                <li key={item.label} className="flex items-start gap-3 p-4 rounded-lg border border-border bg-background">
                  <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" style={{ color: BRAND.gold }} />
                  <div>
                    <span className="font-bold">{item.label}</span>
                    <span className="text-muted-foreground"> — {item.desc}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Score Scale */}
        <section className="py-16">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-3xl font-bold mb-4">Score Scale</h2>
            <p className="text-lg text-muted-foreground mb-8">
              How the 1–100 score maps to health labels
            </p>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b-2" style={{ borderColor: BRAND.gold }}>
                    <th className="text-left py-3 px-4 font-bold">Score Range</th>
                    <th className="text-left py-3 px-4 font-bold">Label</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { range: "80–100", label: "Excellent", color: "#22c55e" },
                    { range: "60–79", label: "Good", color: "#84cc16" },
                    { range: "40–59", label: "Fair", color: "#eab308" },
                    { range: "20–39", label: "Needs Attention", color: "#f97316" },
                    { range: "1–19", label: "Critical", color: "#ef4444" },
                  ].map((row) => (
                    <tr key={row.range} className="border-b border-border">
                      <td className="py-3 px-4 font-medium">{row.range}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: row.color }} />
                          {row.label}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Data Auditing */}
        <section className="py-16 bg-secondary/30">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-3xl font-bold mb-4">Automatic Data Auditing</h2>
            <p className="text-lg text-muted-foreground mb-8">
              Built-in sanity checks on your inputs
            </p>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              After the AI generates its analysis, the system runs an independent data audit. It compares your key metrics against typical industry ranges for your business type. If any value looks unusual, a warning is added to your report with a suggestion to review the relevant inputs.
            </p>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              This helps catch data entry errors and ensures your score reflects your actual business, not a typo.
            </p>

            <blockquote className="border-l-4 pl-4 py-2 italic text-muted-foreground" style={{ borderColor: BRAND.gold }}>
              The exact benchmark ranges, tolerance thresholds, and specific metrics audited are documented in the full methodology report for Premium members.
            </blockquote>
          </div>
        </section>

        {/* Benchmarks */}
        <section className="py-16">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-3xl font-bold mb-4">Industry Benchmarks</h2>
            <p className="text-lg text-muted-foreground mb-8">
              Calibrated ranges for every business type
            </p>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              The scoring system uses industry-calibrated benchmark ranges across four key financial dimensions for each of the 8 supported business types:
            </p>

            <div className="grid sm:grid-cols-2 gap-4 mb-8">
              {["Gross Margin", "LTV/CAC Ratio", "Cash Runway", "Net Margin"].map((metric) => (
                <div key={metric} className="p-4 rounded-lg border border-border bg-background text-center font-semibold">
                  {metric}
                </div>
              ))}
            </div>

            <blockquote className="border-l-4 pl-4 py-2 italic text-muted-foreground" style={{ borderColor: BRAND.gold }}>
              The specific ranges for each business type (e.g., SaaS gross margin targets vs. e-commerce targets) are available in the full Premium methodology report.
            </blockquote>
          </div>
        </section>

        {/* Fallback */}
        <section className="py-16 bg-secondary/30">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-3xl font-bold mb-4">Fallback Scoring</h2>
            <p className="text-lg text-muted-foreground mb-8">
              A transparent safety net
            </p>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              When the AI analyst is unavailable, the system falls back to a deterministic scoring method. It starts at a neutral baseline and adjusts based on your core financial metrics — runway, revenue, unit economics, and margins.
            </p>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              The result is always a score between 1 and 100, using the same health labels as the AI-driven path.
            </p>

            <blockquote className="border-l-4 pl-4 py-2 italic text-muted-foreground" style={{ borderColor: BRAND.gold }}>
              The exact rules, point values, and conditions used in the fallback system are documented in the full methodology report for Premium members.
            </blockquote>
          </div>
        </section>

        {/* Download Form */}
        <section className="py-20 bg-secondary/30">
          <div className="max-w-2xl mx-auto px-4">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold mb-4">Download the Complete Methodology Report</h2>
              <p className="text-lg text-muted-foreground">
                Get the full PDF with exact benchmark ranges for all 9 business types, detailed KPI lists, fallback scoring rules, data audit thresholds, and AI prompt templates.
              </p>
            </div>
            <DownloadForm />
          </div>
        </section>

        {/* CTA */}
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to Try Horizon?</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              See how Horizon's Health Score works in practice with real financial data.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <a href={DEMO_URL}>
                <Button size="lg" style={{ backgroundColor: BRAND.gold }} className="text-white">
                  Try the Demo
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </a>
              <Link href="/pricing">
                <Button size="lg" variant="outline">
                  See Pricing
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
