import { describe, expect, it, vi, beforeEach, afterAll } from "vitest";

vi.mock("./db/blog", () => ({
  getBlogPostBySlug: vi.fn(),
}));

import { getBlogPostBySlug } from "./db/blog";
import { registerBlogSeoRoute } from "./blogSeo";

describe("registerBlogSeoRoute (development)", () => {
  const previousNodeEnv = process.env.NODE_ENV;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NODE_ENV = "development";
  });

  afterAll(() => {
    process.env.NODE_ENV = previousNodeEnv;
  });

  it("falls through to next middleware in development", async () => {
    vi.mocked(getBlogPostBySlug).mockResolvedValue({
      id: 1,
      slug: "sample-post",
      title: "Sample Post",
      excerpt: "Sample excerpt",
      content: "<p>Sample</p>",
      category: "General",
      author: "Startup Anthology",
      readTime: "1 min read",
      featuredImage: null,
      status: "published",
      publishedDate: new Date(),
      publishedAt: "April 8, 2026",
      createdAt: new Date(),
      updatedAt: new Date(),
    } as never);

    let capturedHandler: ((req: any, res: any, next: any) => unknown) | null =
      null;
    const app = {
      get: (
        _path: string,
        handler: (req: any, res: any, next: any) => unknown
      ) => {
        capturedHandler = handler;
      },
    };

    registerBlogSeoRoute(app as never);

    expect(capturedHandler).toBeTypeOf("function");

    const next = vi.fn();
    await capturedHandler!(
      { params: { slug: "sample-post" } },
      {
        status: vi.fn().mockReturnThis(),
        set: vi.fn().mockReturnThis(),
        send: vi.fn(),
      },
      next
    );

    expect(next).toHaveBeenCalledTimes(1);
  });
});
