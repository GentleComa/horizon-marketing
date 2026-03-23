/*
 * Design: "Warm Precision" — Pricing Page
 * This IS StartupAnthology.com. Horizon is the flagship product.
 * All pricing verified from codebase: seed-stripe-products.ts
 */
import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND, IMAGES, SIGNUP_URL } from "@/lib/constants";
import { SITE_URL, SITE_NAME } from "@shared/const";
import { CheckCircle2, ArrowRight, HelpCircle, X as XIcon } from "lucide-react";

type Billing = "monthly" | "annual";

const PLANS = [
  {
    name: "Free",
    monthly: 0,
    annual: 0,
    tagline: "Try it with one model. No card required.",
    features: [
      "1 financial model",
      "All 11 business types",
      "Full financial statements (P&L, Cash Flow, Balance Sheet)",
      "All KPIs and metrics",
      "Scenario planning (Base, Optimistic, Pessimistic)",
      "Charts and visualizations",
      "Shared dashboards (read-only links)",
      "PDF, Excel, and CSV export",
      "Basic AI assistant",
    ],
    cta: "Get Started — Free",
    highlight: false,
  },
  {
    name: "Pro",
    monthly: 25,
    annual: 22.5,
    tagline: "Unlimited models. Enhanced scenario planning.",
    features: [
      "Everything in Free",
      "Unlimited financial models",
      "Enhanced scenario planning & What-If simulations",
      "Scenario snapshots & side-by-side comparisons",
      "Priority support",
      "Ad-free experience",
    ],
    cta: "Get Started — Pro",
    highlight: true,
  },
  {
    name: "Premium",
    monthly: 50,
    annual: 45,
    tagline: "Forecaster Pro AI agent included.",
    features: [
      "Everything in Pro",
      "Forecaster Pro — 23-tool AI agent",
      "Deep financial analysis",
      "P&L import analysis",
      "AI health scores, benchmarks, and risk flags",
      "AI-generated action items",
      "Extended AI context for detailed walkthroughs",
    ],
    cta: "Get Started — Premium",
    highlight: false,
  },
];

const COMPARISON_ROWS = [
  {
    feature: "Financial Models",
    free: "1",
    pro: "Unlimited",
    premium: "Unlimited",
  },
  {
    feature: "Business Types",
    free: "All 11",
    pro: "All 11",
    premium: "All 11",
  },
  {
    feature: "Financial Statements (P&L, Cash Flow, Balance Sheet)",
    free: true,
    pro: true,
    premium: true,
  },
  { feature: "All KPIs and Metrics", free: true, pro: true, premium: true },
  { feature: "Scenario Planning", free: true, pro: true, premium: true },
  { feature: "What-If Simulations", free: false, pro: true, premium: true },
  { feature: "Scenario Snapshots", free: false, pro: true, premium: true },
  {
    feature: "Charts and Visualizations",
    free: true,
    pro: true,
    premium: true,
  },
  { feature: "Shared Dashboards", free: true, pro: true, premium: true },
  {
    feature: "PDF, Excel, and CSV Export",
    free: true,
    pro: true,
    premium: true,
  },
  { feature: "Basic AI Assistant", free: true, pro: true, premium: true },
  {
    feature: "Forecaster Pro (AI Agent)",
    free: false,
    pro: false,
    premium: true,
  },
  {
    feature: "Deep Financial Analysis",
    free: false,
    pro: false,
    premium: true,
  },
  { feature: "P&L Import Analysis", free: false, pro: false, premium: true },
  {
    feature: "AI Health Scores & Benchmarks",
    free: false,
    pro: false,
    premium: true,
  },
  { feature: "Priority Support", free: false, pro: true, premium: true },
  { feature: "Ad-Free Experience", free: false, pro: true, premium: true },
];

const FAQ = [
  {
    q: "Can I try Horizon before committing?",
    a: "Yes. The Free plan gives you full access to one financial model with core features. No credit card required.",
  },
  {
    q: "What happens when I upgrade or downgrade?",
    a: "Plan changes take effect immediately. If you downgrade, you'll retain access to your current plan's features until the end of your billing period.",
  },
  {
    q: "What is Forecaster Pro?",
    a: "Forecaster Pro is a 23-tool AI agent included in the Premium plan ($50/mo) and the Beta program ($25/mo). It builds and modifies financial models through natural conversation, runs deep analysis, imports P&L data, and generates health scores with benchmarks and risk flags.",
  },
  {
    q: "Do you offer annual billing?",
    a: "Yes. Annual billing saves you 10% compared to monthly pricing on Pro and Premium plans.",
  },
  {
    q: "What business types are supported?",
    a: "Horizon supports SaaS, E-Commerce, Professional Services, Marketplace, Contractor, Land Development, Real Estate, Homestead Development, Equipment Leasing, Insurance Broker, and Custom/Hybrid models.",
  },
] satisfies { q: string; a: React.ReactNode }[];

function CellValue({ val }: { val: boolean | string }) {
  if (typeof val === "string")
    return <span className="text-sm text-foreground">{val}</span>;
  return val ? (
    <CheckCircle2 className="h-4 w-4 text-green-600 mx-auto" />
  ) : (
    <XIcon className="h-4 w-4 text-muted-foreground/40 mx-auto" />
  );
}

export default function Pricing() {
  const [billing, setBilling] = useState<Billing>("monthly");

  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>
          Horizon Pricing — Financial Modeling Without the Spreadsheet | Startup
          Anthology
        </title>
        <meta
          name="description"
          content="Horizon offers a free plan and paid tiers — Pro ($25/mo) and Premium ($50/mo) with Forecaster Pro AI. Beta: $25/mo for Premium + Forecaster Pro (full value: $100/mo). No credit card required to start."
        />
        <meta
          property="og:title"
          content="Horizon Pricing — Simple, Transparent Plans for Every Stage"
        />
        <meta
          property="og:description"
          content="Horizon offers a free plan and paid tiers — Pro ($25/mo) and Premium ($50/mo) with Forecaster Pro AI. Beta: $25/mo for Premium + Forecaster Pro (full value: $100/mo). No credit card required to start."
        />
        <meta property="og:image" content={IMAGES.dashboardShowcase} />
        <meta
          property="og:url"
          content={`${SITE_URL}/pricing`}
        />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={SITE_NAME} />
        <link rel="canonical" href={`${SITE_URL}/pricing`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={IMAGES.dashboardShowcase} />
        <meta
          name="twitter:title"
          content="Horizon Pricing — Simple, Transparent Plans for Every Stage"
        />
        <meta
          name="twitter:description"
          content="Horizon offers a free plan and paid tiers — Pro ($25/mo) and Premium ($50/mo) with Forecaster Pro AI. Beta: $25/mo for Premium + Forecaster Pro (full value: $100/mo). No credit card required to start."
        />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: [
              {
                "@type": "Question",
                name: "Can I try Horizon before committing?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Yes. The Free plan gives you full access to one financial model with core features. No credit card required.",
                },
              },
              {
                "@type": "Question",
                name: "What happens when I upgrade or downgrade?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Plan changes take effect immediately. If you downgrade, you'll retain access to your current plan's features until the end of your billing period.",
                },
              },
              {
                "@type": "Question",
                name: "What is Forecaster Pro?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Forecaster Pro is a 23-tool AI agent included in the Premium plan ($50/mo) and the Beta program ($25/mo). It builds and modifies financial models through natural conversation, runs deep analysis, imports P&L data, and generates health scores with benchmarks and risk flags.",
                },
              },
              {
                "@type": "Question",
                name: "Do you offer annual billing?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Yes. Annual billing saves you 10% compared to monthly pricing on Pro and Premium plans.",
                },
              },
              {
                "@type": "Question",
                name: "What business types are supported?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Horizon supports SaaS, E-Commerce, Professional Services, Marketplace, Contractor, Land Development, Real Estate, Homestead Development, Equipment Leasing, Insurance Broker, and Custom/Hybrid models.",
                },
              },
            ],
          })}
        </script>
      </Helmet>
      <Nav />
      <main className="pt-16">
        {/* Hero */}
        <section className="py-24 lg:py-32">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              Simple, Transparent Pricing
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-6">
              Start free. Upgrade when you need more. No surprises, no hidden
              fees, no credit card required to begin.
            </p>
            <p
              className="text-sm font-medium px-4 py-2 rounded-full inline-block mb-10"
              style={{ backgroundColor: `${BRAND.gold}15`, color: BRAND.gold }}
            >
              Horizon is currently in beta. All plans are live — start building
              today.
            </p>

            {/* Billing toggle */}
            <div className="inline-flex items-center gap-3 bg-secondary/60 rounded-full p-1">
              <button
                onClick={() => setBilling("monthly")}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                  billing === "monthly"
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBilling("annual")}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                  billing === "annual"
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Annual{" "}
                <span className="text-xs ml-1" style={{ color: BRAND.gold }}>
                  Save 10%
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Plan Cards */}
        <section className="pb-20">
          <div className="max-w-5xl mx-auto px-4">
            <div className="grid gap-6 md:grid-cols-3">
              {PLANS.map(plan => {
                const price =
                  billing === "monthly" ? plan.monthly : plan.annual;
                return (
                  <Card
                    key={plan.name}
                    className={`p-6 bg-card shadow-sm relative ${
                      plan.highlight ? "border-2 shadow-lg" : "border-border/60"
                    }`}
                    style={
                      plan.highlight ? { borderColor: BRAND.gold } : undefined
                    }
                  >
                    {plan.highlight && (
                      <div
                        className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 text-white text-xs font-medium rounded-full"
                        style={{ backgroundColor: BRAND.gold }}
                      >
                        Most Popular
                      </div>
                    )}
                    <h3 className="text-xl font-semibold font-sans mb-1">
                      {plan.name}
                    </h3>
                    <div className="flex items-baseline gap-1 mb-4">
                      <span className="text-3xl font-bold font-sans">
                        ${price}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {price === 0
                          ? "/month"
                          : billing === "monthly"
                            ? "/month"
                            : "/mo, billed annually"}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-6">
                      {plan.tagline}
                    </p>
                    <ul className="space-y-2.5 text-sm mb-6">
                      {plan.features.map(f => (
                        <li key={f} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <a
                      href={SIGNUP_URL(
                        plan.name.toLowerCase() as "free" | "pro" | "premium"
                      )}
                    >
                      <Button
                        className={`w-full ${
                          plan.highlight ? "text-white" : ""
                        }`}
                        variant={plan.highlight ? "default" : "outline"}
                        style={
                          plan.highlight
                            ? { backgroundColor: BRAND.gold }
                            : undefined
                        }
                      >
                        {plan.cta}
                      </Button>
                    </a>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Comparison Table */}
        <section className="py-20 bg-secondary/30">
          <div className="max-w-5xl mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">
              Compare Plans
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border">
                    <th className="py-3 pr-4 text-sm font-semibold text-foreground w-1/3">
                      Feature
                    </th>
                    <th className="py-3 px-4 text-sm font-semibold text-foreground text-center">
                      Free
                    </th>
                    <th
                      className="py-3 px-4 text-sm font-semibold text-center"
                      style={{ color: BRAND.gold }}
                    >
                      Pro
                    </th>
                    <th className="py-3 pl-4 text-sm font-semibold text-foreground text-center">
                      Premium
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map(row => (
                    <tr key={row.feature} className="border-b border-border/50">
                      <td className="py-3 pr-4 text-sm text-foreground">
                        {row.feature}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <CellValue val={row.free} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <CellValue val={row.pro} />
                      </td>
                      <td className="py-3 pl-4 text-center">
                        <CellValue val={row.premium} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-20">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {FAQ.map((item, i) => (
                <div
                  key={i}
                  className="border border-border/60 rounded-xl overflow-hidden bg-card"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between p-5 text-left"
                  >
                    <span className="text-sm font-medium text-foreground pr-4">
                      {item.q}
                    </span>
                    <HelpCircle
                      className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${openFaq === i ? "rotate-45" : ""}`}
                    />
                  </button>
                  {openFaq === i && (
                    <div className="px-5 pb-5">
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {item.a}
                      </p>
                    </div>
                  )}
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
            {/* SA Logo */}
            <div className="flex justify-center mb-8">
              <img
                src={BRAND.logoSquare}
                alt="Startup Anthology Logo"
                className="h-20 w-auto object-contain opacity-90"
              />
            </div>
            <h2 className="text-3xl font-bold mb-4">
              Describe your business. Start modeling.
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Get a complete financial forecast in minutes. Free to start, no
              credit card required.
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
                <Button size="lg" variant="outline" className="border-border">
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
