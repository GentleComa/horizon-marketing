/*
 * Design: "Warm Precision" — Blog Hub
 * Brand: Startup Anthology only.
 */
import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND, LOGIN_URL } from "@/lib/constants";
import { ArrowRight, Calendar, Clock, Mail, CheckCircle2, AlertCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Helmet } from "react-helmet-async";

const BLOG_POSTS = [
  {
    slug: "saas-runway-bank-balance-trap",
    title: "SaaS Runway: The Bank Balance Trap",
    excerpt: "Your bank balance is not your runway. Here's the difference — and why it matters when you're making hiring decisions.",
    category: "SaaS & Subscriptions",
    date: "February 24, 2026",
    readTime: "5 min read",
  },
  {
    slug: "marketplace-gmv-vs-revenue",
    title: "Marketplace Dynamics: GMV vs. Revenue",
    excerpt: "GMV is not revenue. If you're building a marketplace, this distinction will come up in every investor conversation you have.",
    category: "Marketplace & Platforms",
    date: "February 21, 2026",
    readTime: "5 min read",
  },
  {
    slug: "service-business-cash-flow-gaps",
    title: "Managing Cash Flow Gaps in a Service Business",
    excerpt: "Service businesses spend money before clients pay. Here's how to model that timing gap — and avoid running out of cash while technically profitable.",
    category: "Services & Consulting",
    date: "February 19, 2026",
    readTime: "5 min read",
  },
  {
    slug: "scenario-planning-guide",
    title: "Best Case, Worst Case: How to Build Scenarios",
    excerpt: "A financial model isn't a prediction. It's a tool for stress-testing your assumptions. Here's how to set up optimistic, base, and pessimistic scenarios in Horizon.",
    category: "Strategy",
    date: "February 17, 2026",
    readTime: "5 min read",
  },
  {
    slug: "hiring-budget-guide",
    title: "Budgeting for Teams: Salary vs. Fully Loaded Cost",
    excerpt: "A $100K salary doesn't cost $100K. Here's how to calculate what an employee actually costs — and why it matters for your financial model.",
    category: "Expenses",
    date: "February 14, 2026",
    readTime: "5 min read",
  },
  {
    slug: "ltv-cac-explained",
    title: "LTV:CAC Ratio — The Metric Investors Obsess Over",
    excerpt: "What is a good LTV:CAC ratio? What does it actually measure? Here's a plain-language explanation of the metric that shows up in every SaaS investor conversation.",
    category: "Metrics",
    date: "February 12, 2026",
    readTime: "6 min read",
  },
  {
    slug: "understanding-forecast-logic-flow",
    title: "Understanding Your Forecast's Flow: From Inputs to Net Income",
    excerpt: "A financial model is a chain of connected assumptions. Here's how the pieces connect — from customer acquisition all the way down to your bottom line.",
    category: "Getting Started",
    date: "January 29, 2026",
    readTime: "5 min read",
  },
  {
    slug: "guided-setup-wizard-tutorial",
    title: "Build Your First Financial Model in Minutes",
    excerpt: "Blank-page syndrome is real. Here's how to get a working financial model built fast — and what to focus on once you have the structure in place.",
    category: "Getting Started",
    date: "January 22, 2026",
    readTime: "4 min read",
  },
  {
    slug: "comparing-financial-scenarios",
    title: "Reading Your Scenario Results: What the Numbers Are Telling You",
    excerpt: "Running scenarios is step one. Step two is knowing what to do with the output. Here's how to interpret the gap between your optimistic and pessimistic cases.",
    category: "Strategy",
    date: "January 15, 2026",
    readTime: "5 min read",
  },
  {
    slug: "job-costing-for-contractors",
    title: "Understanding Job Costing for Contractors",
    excerpt: "Job costing is how contractors know if a project made money. Here's how it works, why it matters, and how to use it to set better bid prices.",
    category: "Contractor & Services",
    date: "February 10, 2026",
    readTime: "6 min read",
  },
  {
    slug: "real-estate-noi-cap-rate",
    title: "Real Estate NOI and Cap Rate Analysis",
    excerpt: "Net Operating Income and Cap Rate are the two numbers that drive every real estate investment decision. Here's what they mean and how to use them.",
    category: "Property & Real Estate",
    date: "January 8, 2026",
    readTime: "6 min read",
  },
  {
    slug: "land-development-absorption-rate",
    title: "Managing Absorption Rate in Land Development",
    excerpt: "Absorption rate determines when your cash comes in. Here's how to forecast lot sales velocity, plan your development phases, and manage cash flow in a land development project.",
    category: "Property & Real Estate",
    date: "January 5, 2026",
    readTime: "6 min read",
  },
];

const ALL_CATEGORIES = ["All", ...Array.from(new Set(BLOG_POSTS.map((p) => p.category)))];

function BlogSubscribeForm() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const subscribe = trpc.newsletter.subscribe.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      setEmail("");
    },
  });

  const errorMessage = subscribe.isError
    ? "Something went wrong. Please try again."
    : null;

  if (submitted) {
    return (
      <div className="flex items-center justify-center gap-2 text-sm font-medium" style={{ color: BRAND.gold }}>
        <CheckCircle2 className="h-5 w-5" />
        You're subscribed. Talk soon.
      </div>
    );
  }

  return (
    <>
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (email) subscribe.mutate({ email, source: "blog" });
      }}
      className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
    >
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="your@email.com"
        required
        className="flex-1 px-4 py-2.5 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-offset-1"
        style={{ "--tw-ring-color": BRAND.gold } as React.CSSProperties}
      />
      <Button
        type="submit"
        disabled={subscribe.isPending}
        className="text-white shrink-0"
        style={{ backgroundColor: BRAND.gold }}
      >
        {subscribe.isPending ? "Subscribing..." : "Subscribe"}
      </Button>
    </form>
    {errorMessage && (
      <div className="flex items-center justify-center gap-1.5 mt-2 text-sm text-destructive">
        <AlertCircle className="h-4 w-4 shrink-0" />
        {errorMessage}
      </div>
    )}
    </>  
  );
}

export default function Blog() {
  const [activeCategory, setActiveCategory] = useState("All");

  const filtered = activeCategory === "All"
    ? BLOG_POSTS
    : BLOG_POSTS.filter((p) => p.category === activeCategory);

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
        <section className="py-20 lg:py-24">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              The Startup Anthology Blog
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Financial modeling tips, startup planning guides, and fundraising strategy. Written for startup employees and founders.
            </p>
          </div>
        </section>

        {/* Category Filter */}
        <section className="pb-8">
          <div className="max-w-4xl mx-auto px-4">
            <div className="flex flex-wrap gap-2">
              {ALL_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className="px-4 py-1.5 rounded-full text-sm font-medium border transition-colors duration-150"
                  style={
                    activeCategory === cat
                      ? { backgroundColor: BRAND.gold, color: "#fff", borderColor: BRAND.gold }
                      : { backgroundColor: "transparent", color: "var(--muted-foreground)", borderColor: "var(--border)" }
                  }
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Posts */}
        <section className="pb-20">
          <div className="max-w-4xl mx-auto px-4">
            {filtered.length === 0 ? (
              <p className="text-muted-foreground text-sm">No articles in this category yet.</p>
            ) : (
              <div className="space-y-6">
                {filtered.map((post) => (
                  <Card key={post.slug} className="p-6 bg-card border-border/60 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex flex-wrap items-center gap-3 mb-3">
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
            )}
          </div>
        </section>

        {/* Email Subscribe */}
        <section className="py-16 border-t border-border/50">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4"
              style={{ backgroundColor: `${BRAND.gold}15` }}
            >
              <Mail className="h-6 w-6" style={{ color: BRAND.gold }} />
            </div>
            <h2 className="text-2xl font-bold mb-2">New articles, straight to your inbox</h2>
            <p className="text-muted-foreground mb-6 text-sm">
              No spam. One email when a new article goes live.
            </p>
            <BlogSubscribeForm />
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 bg-secondary/30">
          <div className="max-w-3xl mx-auto px-4 text-center">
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
