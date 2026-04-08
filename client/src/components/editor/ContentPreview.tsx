import DOMPurify from "dompurify";
import { BRAND } from "@/lib/constants";
import SmartImage from "@/components/SmartImage";
import {
  normalizeImagesInHtml,
  toEmbeddableFeaturedImageUrl,
} from "@/lib/imageUrl";
import { Calendar, Clock } from "lucide-react";

interface ContentPreviewProps {
  title: string;
  subtitle?: string;
  content: string;
  featuredImage?: string;
  category?: string;
  author?: string;
  readTime?: string;
  publishedAt?: string;
}

export default function ContentPreview({
  title,
  subtitle,
  content,
  featuredImage,
  category,
  author,
  readTime,
  publishedAt,
}: ContentPreviewProps) {
  return (
    <div className="bg-background max-w-2xl mx-auto px-4 py-8">
      {/* Featured image */}
      {featuredImage && (
        <div className="mb-8 rounded-lg overflow-hidden max-h-[400px]">
          <SmartImage
            src={toEmbeddableFeaturedImageUrl(featuredImage)}
            alt={title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Meta */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        {category && (
          <span
            className="text-xs font-medium px-2.5 py-1 rounded-full"
            style={{ backgroundColor: `${BRAND.gold}15`, color: BRAND.gold }}
          >
            {category}
          </span>
        )}
        {publishedAt && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            {publishedAt}
          </div>
        )}
        {readTime && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {readTime}
          </div>
        )}
      </div>

      {/* Title */}
      <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight mb-4">
        {title || (
          <span className="text-muted-foreground/40">Untitled post</span>
        )}
      </h1>

      {/* Subtitle */}
      {subtitle && (
        <p className="text-xl text-muted-foreground leading-relaxed mb-6">
          {subtitle}
        </p>
      )}

      {/* Author */}
      {author && (
        <div className="border-t border-border/50 pt-4 mb-8 text-sm text-muted-foreground">
          By <span className="font-medium text-foreground">{author}</span>
        </div>
      )}

      {/* Content */}
      <div
        className="prose prose-neutral dark:prose-invert max-w-none
          prose-headings:font-bold prose-headings:tracking-tight
          prose-h2:text-3xl prose-h2:mt-10 prose-h2:mb-4
          prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3
          prose-p:text-base prose-p:leading-relaxed prose-p:text-foreground prose-p:mb-5"
        dangerouslySetInnerHTML={{
          __html: DOMPurify.sanitize(normalizeImagesInHtml(content || ""), {
            USE_PROFILES: { html: true },
          }).replace(/<p>---<\/p>/g, "<hr>"),
        }}
      />
    </div>
  );
}
