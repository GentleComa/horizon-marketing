/*
 * Design: "Warm Precision" — Guides Index
 * This IS StartupAnthology.com. Horizon is the flagship product.
 * Brand: Startup Anthology. Gold #bb935b
 */
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND, IMAGES } from "@/lib/constants";
import {
  BookOpen,
  Lightbulb,
  FileText,
  ArrowRight,
  ChevronRight,
  Clock,
} from "lucide-react";
import { Helmet } from "react-helmet-async";

const GUIDES = [
  {
    slug: "/guides/getting-started",
    Icon: BookOpen,
    category: "Foundations",
    title: "Getting Started with Financial Modeling",
    description:
      "New to financial forecasting? This guide walks you through the fundamentals — from choosing a business type to interpreting your first projections in Horizon.",
    readTime: "15 min read",
    parts: 7,
  },
  {
    slug: "/guides/saas-financial-model",
    Icon: Lightbulb,
    category: "Business Models",
    title: "How to Build a SaaS Financial Model",
    description:
      "A practical walkthrough of modeling subscription revenue, churn, customer acquisition costs, and unit economics. Includes benchmark ranges for 8 key SaaS metrics.",
    readTime: "20 min read",
    parts: 7,
  },
  {
    slug: "/guides/financial-statements",
    Icon: FileText,
    category: "Financial Fundamentals",
    title: "Understanding Your Financial Statements",
    description:
      "How the Income Statement, Balance Sheet, and Cash Flow Statement work together — and what to look for in each one when reading your Horizon model.",
    readTime: "20 min read",
    parts: 7,
  },
];

export default function Guides() {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Guides | Startup Anthology</title>
        <meta
          name="description"
          content="Practical guides on financial modeling, SaaS metrics, and reading financial statements. Written for startup employees and founders using Horizon."
        />
        <meta property="og:title" content="Guides | Startup Anthology" />
        <meta
          property="og:description"
          content="Practical guides on financial modeling, SaaS metrics, and reading financial statements."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://startupanthology.com/guides" />
        <meta property="og:site_name" content="Startup Anthology" />
        <meta property="og:image" content={IMAGES.dashboardShowcase} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={IMAGES.dashboardShowcase} />
        <link rel="canonical" href="https://startupanthology.com/guides" />
      </Helmet>
      <Nav />
      <main className="pt-16">
        {/* Header */}
        <section className="py-16 lg:py-20 border-b border-border/50">
          <div className="max-w-4xl mx-auto px-4">
            <p
              className="text-sm font-medium uppercase tracking-wider mb-3"
              style={{ color: BRAND.gold }}
            >
              Educational Guides
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Learn financial modeling, step by step
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
              Practical guides written for startup employees and founders. Each
              one covers a specific topic in depth — no filler, no jargon.
            </p>
          </div>
        </section>

        {/* Guides Grid */}
        <section className="py-16">
          <div className="max-w-4xl mx-auto px-4">
            <div className="space-y-6">
              {GUIDES.map(guide => (
                <Link key={guide.slug} href={guide.slug}>
                  <div className="group flex flex-col sm:flex-row gap-6 p-6 border border-border/60 rounded-xl hover:border-border bg-card transition-colors cursor-pointer">
                    <div
                      className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${BRAND.gold}15` }}
                    >
                      <guide.Icon
                        className="h-6 w-6"
                        style={{ color: BRAND.gold }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span
                          className="text-xs font-medium px-2.5 py-0.5 rounded-full"
                          style={{
                            backgroundColor: `${BRAND.gold}15`,
                            color: BRAND.gold,
                          }}
                        >
                          {guide.category}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {guide.readTime}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {guide.parts} parts
                        </span>
                      </div>
                      <h2 className="text-lg font-semibold mb-2 group-hover:text-foreground transition-colors">
                        {guide.title}
                      </h2>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {guide.description}
                      </p>
                      <div
                        className="flex items-center gap-1 mt-4 text-sm font-medium"
                        style={{ color: BRAND.gold }}
                      >
                        Read guide
                        <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Also from the blog */}
        <section className="py-16 border-t border-border/50 bg-secondary/30">
          <div className="max-w-4xl mx-auto px-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-2">
              <h2 className="text-2xl font-bold">Also from the blog</h2>
              <Link href="/blog">
                <Button
                  variant="outline"
                  size="sm"
                  className="border-border shrink-0"
                >
                  All articles
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
            <p className="text-muted-foreground mb-8">
              Shorter reads on specific topics — financial metrics, business
              model mechanics, and startup finance fundamentals.
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  slug: "cash-flow-vs-profit",
                  title: "Cash Flow vs. Profit: Why They're Not the Same",
                  category: "Financial Fundamentals",
                },
                {
                  slug: "saas-runway-bank-balance-trap",
                  title: "SaaS Runway: The Bank Balance Trap",
                  category: "SaaS",
                },
                {
                  slug: "scenario-planning-guide",
                  title: "Best Case, Worst Case: How to Build Scenarios",
                  category: "Strategy",
                },
              ].map(post => (
                <Link key={post.slug} href={`/blog/${post.slug}`}>
                  <div className="p-4 border border-border/60 rounded-xl hover:border-border bg-card transition-colors cursor-pointer h-full">
                    <span
                      className="text-xs font-medium px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: `${BRAND.gold}15`,
                        color: BRAND.gold,
                      }}
                    >
                      {post.category}
                    </span>
                    <h3 className="text-sm font-semibold mt-2 leading-snug">
                      {post.title}
                    </h3>
                    <div
                      className="flex items-center gap-1 mt-3 text-xs"
                      style={{ color: BRAND.gold }}
                    >
                      Read <ChevronRight className="h-3 w-3" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
