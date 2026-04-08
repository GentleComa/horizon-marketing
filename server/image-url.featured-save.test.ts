import { describe, expect, it } from "vitest";
import { normalizeFeaturedImageForSave } from "../client/src/lib/imageUrl";

describe("normalizeFeaturedImageForSave", () => {
  it("returns null when image url is empty", () => {
    expect(normalizeFeaturedImageForSave("")).toBeNull();
    expect(normalizeFeaturedImageForSave("   ")).toBeNull();
  });

  it("returns embeddable url with frame position when image url is set", () => {
    const result = normalizeFeaturedImageForSave(
      "https://drive.google.com/file/d/abc123/view#sa-pos=10,90"
    );

    expect(result).toContain("lh3.googleusercontent.com");
    expect(result).toContain("#sa-pos=10%2C90");
  });
});
