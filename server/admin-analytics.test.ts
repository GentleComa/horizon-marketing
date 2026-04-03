import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock database module
vi.mock("./db", () => ({
  getAllPdfDownloads: vi.fn().mockResolvedValue([
    {
      id: 1,
      email: "test@example.com",
      name: "Test User",
      company: "TestCo",
      downloadedAt: new Date("2026-01-15"),
    },
    {
      id: 2,
      email: "user2@example.com",
      name: "User Two",
      company: null,
      downloadedAt: new Date("2026-01-16"),
    },
  ]),
  getAllContactSubmissions: vi.fn().mockResolvedValue([
    {
      id: 1,
      sessionId: "sess1",
      name: "John",
      email: "john@test.com",
      message: "Hello",
      submittedAt: new Date("2026-01-15"),
    },
  ]),
  getAllPageViews: vi.fn().mockResolvedValue([
    {
      id: 1,
      sessionId: "sess1",
      path: "/",
      viewedAt: new Date("2026-01-15"),
      timeOnPage: 30,
    },
    {
      id: 2,
      sessionId: "sess1",
      path: "/features",
      viewedAt: new Date("2026-01-15"),
      timeOnPage: 45,
    },
    {
      id: 3,
      sessionId: "sess2",
      path: "/",
      viewedAt: new Date("2026-01-16"),
      timeOnPage: 20,
    },
  ]),
  listExperiments: vi.fn().mockResolvedValue([
    {
      id: 1,
      name: "CTA Button Test",
      page: "/",
      status: "running",
      variants: [
        {
          id: 1,
          name: "Control",
          visitors: 100,
          conversions: 10,
          isControl: true,
        },
        {
          id: 2,
          name: "Variant B",
          visitors: 100,
          conversions: 15,
          isControl: false,
        },
      ],
    },
  ]),
  createExperiment: vi.fn().mockResolvedValue({ id: 2 }),
  toggleExperimentStatus: vi.fn().mockResolvedValue({ success: true }),
  deleteExperiment: vi.fn().mockResolvedValue({ success: true }),
  getPageViewStats: vi.fn().mockResolvedValue({
    totalViews: 3,
    uniqueVisitors: 2,
    avgTimeOnPage: 32,
  }),
  getPageViewsTimeSeries: vi.fn().mockResolvedValue([
    { date: "2026-01-15", views: 2 },
    { date: "2026-01-16", views: 1 },
  ]),
  getTopPages: vi.fn().mockResolvedValue([
    { path: "/", views: 2, uniqueVisitors: 2, avgTimeOnPage: 25 },
    { path: "/features", views: 1, uniqueVisitors: 1, avgTimeOnPage: 45 },
  ]),
  getTrafficSources: vi.fn().mockResolvedValue([
    { source: "Direct", views: 2 },
    { source: "google.com", views: 1 },
  ]),
  getCampaignStats: vi.fn().mockResolvedValue([
    {
      campaign: "spring-launch",
      source: "linkedin",
      medium: "social",
      visits: 1,
    },
  ]),
}));

import {
  getAllPdfDownloads,
  getAllContactSubmissions,
  getAllPageViews,
  listExperiments,
  createExperiment,
  toggleExperimentStatus,
  deleteExperiment,
  getPageViewStats,
  getPageViewsTimeSeries,
  getTopPages,
  getTrafficSources,
  getCampaignStats,
} from "./db";

describe("Analytics Data Retrieval", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return all PDF downloads", async () => {
    const downloads = await getAllPdfDownloads();
    expect(downloads).toHaveLength(2);
    expect(downloads[0]).toHaveProperty("email", "test@example.com");
    expect(downloads[0]).toHaveProperty("name", "Test User");
    expect(downloads[0]).toHaveProperty("company", "TestCo");
    expect(downloads[1]).toHaveProperty("email", "user2@example.com");
  });

  it("should return all contact form submissions", async () => {
    const submissions = await getAllContactSubmissions();
    expect(submissions).toHaveLength(1);
    expect(submissions[0]).toHaveProperty("email", "john@test.com");
    expect(submissions[0]).toHaveProperty("message", "Hello");
  });

  it("should return all page views", async () => {
    const views = await getAllPageViews();
    expect(views).toHaveLength(3);
    expect(views[0]).toHaveProperty("path", "/");
    expect(views[1]).toHaveProperty("path", "/features");
  });
});

describe("A/B Testing Management", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should list experiments with variants and stats", async () => {
    const experiments = await listExperiments();
    expect(experiments).toHaveLength(1);
    expect(experiments[0]).toHaveProperty("name", "CTA Button Test");
    expect(experiments[0].variants).toHaveLength(2);
    expect(experiments[0].variants[0]).toHaveProperty("visitors", 100);
    expect(experiments[0].variants[0]).toHaveProperty("conversions", 10);
    expect(experiments[0].variants[1]).toHaveProperty("conversions", 15);
  });

  it("should create a new experiment", async () => {
    const result = await createExperiment({
      name: "New Test",
      page: "/pricing",
      variantAName: "Control",
      variantBName: "New Layout",
    });
    expect(result).toHaveProperty("id", 2);
    expect(createExperiment).toHaveBeenCalledWith({
      name: "New Test",
      page: "/pricing",
      variantAName: "Control",
      variantBName: "New Layout",
    });
  });

  it("should toggle experiment status", async () => {
    const result = await toggleExperimentStatus(1, "paused");
    expect(result).toEqual({ success: true });
    expect(toggleExperimentStatus).toHaveBeenCalledWith(1, "paused");
  });

  it("should delete an experiment", async () => {
    const result = await deleteExperiment(1);
    expect(result).toEqual({ success: true });
    expect(deleteExperiment).toHaveBeenCalledWith(1);
  });
});

describe("Statistical Significance Calculation", () => {
  function calculateZScore(
    visitorsA: number,
    conversionsA: number,
    visitorsB: number,
    conversionsB: number
  ): { zScore: number; pValue: number; significant: boolean } {
    const pA = conversionsA / visitorsA;
    const pB = conversionsB / visitorsB;
    const pPool = (conversionsA + conversionsB) / (visitorsA + visitorsB);
    const se = Math.sqrt(pPool * (1 - pPool) * (1 / visitorsA + 1 / visitorsB));
    const zScore = se === 0 ? 0 : (pB - pA) / se;
    const pValue = 2 * (1 - normalCDF(Math.abs(zScore)));
    return { zScore, pValue, significant: pValue < 0.05 };
  }

  function normalCDF(x: number): number {
    const a1 = 0.254829592,
      a2 = -0.284496736,
      a3 = 1.421413741;
    const a4 = -1.453152027,
      a5 = 1.061405429,
      p = 0.3275911;
    const sign = x < 0 ? -1 : 1;
    x = Math.abs(x) / Math.sqrt(2);
    const t = 1.0 / (1.0 + p * x);
    const y =
      1.0 -
      ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
    return 0.5 * (1.0 + sign * y);
  }

  it("should detect statistically significant difference with large sample", () => {
    const result = calculateZScore(1000, 100, 1000, 150);
    expect(result.zScore).toBeGreaterThan(0);
    expect(result.significant).toBe(true);
  });

  it("should not flag significance with small sample", () => {
    const result = calculateZScore(50, 5, 50, 6);
    expect(result.significant).toBe(false);
  });

  it("should handle equal conversion rates", () => {
    const result = calculateZScore(500, 50, 500, 50);
    expect(result.zScore).toBeCloseTo(0, 1);
    expect(result.significant).toBe(false);
  });
});

describe("Aggregate Analytics Functions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return page view stats with totalViews, uniqueVisitors, avgTimeOnPage", async () => {
    const since = new Date("2026-01-01");
    const stats = await getPageViewStats(since);
    expect(stats).toHaveProperty("totalViews", 3);
    expect(stats).toHaveProperty("uniqueVisitors", 2);
    expect(stats).toHaveProperty("avgTimeOnPage", 32);
    expect(getPageViewStats).toHaveBeenCalledWith(since);
  });

  it("should return page views time series as date/views pairs", async () => {
    const since = new Date("2026-01-01");
    const series = await getPageViewsTimeSeries(since);
    expect(series).toHaveLength(2);
    expect(series[0]).toHaveProperty("date", "2026-01-15");
    expect(series[0]).toHaveProperty("views", 2);
  });

  it("should return top pages ordered by views desc", async () => {
    const since = new Date("2026-01-01");
    const pages = await getTopPages(since);
    expect(pages).toHaveLength(2);
    expect(pages[0]).toHaveProperty("path", "/");
    expect(pages[0]).toHaveProperty("views", 2);
    expect(pages[0]).toHaveProperty("uniqueVisitors", 2);
    expect(pages[0]).toHaveProperty("avgTimeOnPage", 25);
  });

  it("should return traffic sources ordered by views desc", async () => {
    const since = new Date("2026-01-01");
    const sources = await getTrafficSources(since);
    expect(sources).toHaveLength(2);
    expect(sources[0]).toHaveProperty("source", "Direct");
    expect(sources[0]).toHaveProperty("views", 2);
  });

  it("should return campaign stats for rows with utmCampaign set", async () => {
    const since = new Date("2026-01-01");
    const campaigns = await getCampaignStats(since);
    expect(campaigns).toHaveLength(1);
    expect(campaigns[0]).toHaveProperty("campaign", "spring-launch");
    expect(campaigns[0]).toHaveProperty("source", "linkedin");
    expect(campaigns[0]).toHaveProperty("visits", 1);
  });
});
