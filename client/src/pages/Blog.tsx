/*
 * Design: "Warm Precision" — Blog Hub
 * Brand: Startup Anthology only.
 */
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND, LOGIN_URL } from "@/lib/constants";
import { ArrowRight, Calendar, Clock } from "lucide-react";
import { Helmet } from "react-helmet-async";

const BLOG_POSTS = [
  {
    slug: "why-spreadsheets-fail-startups",
    title: "Why Spreadsheets Fail Startups — and What to Use Instead",
    excerpt: "Spreadsheets are flexible, but that flexibility becomes a liability when your financial model grows. Here's why purpose-built tools matter.",
    category: "Financial Modeling",
    date: "February 2026",
    readTime: "5 min read",
  },
  {
    slug: "understanding-saas-metrics",
    title: "Understanding SaaS Metrics: MRR, ARR, Churn, and LTV Explained",
    excerpt: "A practical guide to the subscription metrics that matter most for SaaS teams and founders — and how to track them effectively.",
    category: "SaaS",
    date: "February 2026",
    readTime: "7 min read",
  },
  {
    slug: "scenario-planning-for-startups",
    title: "Scenario Planning for Startups: Preparing for Uncertainty",
    excerpt: "Don't just forecast one future. Learn how to build optimistic, base, and pessimistic scenarios to make better strategic decisions.",
    category: "Strategy",
    date: "January 2026",
    readTime: "6 min read",
  },
  {
    slug: "how-to-calculate-runway",
    title: "How to Calculate Your Startup's Runway (and Why It Matters)",
    excerpt: "Runway is the most critical metric for early-stage startups. Here's how to calculate it accurately and extend it strategically.",
    category: "Fundraising",
    date: "January 2026",
    readTime: "4 min read",
  },
  {
    slug: "financial-statements-explained",
    title: "Financial Statements Explained: Income Statement, Balance Sheet, and Cash Flow",
    excerpt: "These three statements tell the complete story of your business. Here's how they work together and what startup teams should focus on.",
    category: "Financial Modeling",
    date: "December 2025",
    readTime: "8 min read",
  },
];

export default function Blog() {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Blog — Startup Finance Insights | Startup Anthology</title>
        <meta name="description" content="Financial modeling tips, startup planning guides, and fundraising strategy from the Startup Anthology team. Written for startup employees and founders." />
        <meta property="og:title" content="Blog — Startup Finance Insights | Startup Anthology" />
        <meta property="og:description" content="Financial modeling tips, startup planning guides, and fundraising strategy from the Startup Anthology team." />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/AYpGtHRonMwcfibX.webp" />
        <meta property="og:url" content="https://startupanthology.com/blog" />
        <meta property="og:site_name" content="Startup Anthology" />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="canonical" href="https://startupanthology.com/blog" />
      </Helmet>
      <Nav />
      <main className="pt-16">

        {/* Hero */}
        <section className="py-24 lg:py-28">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              The Startup Anthology Blog
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Financial modeling tips, startup planning guides, and fundraising strategy. Written for startup employees and founders.
            </p>
          </div>
        </section>

        {/* Posts */}
        <section className="pb-20">
          <div className="max-w-4xl mx-auto px-4">
            <div className="space-y-6">
              {BLOG_POSTS.map((post) => (
                <Card key={post.slug} className="p-6 bg-card border-border/60 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <span
                      className="text-xs font-medium px-2.5 py-1 rounded-full"
                      style={{ backgroundColor: `${BRAND.gold}15`, color: BRAND.gold }}
                    >
                      {post.category}
                    </span>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {post.date}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {post.readTime}
                    </div>
                  </div>
                  <h2 className="text-xl font-bold mb-2 font-serif">{post.title}</h2>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">{post.excerpt}</p>
                  <Link href={`/blog/${post.slug}`}>
                    <Button variant="ghost" size="sm" className="text-foreground p-0 h-auto hover:bg-transparent" style={{ color: BRAND.gold }}>
                      Read Article
                      <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 bg-secondary/30">
          <div className="max-w-3xl mx-auto px-4 text-center">
            {/* SA Logo */}
            <div className="flex justify-center mb-8">
              <img
                src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/xMAcqDsYLelxJDsQ.png"
                alt="Startup Anthology Logo"
                className="h-20 w-auto object-contain opacity-90"
              />
            </div>
            <h2 className="text-2xl font-bold mb-4">Want to see these concepts in action?</h2>
            <p className="text-muted-foreground mb-6">
              Start building your financial model today — it's the best way to learn.
            </p>
            <a href={LOGIN_URL}>
              <Button className="text-white" style={{ backgroundColor: BRAND.gold }}>
                Get Started for Free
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
