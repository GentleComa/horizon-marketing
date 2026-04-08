/*
 * Design: "Warm Precision" — Blog Hub
 * Brand: Startup Anthology only.
 * Data: Fetched from blog_posts table via tRPC
 */
import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND, IMAGES, SIGNUP_URL } from "@/lib/constants";
import { toEmbeddableImageUrl } from "@/lib/imageUrl";
import {
  ArrowRight,
  Calendar,
  Clock,
  Mail,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Helmet } from "react-helmet-async";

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
      <div
        className="flex items-center justify-center gap-2 text-sm font-medium"
        style={{ color: BRAND.gold }}
      >
        <CheckCircle2 className="h-5 w-5" />
        You're subscribed. Talk soon.
      </div>
    );
  }

  return (
    <>
      <form
        onSubmit={e => {
          e.preventDefault();
          if (email) subscribe.mutate({ email, source: "blog" });
        }}
        className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
      >
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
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
  const { data: posts = [], isLoading } = trpc.blog.list.useQuery();

  const allCategories = [
    "All",
    ...Array.from(new Set(posts.map(p => p.category))),
  ];

  const filtered =
    activeCategory === "All"
      ? posts
      : posts.filter(p => p.category === activeCategory);

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Blog — Startup Finance Insights | Startup Anthology</title>
        <meta
          name="description"
          content="Financial modeling tips, business planning guides, and growth strategy from the Startup Anthology team. Written for small business owners and operators."
        />
        <meta
          property="og:title"
          content="Blog — Startup Finance Insights | Startup Anthology"
        />
        <meta
          property="og:description"
          content="Financial modeling tips, business planning guides, and growth strategy from the Startup Anthology team."
        />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={IMAGES.dashboardShowcase} />
        <meta property="og:url" content="https://startupanthology.com/blog" />
        <meta property="og:site_name" content="Startup Anthology" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={IMAGES.dashboardShowcase} />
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
              Financial modeling tips, business planning guides, and growth
              strategy. Written for small business owners and operators.
            </p>
          </div>
        </section>

        {/* Category Filter */}
        <section className="pb-8">
          <div className="max-w-4xl mx-auto px-4">
            <div className="flex flex-wrap gap-2">
              {allCategories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className="px-4 py-1.5 rounded-full text-sm font-medium border transition-colors duration-150"
                  style={
                    activeCategory === cat
                      ? {
                          backgroundColor: BRAND.gold,
                          color: "#fff",
                          borderColor: BRAND.gold,
                        }
                      : {
                          backgroundColor: "transparent",
                          color: "var(--muted-foreground)",
                          borderColor: "var(--border)",
                        }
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
            {isLoading ? (
              <div className="space-y-6">
                {[1, 2, 3, 4].map(i => (
                  <div
                    key={i}
                    className="p-6 rounded-xl border border-border/60 animate-pulse"
                  >
                    <div className="flex gap-3 mb-3">
                      <div className="h-5 w-24 bg-border rounded-full" />
                      <div className="h-5 w-32 bg-border rounded" />
                    </div>
                    <div className="h-6 bg-border rounded w-3/4 mb-2" />
                    <div className="h-4 bg-border rounded w-full mb-1" />
                    <div className="h-4 bg-border rounded w-5/6" />
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No articles in this category yet.
              </p>
            ) : (
              <div className="space-y-6">
                {filtered.map(post => (
                  <Card
                    key={post.slug}
                    className="p-6 bg-card border-border/60 shadow-sm hover:shadow-md transition-shadow"
                  >
                    {post.featuredImage && (
                      <div className="mb-3 rounded-lg overflow-hidden max-h-48">
                        <img
                          src={toEmbeddableImageUrl(post.featuredImage)}
                          alt={post.title}
                          className="w-full h-48 object-cover"
                        />
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                      <span
                        className="text-xs font-medium px-2.5 py-1 rounded-full"
                        style={{
                          backgroundColor: `${BRAND.gold}15`,
                          color: BRAND.gold,
                        }}
                      >
                        {post.category}
                      </span>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {post.publishedAt}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {post.readTime}
                      </div>
                    </div>
                    <h2 className="text-xl font-bold mb-2 font-serif">
                      {post.title}
                    </h2>
                    {post.subtitle && (
                      <p className="text-sm font-medium text-foreground/80 mb-2 leading-snug">
                        {post.subtitle}
                      </p>
                    )}
                    <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                      {post.excerpt}
                    </p>
                    <Link href={`/blog/${post.slug}`}>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-foreground p-0 h-auto hover:bg-transparent"
                        style={{ color: BRAND.gold }}
                      >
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
            <h2 className="text-2xl font-bold mb-2">
              New articles, straight to your inbox
            </h2>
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
                src={BRAND.logoSquare}
                alt="Startup Anthology Logo"
                className="h-20 w-auto object-contain opacity-90"
              />
            </div>
            <h2 className="text-2xl font-bold mb-4">
              Want to see these concepts in action?
            </h2>
            <p className="text-muted-foreground mb-6">
              Start building your financial model today — it's the best way to
              learn.
            </p>
            <a href={SIGNUP_URL("beta")}>
              <Button
                className="text-white"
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
