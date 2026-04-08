/*
 * Design: "Warm Precision" — Blog Post Detail
 * Brand: Startup Anthology only.
 * Data: Fetched from blog_posts table via tRPC
 */
import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import SmartImage from "@/components/SmartImage";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND, IMAGES, SIGNUP_URL } from "@/lib/constants";
import { SITE_URL, SITE_NAME } from "@shared/const";
import { ArrowLeft, ArrowRight, Calendar, Clock } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { trpc } from "@/lib/trpc";
import DOMPurify from "dompurify";
import {
  normalizeImagesInHtml,
  toEmbeddableFeaturedImageUrl,
  toEmbeddableImageUrl,
} from "@/lib/imageUrl";

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>();

  const { data: post, isLoading } = trpc.blog.getBySlug.useQuery(
    { slug: slug ?? "" },
    { enabled: !!slug }
  );

  const { data: related = [] } = trpc.blog.getRelated.useQuery(
    { slug: slug ?? "", category: post?.category ?? "", limit: 3 },
    { enabled: !!post }
  );

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Nav />
        <main className="pt-16 py-24">
          <div className="max-w-2xl mx-auto px-4 space-y-4 animate-pulse">
            <div className="h-4 bg-border rounded w-24" />
            <div className="h-8 bg-border rounded w-3/4" />
            <div className="h-4 bg-border rounded w-full" />
            <div className="h-4 bg-border rounded w-5/6" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Not found
  if (!post) {
    return (
      <div className="min-h-screen bg-background">
        <Helmet>
          <title>Article Not Found | Startup Anthology Blog</title>
        </Helmet>
        <Nav />
        <main className="pt-16 py-24">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <h1 className="text-3xl font-bold mb-4">Article not found</h1>
            <p className="text-muted-foreground mb-8">
              That article doesn't exist or may have moved.
            </p>
            <Link href="/blog">
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Blog
              </Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const displayFeaturedImage = post.featuredImage
    ? toEmbeddableFeaturedImageUrl(post.featuredImage)
    : null;
  const shareFeaturedImage = post.featuredImage
    ? toEmbeddableImageUrl(post.featuredImage)
    : null;
  const sanitizedHtml = DOMPurify.sanitize(
    normalizeImagesInHtml(post.content),
    {
      USE_PROFILES: { html: true },
    }
  ).replace(/<p>---<\/p>/g, "<hr>");

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{post.metaTitle ?? post.title} | Startup Anthology Blog</title>
        <meta
          name="description"
          content={post.metaDescription ?? post.excerpt}
        />
        {post.targetKeyword && (
          <meta name="keywords" content={post.targetKeyword} />
        )}
        <meta property="og:title" content={post.metaTitle ?? post.title} />
        <meta
          property="og:description"
          content={post.metaDescription ?? post.excerpt}
        />
        <meta property="og:type" content="article" />
        <meta
          property="og:url"
          content={`https://startupanthology.com/blog/${post.slug}`}
        />
        <meta property="og:site_name" content="Startup Anthology" />
        <meta
          property="og:image"
          content={shareFeaturedImage ?? IMAGES.dashboardShowcase}
        />
        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:image"
          content={shareFeaturedImage ?? IMAGES.dashboardShowcase}
        />
        <link rel="canonical" href={`${SITE_URL}/blog/${post.slug}`} />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.metaTitle ?? post.title,
            description: post.metaDescription ?? post.excerpt,
            keywords: post.targetKeyword ?? undefined,
            image: shareFeaturedImage ?? IMAGES.dashboardShowcase,
            url: `${SITE_URL}/blog/${post.slug}`,
            datePublished: (post.publishedDate ?? post.createdAt).toISOString(),
            dateModified: post.updatedAt.toISOString(),
            author: {
              "@type": "Organization",
              name: SITE_NAME,
            },
            publisher: {
              "@type": "Organization",
              name: SITE_NAME,
              logo: {
                "@type": "ImageObject",
                url: BRAND.logoSquare,
              },
            },
          })}
        </script>
      </Helmet>
      <Nav />
      {/* Featured image hero — only shown when set */}
      {displayFeaturedImage && (
        <div className="w-full overflow-hidden aspect-[19/5] max-h-[400px]">
          <SmartImage
            src={displayFeaturedImage}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      <main className="pt-16">
        {/* Article header */}
        <section className="py-16 lg:py-20">
          <div className="max-w-2xl mx-auto px-4">
            <Link href="/blog">
              <Button
                variant="ghost"
                size="sm"
                className="mb-8 p-0 h-auto text-muted-foreground hover:bg-transparent hover:text-foreground"
              >
                <ArrowLeft className="mr-1.5 h-4 w-4" />
                Back to Blog
              </Button>
            </Link>

            <div className="flex flex-wrap items-center gap-3 mb-6">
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

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight mb-4">
              {post.title}
            </h1>
            {post.subtitle && (
              <p className="text-xl text-muted-foreground leading-relaxed mb-6">
                {post.subtitle}
              </p>
            )}
            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              {post.excerpt}
            </p>
            <div className="border-t border-border/50 pt-6 text-sm text-muted-foreground">
              By{" "}
              <span className="font-medium text-foreground">{post.author}</span>
            </div>
          </div>
        </section>

        {/* Article body */}
        <section className="pb-16">
          <div className="max-w-2xl mx-auto px-4">
            <div
              className="prose prose-neutral dark:prose-invert max-w-none
                prose-headings:font-bold prose-headings:tracking-tight
                prose-h2:text-3xl prose-h2:mt-10 prose-h2:mb-4
                prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3
                prose-p:text-base prose-p:leading-relaxed prose-p:text-foreground prose-p:mb-5"
              dangerouslySetInnerHTML={{
                __html: sanitizedHtml,
              }}
            />
          </div>
        </section>

        {/* Related Articles */}
        {related.length > 0 && (
          <section className="py-16 border-t border-border/50">
            <div className="max-w-2xl mx-auto px-4">
              <h2 className="text-lg font-bold mb-6">
                More in {post.category}
              </h2>
              <div className="space-y-4">
                {related.map(r => (
                  <div
                    key={r.slug}
                    className="flex items-start justify-between gap-4"
                  >
                    <div className="flex-1 min-w-0">
                      <Link href={`/blog/${r.slug}`}>
                        <span
                          className="font-medium text-sm hover:underline cursor-pointer"
                          style={{ color: BRAND.gold }}
                        >
                          {r.title}
                        </span>
                      </Link>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                        {r.excerpt}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                      <Clock className="h-3 w-3" />
                      {r.readTime}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="py-16 bg-secondary/30">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <h2 className="text-2xl font-bold mb-4">
              See these concepts in your own model
            </h2>
            <p className="text-muted-foreground mb-6">
              Horizon applies these principles automatically. Build your first
              forecast free — no credit card required.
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
