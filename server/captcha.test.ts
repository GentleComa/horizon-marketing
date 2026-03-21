import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("axios", () => ({
  default: {
    post: vi.fn(),
  },
}));

import axios from "axios";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
      cookies: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("hCaptcha verification", () => {
  beforeEach(() => {
    vi.mocked(axios.post).mockReset();
  });

  it("returns BAD_REQUEST for rejected PDF download captcha tokens", async () => {
    vi.mocked(axios.post).mockResolvedValue({
      status: 200,
      data: {
        success: false,
        "error-codes": ["invalid-input-response"],
      },
    });

    const caller = appRouter.createCaller(createPublicContext());

    await expect(
      caller.pdf.requestDownload({
        email: "founder@example.com",
        name: "Test Founder",
        company: "Acme",
        captchaToken: "invalid-test-token",
      })
    ).rejects.toMatchObject({
      code: "BAD_REQUEST",
      message: "CAPTCHA verification failed. Please try again.",
    });

    expect(vi.mocked(axios.post)).toHaveBeenCalledWith(
      "https://api.hcaptcha.com/siteverify",
      expect.any(URLSearchParams),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    const requestBody = vi.mocked(axios.post).mock.calls[0]?.[1];
    expect(requestBody).toBeInstanceOf(URLSearchParams);
    expect((requestBody as URLSearchParams).get("response")).toBe(
      "invalid-test-token"
    );
  });

  it("returns INTERNAL_SERVER_ERROR when captcha verification is unreachable", async () => {
    vi.mocked(axios.post).mockRejectedValue(
      new Error("getaddrinfo ENOTFOUND api.hcaptcha.com")
    );

    const caller = appRouter.createCaller(createPublicContext());

    await expect(
      caller.analytics.submitContactForm({
        name: "Test Founder",
        email: "founder@example.com",
        message: "Please schedule a demo.",
        topic: "demo_request",
        captchaToken: "invalid-test-token",
      })
    ).rejects.toMatchObject({
      code: "INTERNAL_SERVER_ERROR",
      message: "Failed to verify CAPTCHA.",
    });
  });
});
