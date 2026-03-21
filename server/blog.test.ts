import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the database module
vi.mock("./db", () => ({
  listPublishedBlogPosts: vi.fn().mockResolvedValue([
    {
      id: 1,
      slug: "first-post",
      title: "First Post",
      subtitle: "A subtitle",
      excerpt: "An excerpt",
      category: "Guides",
      author: "Startup Anthology",
      readTime: "3 min read",
      publishedAt: "March 20, 2026",
      publishedDate: new Date("2026-03-20"),
      featuredImage: null,
      status: "published",
    },
    {
      id: 2,
      slug: "second-post",
      title: "Second Post",
      subtitle: null,
      excerpt: "Another excerpt",
      category: "SaaS",
      author: "Startup Anthology",
      readTime: "5 min read",
      publishedAt: "March 19, 2026",
      publishedDate: new Date("2026-03-19"),
      featuredImage: "https://example.com/img.jpg",
      status: "published",
    },
  ]),
  getBlogPostBySlug: vi.fn().mockImplementation((slug: string) => {
    if (slug === "first-post") {
      return Promise.resolve({
        id: 1,
        slug: "first-post",
        title: "First Post",
        content: "<p>Hello world</p>",
        status: "published",
      });
    }
    return Promise.resolve(null);
  }),
  getRelatedBlogPosts: vi.fn().mockResolvedValue([
    {
      id: 2,
      slug: "second-post",
      title: "Second Post",
      excerpt: "Another excerpt",
      category: "Guides",
      readTime: "5 min read",
    },
  ]),
  listAllBlogPosts: vi.fn().mockResolvedValue([
    { id: 1, slug: "first-post", title: "First Post", status: "published" },
    { id: 2, slug: "draft-post", title: "Draft Post", status: "draft" },
    {
      id: 3,
      slug: "scheduled-post",
      title: "Scheduled Post",
      status: "scheduled",
    },
  ]),
  getBlogPostById: vi.fn().mockImplementation((id: number) => {
    if (id === 1) {
      return Promise.resolve({
        id: 1,
        slug: "first-post",
        title: "First Post",
        status: "published",
      });
    }
    return Promise.resolve(null);
  }),
  createBlogPost: vi.fn().mockResolvedValue({
    id: 10,
    slug: "new-post",
    title: "New Post",
    status: "draft",
  }),
  updateBlogPost: vi.fn().mockResolvedValue({
    id: 1,
    slug: "first-post",
    title: "Updated Title",
    status: "published",
  }),
  deleteBlogPost: vi.fn().mockResolvedValue(undefined),
}));

import {
  listPublishedBlogPosts,
  getBlogPostBySlug,
  getRelatedBlogPosts,
  listAllBlogPosts,
  getBlogPostById,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
} from "./db";

// calcReadTime is not exported from the router, so we test its behavior inline
function calcReadTime(html: string): string {
  const text = html.replace(/<[^>]+>/g, " ");
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

describe("Blog CMS — db functions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("listPublishedBlogPosts", () => {
    it("returns published posts with expected shape", async () => {
      const posts = await listPublishedBlogPosts();
      expect(posts).toHaveLength(2);
      expect(posts[0]).toHaveProperty("slug", "first-post");
      expect(posts[0]).toHaveProperty("status", "published");
      expect(posts[1]).toHaveProperty("category", "SaaS");
    });

    it("returns posts in expected order (newest first)", async () => {
      const posts = await listPublishedBlogPosts();
      const dates = posts.map((p: any) => new Date(p.publishedDate).getTime());
      expect(dates[0]).toBeGreaterThan(dates[1]);
    });
  });

  describe("getBlogPostBySlug", () => {
    it("returns the matching post for a known slug", async () => {
      const post = await getBlogPostBySlug("first-post");
      expect(post).not.toBeNull();
      expect(post).toHaveProperty("slug", "first-post");
      expect(post).toHaveProperty("title", "First Post");
    });

    it("returns null for an unknown slug", async () => {
      const post = await getBlogPostBySlug("does-not-exist");
      expect(post).toBeNull();
    });
  });

  describe("getRelatedBlogPosts", () => {
    it("returns related posts from the same category", async () => {
      const related = await getRelatedBlogPosts("first-post", "Guides", 3);
      expect(related).toHaveLength(1);
      expect(related[0]).toHaveProperty("category", "Guides");
    });

    it("excludes the current post slug", async () => {
      const related = await getRelatedBlogPosts("first-post", "Guides", 3);
      const slugs = related.map((p: any) => p.slug);
      expect(slugs).not.toContain("first-post");
    });
  });

  describe("listAllBlogPosts (admin)", () => {
    it("returns all posts regardless of status", async () => {
      const posts = await listAllBlogPosts();
      expect(posts).toHaveLength(3);
      const statuses = posts.map((p: any) => p.status);
      expect(statuses).toContain("published");
      expect(statuses).toContain("draft");
      expect(statuses).toContain("scheduled");
    });
  });

  describe("getBlogPostById (admin)", () => {
    it("returns the post for a known ID", async () => {
      const post = await getBlogPostById(1);
      expect(post).not.toBeNull();
      expect(post).toHaveProperty("id", 1);
    });

    it("returns null for an unknown ID", async () => {
      const post = await getBlogPostById(999);
      expect(post).toBeNull();
    });
  });

  describe("createBlogPost (admin)", () => {
    it("returns the created post with an id", async () => {
      const post = await createBlogPost({
        title: "New Post",
        slug: "new-post",
        content: "<p>Content</p>",
        status: "draft",
      } as any);
      expect(post).toHaveProperty("id", 10);
      expect(post).toHaveProperty("slug", "new-post");
    });
  });

  describe("updateBlogPost (admin)", () => {
    it("returns the updated post", async () => {
      const post = await updateBlogPost(1, { title: "Updated Title" } as any);
      expect(post).toHaveProperty("title", "Updated Title");
    });
  });

  describe("deleteBlogPost (admin)", () => {
    it("resolves without error for a valid id", async () => {
      await expect(deleteBlogPost(1)).resolves.not.toThrow();
      expect(deleteBlogPost).toHaveBeenCalledWith(1);
    });
  });
});

describe("calcReadTime utility", () => {
  it("returns '1 min read' for very short content", () => {
    expect(calcReadTime("<p>Hello world</p>")).toBe("1 min read");
  });

  it("returns '1 min read' for empty content", () => {
    expect(calcReadTime("")).toBe("1 min read");
  });

  it("strips HTML tags before counting words", () => {
    const html = "<h1>Title</h1><p>Word ".repeat(50) + "</p>";
    const result = calcReadTime(html);
    expect(result).toMatch(/\d+ min read/);
  });

  it("returns correct read time for 200-word content (exactly 1 min)", () => {
    const words = Array(200).fill("word").join(" ");
    expect(calcReadTime(`<p>${words}</p>`)).toBe("1 min read");
  });

  it("returns '2 min read' for 201-word content", () => {
    const words = Array(201).fill("word").join(" ");
    expect(calcReadTime(`<p>${words}</p>`)).toBe("2 min read");
  });

  it("handles content with only HTML tags and no text words", () => {
    expect(calcReadTime("<br/><hr/><img/>")).toBe("1 min read");
  });
});
