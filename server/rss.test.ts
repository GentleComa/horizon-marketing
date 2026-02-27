import { describe, it, expect } from "vitest";
import { toRfc2822, buildRssXml, computeEtag } from "./rss";

const BASE_DATE = new Date("2026-02-24T08:00:00Z");
const OLDER_DATE = new Date("2026-02-21T08:00:00Z");

const SAMPLE_POSTS = [
  {
    slug: "saas-runway-bank-balance-trap",
    title: "SaaS Runway: The Bank Balance Trap",
    excerpt: "Your bank balance is not your runway.",
    category: "SaaS & Subscriptions",
    author: "Startup Anthology",
    publishedAt: "February 24, 2026",
    createdAt: BASE_DATE,
    updatedAt: BASE_DATE,
  },
  {
    slug: "marketplace-gmv-vs-revenue",
    title: "Marketplace Dynamics: GMV vs. Revenue",
    excerpt: "GMV is not revenue.",
    category: "Marketplace & Platforms",
    author: "Startup Anthology",
    publishedAt: "February 21, 2026",
    createdAt: OLDER_DATE,
    updatedAt: OLDER_DATE,
  },
];

describe("RSS feed", () => {
  describe("toRfc2822", () => {
    it("converts a valid date string to RFC 2822 format", () => {
      const result = toRfc2822("February 24, 2026", new Date("2026-01-01"));
      expect(result).toMatch(/Mon, 23 Feb 2026|Tue, 24 Feb 2026/); // UTC offset may shift day
      expect(result).toContain("2026");
    });

    it("falls back to the fallback Date when publishedAt cannot be parsed", () => {
      const fallback = new Date("2026-01-15T00:00:00Z");
      const result = toRfc2822("not a date", fallback);
      expect(result).toContain("2026");
      expect(result).toBe(fallback.toUTCString());
    });
  });

  describe("computeEtag", () => {
    it("returns a quoted hex string", () => {
      const etag = computeEtag(SAMPLE_POSTS);
      expect(etag).toMatch(/^"[0-9a-f]{16}"$/);
    });

    it("returns the same ETag for identical inputs", () => {
      expect(computeEtag(SAMPLE_POSTS)).toBe(computeEtag(SAMPLE_POSTS));
    });

    it("returns a different ETag when post count changes", () => {
      const one = computeEtag([SAMPLE_POSTS[0]]);
      const two = computeEtag(SAMPLE_POSTS);
      expect(one).not.toBe(two);
    });

    it("returns a different ETag when updatedAt changes", () => {
      const original = computeEtag(SAMPLE_POSTS);
      const modified = computeEtag([
        { ...SAMPLE_POSTS[0], updatedAt: new Date("2026-03-01T00:00:00Z") },
        SAMPLE_POSTS[1],
      ]);
      expect(original).not.toBe(modified);
    });

    it("returns a stable ETag for an empty post list", () => {
      const etag = computeEtag([]);
      expect(etag).toMatch(/^"[0-9a-f]{16}"$/);
    });
  });

  describe("buildRssXml", () => {
    it("produces valid RSS 2.0 XML with the correct channel metadata", () => {
      const xml = buildRssXml(SAMPLE_POSTS);
      expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
      expect(xml).toContain('<rss version="2.0"');
      expect(xml).toContain("<title>Startup Anthology Blog</title>");
      expect(xml).toContain("https://startupanthology.com/blog");
    });

    it("includes one <item> per post", () => {
      const xml = buildRssXml(SAMPLE_POSTS);
      const itemCount = (xml.match(/<item>/g) || []).length;
      expect(itemCount).toBe(SAMPLE_POSTS.length);
    });

    it("includes the post title, slug, and excerpt in each item", () => {
      const xml = buildRssXml(SAMPLE_POSTS);
      expect(xml).toContain("SaaS Runway: The Bank Balance Trap");
      expect(xml).toContain("saas-runway-bank-balance-trap");
      expect(xml).toContain("Your bank balance is not your runway.");
    });

    it("escapes XML special characters in title and excerpt", () => {
      const posts = [
        {
          ...SAMPLE_POSTS[0],
          title: "Profit & Loss: What <it> means & why it matters",
          excerpt: 'A "simple" guide to P&L',
        },
      ];
      const xml = buildRssXml(posts);
      expect(xml).toContain("Profit &amp; Loss");
      expect(xml).toContain("&lt;it&gt;");
      expect(xml).toContain("&quot;simple&quot;");
    });

    it("sets lastBuildDate from the first post when posts exist", () => {
      const xml = buildRssXml(SAMPLE_POSTS);
      expect(xml).toContain("<lastBuildDate>");
      expect(xml).toContain("2026");
    });

    it("returns an empty items list when no posts are provided", () => {
      const xml = buildRssXml([]);
      expect(xml).not.toContain("<item>");
      expect(xml).toContain("<title>Startup Anthology Blog</title>");
    });

    it("includes the author field in each item", () => {
      const xml = buildRssXml(SAMPLE_POSTS);
      expect(xml).toContain("<author>Startup Anthology</author>");
    });

    it("includes the category field in each item", () => {
      const xml = buildRssXml(SAMPLE_POSTS);
      expect(xml).toContain("<category>SaaS &amp; Subscriptions</category>");
    });

    it("uses permalink GUIDs that match the item link", () => {
      const xml = buildRssXml([SAMPLE_POSTS[0]]);
      expect(xml).toContain(
        '<guid isPermaLink="true">https://startupanthology.com/blog/saas-runway-bank-balance-trap</guid>'
      );
      expect(xml).toContain(
        "<link>https://startupanthology.com/blog/saas-runway-bank-balance-trap</link>"
      );
    });
  });
});
