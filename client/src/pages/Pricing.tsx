/*
 * Design: "Warm Precision" — Pricing Page
 * This IS StartupAnthology.com. Horizon is the flagship product.
 * All pricing verified from codebase: seed-stripe-products.ts
 */
import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND, SIGNUP_URL } from "@/lib/constants";
import {
  CheckCircle2, ArrowRight, Sparkles, HelpCircle, X as XIcon,
} from "lucide-react";

type Billing = "monthly" | "annual";

const PLANS = [
  {
    name: "Free",
    monthly: 0,
    annual: 0,
    tagline: "Try it with one model. No card required.",
    features: [
      "1 financial model",
      "Income Statement & Cash Flow",
      "Balance Sheet projections",
      "Core KPIs (MRR, ARR, Burn Rate)",
      "3 scenario comparisons",
      "Basic AI assistance",
      "Financial news feed",
      "Help center",
      "PDF export",
    ],
    cta: "Join Beta — Free",
    highlight: false,
  },
  {
    name: "Pro",
    monthly: 25,
    annual: 22.50,
    tagline: "Unlimited models. All 11 business types.",
    features: [
      "Unlimited financial models",
      "All 11 business types",
      "Complete financial statements",
      "Full KPIs (CAC, LTV, Runway, and more)",
      "Market insights",
      "Custom expenses",
      "Staff & team planning",
      "Custom branding on exports",
      "Excel & CSV export",
      "Model changelog & versioning",
      "In-app support chat",
    ],
    cta: "Join Beta — Pro",
    highlight: true,
  },
  {
    name: "Premium",
    monthly: 50,
    annual: 45,
    tagline: "Enhanced AI for deeper analysis.",
    features: [
      "Everything in Pro",
      "Enhanced AI financial insights",
      "Deep financial analysis",
      "Strategic recommendations",
      "Industry benchmarking",
      "Risk assessment guidance",
      "Market insights & economic data",
      "Complete methodology report (PDF)",
      "Priority support",
    ],
    cta: "Join Beta — Premium",
    highlight: false,
  },
];

const ADDON = {
  name: "Hire Forecaster Pro",
  badge: "AI Agent",
  price: "+$50/month",
  description: "Add an AI financial modeling agent to your plan. Describe your business in plain language and Forecaster Pro builds the model for you. Modify it through conversation. No spreadsheet skills required — it handles the complexity so you don't have to.",
  features: [
    "Conversational model building",
    "AI-powered modifications",
    "Credit-based usage",
    "Full model context awareness",
  ],
};

const COMPARISON_ROWS = [
  { feature: "Financial Models", free: "1", pro: "Unlimited", premium: "Unlimited" },
  { feature: "Business Types", free: "All 11", pro: "All 11", premium: "All 11" },
  { feature: "Income Statement", free: true, pro: true, premium: true },
  { feature: "Cash Flow Statement", free: true, pro: true, premium: true },
  { feature: "Balance Sheet", free: true, pro: true, premium: true },
  { feature: "Core KPIs", free: true, pro: true, premium: true },
  { feature: "Advanced KPIs (CAC, LTV)", free: false, pro: true, premium: true },
  { feature: "Scenario Comparisons", free: "3", pro: "Unlimited", premium: "Unlimited" },
  { feature: "Market Insights", free: false, pro: true, premium: true },
  { feature: "Custom Expenses", free: false, pro: true, premium: true },
  { feature: "Staff & Team Planning", free: false, pro: true, premium: true },
  { feature: "Custom Branding", free: false, pro: true, premium: true },
  { feature: "Excel & CSV Export", free: false, pro: true, premium: true },
  { feature: "Model Changelog", free: false, pro: true, premium: true },
  { feature: "Basic AI Assistance", free: true, pro: true, premium: true },
  { feature: "Enhanced AI Insights", free: false, pro: false, premium: true },
  { feature: "Strategic Recommendations", free: false, pro: false, premium: true },
  { feature: "Market Insights & Benchmarks", free: false, pro: false, premium: true },
  { feature: "In-App Support Chat", free: false, pro: true, premium: true },
  { feature: "Priority Support", free: false, pro: false, premium: true },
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
    a: "Forecaster Pro is an AI agent add-on that you can hire to work alongside you. It lets you create and modify financial models using natural language. Available as a separate subscription with credit-based usage on top of any plan—think of it as hiring a financial modeling specialist for your team.",
  },
  {
    q: "Do you offer annual billing?",
    a: "Yes. Annual billing saves you 10% compared to monthly pricing on Pro and Premium plans.",
  },
  {
    q: "What business types are supported?",
    a: "Horizon supports SaaS, E-Commerce, Professional Services, Marketplace, Contractor, Land Development, Real Estate, Homestead Development, Equipment Leasing, Insurance Broker, and Custom/Hybrid models.",
  },
  {
    q: "What's included in the methodology report?",
    a: <>Premium members get a comprehensive PDF documenting Horizon's Health Score methodology, including exact benchmark ranges for all 11 business types, detailed KPI lists, fallback scoring rules, data audit thresholds, and AI prompt templates. Visit our{" "}<Link href="/methodology" className="underline" style={{ color: BRAND.gold }}>Methodology page</Link>{" "}to learn more and download the report.</>,
  },
] satisfies { q: string; a: React.ReactNode }[];

function CellValue({ val }: { val: boolean | string }) {
  if (typeof val === "string") return <span className="text-sm text-foreground">{val}</span>;
  return val ? (
    <CheckCircle2 className="h-4 w-4 text-green-600 mx-auto" />
  ) : (
    <XIcon className="h-4 w-4 text-muted-foreground/40 mx-auto" />
  );
}

export default function Pricing() {
  const [billing, setBilling] = useState<Billing>("monthly");

  useEffect(() => {
    document.title = "Horizon Pricing — Financial Modeling Without the Spreadsheet | Startup Anthology";
  }, []);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="pt-16">

        {/* Hero */}
        <section className="py-24 lg:py-32">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              Simple, Transparent Pricing
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-6">
              Start free. Upgrade when you need more. No surprises, no hidden fees, no credit card required to begin.
            </p>
            <p className="text-sm font-medium px-4 py-2 rounded-full inline-block mb-10" style={{ backgroundColor: `${BRAND.gold}15`, color: BRAND.gold }}>
              Horizon is currently in beta. All plans are live — start building today.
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
                Annual <span className="text-xs ml-1" style={{ color: BRAND.gold }}>Save 10%</span>
              </button>
            </div>
          </div>
        </section>

        {/* Plan Cards */}
        <section className="pb-20">
          <div className="max-w-5xl mx-auto px-4">
            <div className="grid gap-6 md:grid-cols-3">
              {PLANS.map((plan) => {
                const price = billing === "monthly" ? plan.monthly : plan.annual;
                return (
                  <Card
                    key={plan.name}
                    className={`p-6 bg-card shadow-sm relative ${
                      plan.highlight
                        ? "border-2 shadow-lg"
                        : "border-border/60"
                    }`}
                    style={plan.highlight ? { borderColor: BRAND.gold } : undefined}
                  >
                    {plan.highlight && (
                      <div
                        className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 text-white text-xs font-medium rounded-full"
                        style={{ backgroundColor: BRAND.gold }}
                      >
                        Most Popular
                      </div>
                    )}
                    <h3 className="text-xl font-semibold font-sans mb-1">{plan.name}</h3>
                    <div className="flex items-baseline gap-1 mb-4">
                      <span className="text-3xl font-bold font-sans">${price}</span>
                      <span className="text-sm text-muted-foreground">
                        {price === 0 ? "/month" : billing === "monthly" ? "/month" : "/mo, billed annually"}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-6">{plan.tagline}</p>
                    <ul className="space-y-2.5 text-sm mb-6">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <a href={SIGNUP_URL(plan.name.toLowerCase() as "free" | "pro" | "premium")}>
                      <Button
                        className={`w-full ${
                          plan.highlight ? "text-white" : ""
                        }`}
                        variant={plan.highlight ? "default" : "outline"}
                        style={plan.highlight ? { backgroundColor: BRAND.gold } : undefined}
                      >
                        {plan.cta}
                      </Button>
                    </a>
                  </Card>
                );
              })}
            </div>

            {/* Add-on */}
            <p className="text-xs text-muted-foreground/60 text-center mt-6 mb-3">Forecaster Pro is part of the upcoming Startup Anthology Suite.</p>
            <div className="mt-0 p-6 rounded-xl border-2 shadow-lg" style={{ borderColor: BRAND.gold, backgroundColor: `${BRAND.gold}15` }}>
              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex items-start gap-4 md:w-1/2">
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${BRAND.gold}20` }}>
                    <Sparkles className="h-6 w-6" style={{ color: BRAND.gold }} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold font-sans text-lg">{ADDON.name}</h4>
                      <span className="px-2 py-0.5 text-xs font-medium rounded-full text-white" style={{ backgroundColor: BRAND.gold }}>{ADDON.badge}</span>
                    </div>
                    <p className="text-sm font-semibold mb-2" style={{ color: BRAND.gold }}>{ADDON.price}</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">{ADDON.description}</p>
                  </div>
                </div>
                <div className="md:w-1/2">
                  <ul className="space-y-2 text-sm">
                    {ADDON.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" style={{ color: BRAND.gold }} />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Comparison Table */}
        <section className="py-20 bg-secondary/30">
          <div className="max-w-5xl mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">Compare Plans</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border">
                    <th className="py-3 pr-4 text-sm font-semibold text-foreground w-1/3">Feature</th>
                    <th className="py-3 px-4 text-sm font-semibold text-foreground text-center">Free</th>
                    <th className="py-3 px-4 text-sm font-semibold text-center" style={{ color: BRAND.gold }}>Pro</th>
                    <th className="py-3 pl-4 text-sm font-semibold text-foreground text-center">Premium</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature} className="border-b border-border/50">
                      <td className="py-3 pr-4 text-sm text-foreground">{row.feature}</td>
                      <td className="py-3 px-4 text-center"><CellValue val={row.free} /></td>
                      <td className="py-3 px-4 text-center"><CellValue val={row.pro} /></td>
                      <td className="py-3 pl-4 text-center"><CellValue val={row.premium} /></td>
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
            <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
            <div className="space-y-3">
              {FAQ.map((item, i) => (
                <div key={i} className="border border-border/60 rounded-xl overflow-hidden bg-card">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between p-5 text-left"
                  >
                    <span className="text-sm font-medium text-foreground pr-4">{item.q}</span>
                    <HelpCircle className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${openFaq === i ? "rotate-45" : ""}`} />
                  </button>
                  {openFaq === i && (
                    <div className="px-5 pb-5">
                      <p className="text-sm text-muted-foreground leading-relaxed">{item.a}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20" style={{ backgroundColor: `${BRAND.gold}08` }}>
          <div className="max-w-3xl mx-auto px-4 text-center">
            {/* SA Logo */}
            <div className="flex justify-center mb-8">
              <img
                src={BRAND.logoSquare}
                alt="Startup Anthology Logo"
                className="h-20 w-auto object-contain opacity-90"
              />
            </div>
            <h2 className="text-3xl font-bold mb-4">Stop building spreadsheets. Start modeling.</h2>
            <p className="text-lg text-muted-foreground mb-8">
              Get a complete financial forecast in minutes. Free to start, no credit card required.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href={SIGNUP_URL("beta")}>
                <Button size="lg" className="text-white shadow-lg" style={{ backgroundColor: BRAND.gold }}>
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
