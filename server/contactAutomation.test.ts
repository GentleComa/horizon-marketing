import { describe, it, expect } from "vitest";
import { scoreContact, getAutoReplyContent } from "./leadScoring";

describe("Lead Scoring Engine", () => {
  it("should score a high-value demo request from enterprise domain highly", () => {
    const result = scoreContact({
      email: "john@google.com",
      name: "John Smith",
      message:
        "I'd like to schedule a demo for our team. We're looking to implement a financial modeling solution for our startup division. Our budget is approved and we need to deploy within the next quarter.",
      topic: "demo_request",
      company: "Google",
      phone: "+1 555-123-4567",
    });

    expect(result.score).toBeGreaterThanOrEqual(70);
    expect(result.priority).toBe("urgent");
    expect(result.signals.length).toBeGreaterThan(0);
  });

  it("should score a low-value generic message from free email lower", () => {
    const result = scoreContact({
      email: "user@gmail.com",
      name: "Test User",
      message: "Hi there",
      topic: "other",
    });

    expect(result.score).toBeLessThanOrEqual(30);
    expect(["low", "medium"]).toContain(result.priority);
  });

  it("should score business domain higher than free email", () => {
    const businessResult = scoreContact({
      email: "ceo@acmecorp.com",
      name: "Jane Doe",
      message: "Interested in learning more about your platform.",
      topic: "pricing_question",
    });

    const freeResult = scoreContact({
      email: "jane@gmail.com",
      name: "Jane Doe",
      message: "Interested in learning more about your platform.",
      topic: "pricing_question",
    });

    expect(businessResult.score).toBeGreaterThan(freeResult.score);
  });

  it("should give higher score when company and phone are provided", () => {
    const withDetails = scoreContact({
      email: "test@example.com",
      name: "Test User",
      message: "I need a demo for my team.",
      topic: "demo_request",
      company: "Acme Corp",
      phone: "+1 555-000-0000",
    });

    const withoutDetails = scoreContact({
      email: "test@example.com",
      name: "Test User",
      message: "I need a demo for my team.",
      topic: "demo_request",
    });

    expect(withDetails.score).toBeGreaterThan(withoutDetails.score);
  });

  it("should detect high-intent keywords", () => {
    const result = scoreContact({
      email: "buyer@company.com",
      name: "Buyer",
      message:
        "We want to purchase a subscription and integrate it with our existing tools. Can you provide a quote for our enterprise team?",
      topic: "pricing_question",
    });

    expect(result.signals.some(s => s.includes("High-intent keywords"))).toBe(
      true
    );
    expect(result.score).toBeGreaterThanOrEqual(40);
  });

  it("should cap score at 100", () => {
    const result = scoreContact({
      email: "vip@google.com",
      name: "VIP Executive",
      message:
        "We need to purchase and deploy a financial modeling platform immediately. Our budget is $100k and we want to implement, integrate, and onboard our entire team of 500 people within the next month. Please provide a detailed proposal and quote.",
      topic: "demo_request",
      company: "Google Cloud Division",
      phone: "+1 555-999-9999",
    });

    expect(result.score).toBeLessThanOrEqual(100);
  });
});

describe("Auto-Reply Content", () => {
  it("should generate demo request reply", () => {
    const reply = getAutoReplyContent("demo_request", "John Smith");
    expect(reply.subject).toContain("Demo");
    expect(reply.body).toContain("John");
    expect(reply.body).toContain("demo");
  });

  it("should generate pricing reply", () => {
    const reply = getAutoReplyContent("pricing_question", "Jane Doe");
    expect(reply.subject).toContain("Pricing");
    expect(reply.body).toContain("Jane");
    expect(reply.body).toContain("Free");
    expect(reply.body).toContain("Pro");
  });

  it("should generate partnership reply", () => {
    const reply = getAutoReplyContent("partnership", "Alex Partner");
    expect(reply.subject).toContain("Partnership");
    expect(reply.body).toContain("Alex");
  });

  it("should fall back to generic reply for unknown topic", () => {
    const reply = getAutoReplyContent("unknown_topic", "Unknown User");
    expect(reply.subject).toContain("Startup Anthology");
    expect(reply.body).toContain("Unknown");
  });

  it("should handle single-word names", () => {
    const reply = getAutoReplyContent("support", "Madonna");
    expect(reply.body).toContain("Madonna");
  });
});
