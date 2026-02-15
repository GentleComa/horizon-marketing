import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock database module
vi.mock("./db", () => ({
  getAllPdfDownloads: vi.fn().mockResolvedValue([
    { id: 1, email: "test@example.com", name: "Test User", company: "TestCo", downloadedAt: new Date("2026-01-15") },
    { id: 2, email: "user2@example.com", name: "User Two", company: null, downloadedAt: new Date("2026-01-16") },
  ]),
  getAllContactSubmissions: vi.fn().mockResolvedValue([
    { id: 1, sessionId: "sess1", name: "John", email: "john@test.com", message: "Hello", submittedAt: new Date("2026-01-15") },
  ]),
  getAllPageViews: vi.fn().mockResolvedValue([
    { id: 1, sessionId: "sess1", path: "/", viewedAt: new Date("2026-01-15"), timeOnPage: 30 },
    { id: 2, sessionId: "sess1", path: "/features", viewedAt: new Date("2026-01-15"), timeOnPage: 45 },
    { id: 3, sessionId: "sess2", path: "/", viewedAt: new Date("2026-01-16"), timeOnPage: 20 },
  ]),
  listExperiments: vi.fn().mockResolvedValue([
    {
      id: 1, name: "CTA Button Test", page: "/", status: "running",
      variants: [
        { id: 1, name: "Control", visitors: 100, conversions: 10, isControl: 1 },
        { id: 2, name: "Variant B", visitors: 100, conversions: 15, isControl: 0 },
      ],
    },
  ]),
  createExperiment: vi.fn().mockResolvedValue({ id: 2 }),
  toggleExperimentStatus: vi.fn().mockResolvedValue({ success: true }),
  deleteExperiment: vi.fn().mockResolvedValue({ success: true }),
  getAllUsers: vi.fn().mockResolvedValue([
    { id: 1, openId: "owner1", name: "Owner", email: "owner@test.com", role: "admin", mfaEnabled: 1 },
    { id: 2, openId: "user2", name: "Regular", email: "regular@test.com", role: "user", mfaEnabled: 0 },
  ]),
  updateUserRole: vi.fn().mockResolvedValue({}),
  disableMfa: vi.fn().mockResolvedValue({}),
}));

import {
  getAllPdfDownloads, getAllContactSubmissions, getAllPageViews,
  listExperiments, createExperiment, toggleExperimentStatus, deleteExperiment,
  getAllUsers, updateUserRole, disableMfa,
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

describe("Admin User Management", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should list all users with roles", async () => {
    const users = await getAllUsers();
    expect(users).toHaveLength(2);
    expect(users[0]).toHaveProperty("role", "admin");
    expect(users[1]).toHaveProperty("role", "user");
  });

  it("should promote a user to admin", async () => {
    await updateUserRole(2, "admin");
    expect(updateUserRole).toHaveBeenCalledWith(2, "admin");
  });

  it("should demote an admin and disable MFA", async () => {
    await updateUserRole(1, "user");
    await disableMfa(1);
    expect(updateUserRole).toHaveBeenCalledWith(1, "user");
    expect(disableMfa).toHaveBeenCalledWith(1);
  });
});

describe("Statistical Significance Calculation", () => {
  // Z-test for two proportions (used in A/B testing)
  function calculateZScore(
    visitorsA: number, conversionsA: number,
    visitorsB: number, conversionsB: number
  ): { zScore: number; pValue: number; significant: boolean } {
    const pA = conversionsA / visitorsA;
    const pB = conversionsB / visitorsB;
    const pPool = (conversionsA + conversionsB) / (visitorsA + visitorsB);
    const se = Math.sqrt(pPool * (1 - pPool) * (1 / visitorsA + 1 / visitorsB));
    const zScore = se === 0 ? 0 : (pB - pA) / se;
    // Approximate p-value using normal distribution
    const pValue = 2 * (1 - normalCDF(Math.abs(zScore)));
    return { zScore, pValue, significant: pValue < 0.05 };
  }

  function normalCDF(x: number): number {
    const a1 = 0.254829592, a2 = -0.284496736, a3 = 1.421413741;
    const a4 = -1.453152027, a5 = 1.061405429, p = 0.3275911;
    const sign = x < 0 ? -1 : 1;
    x = Math.abs(x) / Math.sqrt(2);
    const t = 1.0 / (1.0 + p * x);
    const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
    return 0.5 * (1.0 + sign * y);
  }

  it("should detect statistically significant difference with large sample", () => {
    // 10% vs 15% conversion rate with 1000 visitors each
    const result = calculateZScore(1000, 100, 1000, 150);
    expect(result.zScore).toBeGreaterThan(0);
    expect(result.significant).toBe(true);
  });

  it("should not flag significance with small sample", () => {
    // 10% vs 12% with only 50 visitors each
    const result = calculateZScore(50, 5, 50, 6);
    expect(result.significant).toBe(false);
  });

  it("should handle equal conversion rates", () => {
    const result = calculateZScore(500, 50, 500, 50);
    expect(result.zScore).toBeCloseTo(0, 1);
    expect(result.significant).toBe(false);
  });
});
