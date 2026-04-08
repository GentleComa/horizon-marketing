import { describe, expect, it } from "vitest";
import {
  getFeaturedImagePosition,
  toEmbeddableFeaturedImageUrl,
} from "../client/src/lib/imageUrl";

describe("toEmbeddableFeaturedImageUrl", () => {
  it("preserves frame position metadata for embeddable URLs", () => {
    const original =
      "https://drive.google.com/file/d/abc123/view?usp=sharing#sa-pos=17,83";
    const embeddable = toEmbeddableFeaturedImageUrl(original);

    expect(getFeaturedImagePosition(embeddable)).toEqual({ x: 17, y: 83 });
  });
});
