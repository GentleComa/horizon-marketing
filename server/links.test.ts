import { describe, it, expect, vi, beforeEach } from "vitest";
import express from "express";
import supertest from "supertest";

// Mock the DB layer BEFORE importing the route registrar
vi.mock("./db", () => ({
  getShortLinkBySlug: vi.fn(),
  incrementShortLinkClicks: vi.fn().mockResolvedValue(undefined),
  createShortLink: vi.fn(),
  listShortLinks: vi.fn(),
  deleteShortLink: vi.fn(),
}));

import { getShortLinkBySlug, incrementShortLinkClicks } from "./db";
import { registerLinksRoute } from "./links";

function buildApp() {
  const app = express();
  app.use(express.json());
  registerLinksRoute(app);
  return app;
}

describe("GET /go/:slug", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects 302 to the destination URL when slug is found", async () => {
    vi.mocked(getShortLinkBySlug).mockResolvedValue({
      id: 1,
      slug: "li-launch-apr",
      destination:
        "https://startupanthology.com/?utm_source=linkedin&utm_medium=social&utm_campaign=launch-2026-04",
      utmSource: "linkedin",
      utmMedium: "social",
      utmCampaign: "launch-2026-04",
      utmContent: null,
      utmTerm: null,
      clicks: 0,
      createdAt: new Date("2026-04-03"),
    });

    const res = await supertest(buildApp()).get("/go/li-launch-apr");

    expect(res.status).toBe(302);
    expect(res.headers.location).toBe(
      "https://startupanthology.com/?utm_source=linkedin&utm_medium=social&utm_campaign=launch-2026-04"
    );
    expect(getShortLinkBySlug).toHaveBeenCalledWith("li-launch-apr");
  });

  it("returns 404 when slug is not found", async () => {
    vi.mocked(getShortLinkBySlug).mockResolvedValue(null);

    const res = await supertest(buildApp()).get("/go/nonexistent");

    expect(res.status).toBe(404);
  });

  it("increments click count after redirect (fire-and-forget)", async () => {
    vi.mocked(getShortLinkBySlug).mockResolvedValue({
      id: 7,
      slug: "tw-launch-apr",
      destination:
        "https://startupanthology.com/?utm_source=twitter&utm_medium=social&utm_campaign=launch-2026-04",
      utmSource: "twitter",
      utmMedium: "social",
      utmCampaign: "launch-2026-04",
      utmContent: null,
      utmTerm: null,
      clicks: 3,
      createdAt: new Date("2026-04-03"),
    });

    await supertest(buildApp()).get("/go/tw-launch-apr");

    // Give the fire-and-forget a tick to run
    await new Promise(r => setTimeout(r, 10));
    expect(incrementShortLinkClicks).toHaveBeenCalledWith(7);
  });
});
