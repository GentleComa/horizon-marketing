import { describe, expect, it } from "vitest";
import {
  buildPrerenderRouteSet,
  extractBlogRoutesFromHtml,
  routeToOutputFile,
} from "../scripts/prerender-utils";

describe("prerender utils", () => {
  describe("extractBlogRoutesFromHtml", () => {
    it("extracts unique blog post routes from links", () => {
      const html = `
        <a href="/blog/alpha">A</a>
        <a href="/blog/beta">B</a>
        <a href="/blog/alpha">A2</a>
        <a href="/blog">Blog index</a>
      `;
      expect(extractBlogRoutesFromHtml(html, 10)).toEqual([
        "/blog/alpha",
        "/blog/beta",
      ]);
    });

    it("respects the limit", () => {
      const html = `
        <a href="/blog/one">1</a>
        <a href="/blog/two">2</a>
        <a href="/blog/three">3</a>
      `;
      expect(extractBlogRoutesFromHtml(html, 2)).toEqual([
        "/blog/one",
        "/blog/two",
      ]);
    });
  });

  describe("buildPrerenderRouteSet", () => {
    it("returns normalized unique routes", () => {
      const routes = buildPrerenderRouteSet(
        ["/", "/pricing", "/pricing/"],
        ["/blog/post-a", "/blog/post-a", "blog/post-b"]
      );
      expect(routes).toEqual(["/", "/pricing", "/blog/post-a", "/blog/post-b"]);
    });
  });

  describe("routeToOutputFile", () => {
    it("maps root to dist/public/index.html", () => {
      expect(routeToOutputFile("dist/public", "/")).toBe(
        "dist/public/index.html"
      );
    });

    it("maps nested route to dist/public/<route>/index.html", () => {
      expect(routeToOutputFile("dist/public", "/blog/post-a")).toBe(
        "dist/public/blog/post-a/index.html"
      );
    });
  });
});
