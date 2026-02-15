/*
 * Design: "Warm Precision" — Resources Hub
 * This IS StartupAnthology.com. Horizon is the flagship product.
 */
import { useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND, LOGIN_URL, HORIZON_URL } from "@/lib/constants";
import {
  BookOpen, FileText, HelpCircle, ArrowRight, Newspaper,
  GraduationCap, Calculator, Lightbulb,
} from "lucide-react";

const RESOURCE_SECTIONS = [
  {
    Icon: BookOpen,
    title: "Financial Glossary",
    description: "A comprehensive library of financial terms with definitions, examples, healthy ranges, and industry benchmarks. Understand the language of startup finance.",
    link: `${HORIZON_URL}/glossary`,
    linkLabel: "Browse Glossary",
    external: true,
  },
  {
    Icon: HelpCircle,
    title: "Help Center",
    description: "Step-by-step guides, tutorials, and answers to common questions about using Horizon. Get the most out of every feature.",
    link: `${HORIZON_URL}/help`,
    linkLabel: "Visit Help Center",
    external: true,
  },
  {
    Icon: Newspaper,
    title: "Blog",
    description: "Insights on financial modeling, startup planning, fundraising strategy, and product updates from the Startup Anthology team.",
    link: "/blog",
    linkLabel: "Read the Blog",
    external: false,
  },
  {
    Icon: Calculator,
    title: "Live Demo",
    description: "Explore a fully functional demo of Horizon with sample data. See how financial modeling works before creating your own account.",
    link: `${HORIZON_URL}/demo`,
    linkLabel: "Try the Demo",
    external: true,
  },
];

const GUIDES = [
  {
    Icon: GraduationCap,
    title: "Getting Started with Financial Modeling",
    description: "New to financial forecasting? This guide walks you through the fundamentals — from choosing a business type to interpreting your first projections.",
  },
  {
    Icon: Lightbulb,
    title: "How to Build a SaaS Financial Model",
    description: "A practical walkthrough of modeling subscription revenue, churn, customer acquisition costs, and unit economics using Horizon.",
  },
  {
    Icon: FileText,
    title: "Understanding Your Financial Statements",
    description: "Learn how Income Statements, Balance Sheets, and Cash Flow Statements work together to tell the complete story of your business.",
  },
];

export default function Resources() {
  useEffect(() => {
    document.title = "Resources - Startup Financial Education | Startup Anthology";
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="pt-16">

        {/* Hero */}
        <section className="py-24 lg:py-32">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              Resources & Learning
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Everything you need to master financial modeling and get the most out of Horizon. Guides, glossaries, and tools to support your journey.
            </p>
          </div>
        </section>

        {/* Resource Cards */}
        <section className="pb-20">
          <div className="max-w-5xl mx-auto px-4">
            <div className="grid gap-6 sm:grid-cols-2">
              {RESOURCE_SECTIONS.map((r) => (
                <Card key={r.title} className="p-6 bg-card border-border/60 shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: `${BRAND.gold}12` }}>
                    <r.Icon className="h-6 w-6" style={{ color: BRAND.gold }} />
                  </div>
                  <h3 className="text-lg font-semibold font-sans mb-2">{r.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">{r.description}</p>
                  {r.external ? (
                    <a href={r.link} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="sm" className="border-border">
                        {r.linkLabel}
                        <ArrowRight className="ml-2 h-3.5 w-3.5" />
                      </Button>
                    </a>
                  ) : (
                    <Link href={r.link}>
                      <Button variant="outline" size="sm" className="border-border">
                        {r.linkLabel}
                        <ArrowRight className="ml-2 h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  )}
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Educational Guides */}
        <section className="py-20 bg-secondary/30">
          <div className="max-w-5xl mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Educational Guides</h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Practical, no-fluff guides to help you build better financial models and make smarter decisions.
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {GUIDES.map((g) => (
                <Card key={g.title} className="p-6 bg-card border-border/60 shadow-sm">
                  <g.Icon className="h-6 w-6 mb-4" style={{ color: BRAND.gold }} />
                  <h3 className="text-base font-semibold font-sans mb-2">{g.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{g.description}</p>
                  <p className="text-xs text-muted-foreground/60 mt-3 italic">Coming soon</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20">
          <div className="max-w-3xl mx-auto px-4 text-center">
            {/* SA Logo */}
            <div className="flex justify-center mb-8">
              <img
                src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/xMAcqDsYLelxJDsQ.png"
                alt="Startup Anthology Logo"
                className="h-20 w-auto object-contain opacity-90"
              />
            </div>
            <h2 className="text-3xl font-bold mb-4">Ready to Put Knowledge Into Action?</h2>
            <p className="text-lg text-muted-foreground mb-8">
              Start building your financial model today. The best way to learn is by doing.
            </p>
            <a href={LOGIN_URL}>
              <Button size="lg" className="text-white shadow-lg" style={{ backgroundColor: BRAND.gold }}>
                Try Horizon Free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </a>
          </div>
        </section>

      </main>
      <Footer />
    </div>
  );
}
