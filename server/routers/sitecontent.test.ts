import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../db", () => ({
  getDb: vi.fn(),
}));

vi.mock("../../drizzle/schema", () => ({
  siteContent: { page: "page", key: "key", value: "value" },
}));

import { getDb } from "../db";

describe("siteContentRouter.getByPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns key-value map for rows matching the given page", async () => {
    const mockRows = [
      { key: "home.hero.headline", value: "Custom headline" },
      { key: "home.hero.subheadline", value: "Custom sub" },
    ];
    const mockDb = {
      select: vi.fn().mockReturnThis(),
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockResolvedValue(mockRows),
    };
    vi.mocked(getDb).mockResolvedValue(mockDb as never);

    const { siteContentRouter } = await import("./sitecontent.router");
    const caller = siteContentRouter.createCaller({} as never);
    const result = await caller.getByPage({ page: "home" });

    expect(result).toEqual({
      "home.hero.headline": "Custom headline",
      "home.hero.subheadline": "Custom sub",
    });
    expect(mockDb.where).toHaveBeenCalledTimes(1);
  });

  it("returns empty object when DB is unavailable", async () => {
    vi.mocked(getDb).mockResolvedValue(null as never);

    const { siteContentRouter } = await import("./sitecontent.router");
    const caller = siteContentRouter.createCaller({} as never);
    const result = await caller.getByPage({ page: "home" });

    expect(result).toEqual({});
  });

  it("returns empty object when DB query throws", async () => {
    const mockDb = {
      select: vi.fn().mockReturnThis(),
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockRejectedValue(new Error("db error")),
    };
    vi.mocked(getDb).mockResolvedValue(mockDb as never);

    const { siteContentRouter } = await import("./sitecontent.router");
    const caller = siteContentRouter.createCaller({} as never);
    const result = await caller.getByPage({ page: "home" });

    expect(result).toEqual({});
  });
});
