/*
 * Design: "Warm Precision" — Resources Hub
 * This IS StartupAnthology.com. Horizon is the flagship product.
 */
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND, IMAGES, SIGNUP_URL, HORIZON_URL } from "@/lib/constants";
import {
  BookOpen,
  FileText,
  HelpCircle,
  ArrowRight,
  Newspaper,
  GraduationCap,
  Calculator,
  Lightbulb,
  FlaskConical,
  Calendar,
  Clock,
} from "lucide-react";
import { Helmet } from "react-helmet-async";

const LATEST_POSTS = [
  {
    slug: "saas-runway-bank-balance-trap",
    title: "SaaS Runway: The Bank Balance Trap",
    excerpt:
      "Your bank balance is not your runway. Here's the difference — and why it matters when you're making hiring decisions.",
    category: "SaaS & Subscriptions",
    date: "February 24, 2026",
    readTime: "5 min read",
  },
  {
    slug: "marketplace-gmv-vs-revenue",
    title: "Marketplace Dynamics: GMV vs. Revenue",
    excerpt:
      "GMV is not revenue. If you're building a marketplace, this distinction will come up in every investor conversation you have.",
    category: "Marketplace & Platforms",
    date: "February 21, 2026",
    readTime: "5 min read",
  },
  {
    slug: "service-business-cash-flow-gaps",
    title: "Managing Cash Flow Gaps in a Service Business",
    excerpt:
      "Service businesses spend money before clients pay. Here's how to model that timing gap — and avoid running out of cash while technically profitable.",
    category: "Services & Consulting",
    date: "February 19, 2026",
    readTime: "5 min read",
  },
  {
    slug: "scenario-planning-guide",
    title: "Best Case, Worst Case: How to Build Scenarios",
    excerpt:
      "A financial model isn't a prediction. It's a tool for stress-testing your assumptions. Here's how to set up optimistic, base, and pessimistic scenarios in Horizon.",
    category: "Strategy",
    date: "February 17, 2026",
    readTime: "5 min read",
  },
];

const RESOURCE_SECTIONS = [
  {
    Icon: FlaskConical,
    title: "Methodology Report",
    description:
      "A transparent look at how Horizon's AI-powered Health Score works — including benchmark ranges, KPI lists, and scoring rules for all 11 business types.",
    link: "/methodology",
    linkLabel: "Read the Methodology",
    external: false,
  },
  {
    Icon: BookOpen,
    title: "Financial Glossary",
    description:
      "A comprehensive library of financial terms with definitions, examples, healthy ranges, and industry benchmarks. Understand the language of startup finance.",
    link: `${HORIZON_URL}/glossary`,
    linkLabel: "Browse Glossary",
    external: true,
  },
  {
    Icon: HelpCircle,
    title: "Help Center",
    description:
      "Step-by-step guides, tutorials, and answers to common questions about using Horizon. Get the most out of every feature.",
    link: `${HORIZON_URL}/help`,
    linkLabel: "Visit Help Center",
    external: true,
  },
  {
    Icon: Newspaper,
    title: "Blog",
    description:
      "Insights on financial modeling, business planning, growth strategy, and product updates from the Startup Anthology team.",
    link: "/blog",
    linkLabel: "Read the Blog",
    external: false,
  },
  {
    Icon: Calculator,
    title: "Live Demo",
    description:
      "Explore a fully functional demo of Horizon with sample data. See how financial modeling works before creating your own account.",
    link: "/demo",
    linkLabel: "Try the Demo",
    external: false,
  },
];

const GUIDES = [
  {
    Icon: GraduationCap,
    title: "Getting Started with Financial Modeling",
    description:
      "New to financial forecasting? This guide walks you through the fundamentals — from choosing a business type to interpreting your first projections.",
    link: "/guides/getting-started",
  },
  {
    Icon: Lightbulb,
    title: "How to Build a SaaS Financial Model",
    description:
      "A practical walkthrough of modeling subscription revenue, churn, customer acquisition costs, and unit economics using Horizon.",
    link: "/guides/saas-financial-model",
  },
  {
    Icon: FileText,
    title: "Understanding Your Financial Statements",
    description:
      "Learn how Income Statements, Balance Sheets, and Cash Flow Statements work together to tell the complete story of your business.",
    link: "/guides/financial-statements",
  },
];

export default function Resources() {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>
          Resources — Startup Financial Education | Startup Anthology
        </title>
        <meta
          name="description"
          content="Guides, glossaries, demos, and tools to help you master financial modeling with Horizon. Built for small business owners and operators."
        />
        <meta
          property="og:title"
          content="Resources — Startup Financial Education | Startup Anthology"
        />
        <meta
          property="og:description"
          content="Guides, glossaries, demos, and tools to help you master financial modeling with Horizon."
        />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={IMAGES.dashboardShowcase} />
        <meta
          property="og:url"
          content="https://startupanthology.com/resources"
        />
        <meta property="og:site_name" content="Startup Anthology" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={IMAGES.dashboardShowcase} />
        <link rel="canonical" href="https://startupanthology.com/resources" />
      </Helmet>
      <Nav />
      <main className="pt-16">
        {/* Hero */}
        <section className="py-24 lg:py-32">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              Resources & Learning
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Guides, glossaries, and tools to help you get more out of Horizon
              and build better financial models.
            </p>
          </div>
        </section>

        {/* Resource Cards */}
        <section className="pb-20">
          <div className="max-w-5xl mx-auto px-4">
            <div className="grid gap-6 sm:grid-cols-2">
              {RESOURCE_SECTIONS.map(r => (
                <Card
                  key={r.title}
                  className="p-6 bg-card border-border/60 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                    style={{ backgroundColor: `${BRAND.gold}12` }}
                  >
                    <r.Icon className="h-6 w-6" style={{ color: BRAND.gold }} />
                  </div>
                  <h3 className="text-lg font-semibold font-sans mb-2">
                    {r.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                    {r.description}
                  </p>
                  {r.external ? (
                    <a href={r.link} target="_blank" rel="noopener noreferrer">
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-border"
                      >
                        {r.linkLabel}
                        <ArrowRight className="ml-2 h-3.5 w-3.5" />
                      </Button>
                    </a>
                  ) : (
                    <Link href={r.link}>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-border"
                      >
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
                Practical, no-fluff guides to help you build better financial
                models and make smarter decisions.
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {GUIDES.map(g => (
                <Card
                  key={g.title}
                  className="p-6 bg-card border-border/60 shadow-sm"
                >
                  <g.Icon
                    className="h-6 w-6 mb-4"
                    style={{ color: BRAND.gold }}
                  />
                  <h3 className="text-base font-semibold font-sans mb-2">
                    {g.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {g.description}
                  </p>
                  {(g as any).link ? (
                    <Link href={(g as any).link}>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-0 h-auto mt-3 hover:bg-transparent text-sm"
                        style={{ color: BRAND.gold }}
                      >
                        Read Guide
                        <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  ) : (
                    <p className="text-xs text-muted-foreground/60 mt-3 italic">
                      Coming soon
                    </p>
                  )}
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Latest Articles */}
        <section className="py-20">
          <div className="max-w-5xl mx-auto px-4">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-3xl font-bold mb-2">
                  Latest from the Blog
                </h2>
                <p className="text-muted-foreground">
                  Recent articles on startup finance, modeling, and strategy.
                </p>
              </div>
              <Link href="/blog">
                <Button
                  variant="outline"
                  size="sm"
                  className="border-border hidden sm:flex"
                >
                  All Articles
                  <ArrowRight className="ml-2 h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              {LATEST_POSTS.map(post => (
                <div
                  key={post.slug}
                  className="border border-border/60 rounded-xl p-5 bg-card shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span
                      className="text-xs font-medium px-2.5 py-1 rounded-full"
                      style={{
                        backgroundColor: `${BRAND.gold}15`,
                        color: BRAND.gold,
                      }}
                    >
                      {post.category}
                    </span>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {post.date}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {post.readTime}
                    </div>
                  </div>
                  <h3 className="font-semibold text-base mb-1.5 font-serif">
                    {post.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                    {post.excerpt}
                  </p>
                  <Link href={`/blog/${post.slug}`}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="p-0 h-auto hover:bg-transparent text-sm"
                      style={{ color: BRAND.gold }}
                    >
                      Read Article
                      <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
            <div className="text-center mt-8 sm:hidden">
              <Link href="/blog">
                <Button variant="outline" size="sm" className="border-border">
                  All Articles
                  <ArrowRight className="ml-2 h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20">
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
              Ready to Put Knowledge Into Action?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Start building your financial model today. The best way to learn
              is by doing.
            </p>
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
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
