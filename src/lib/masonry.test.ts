import { describe, expect, it } from "vitest";
import { getHeightVariant } from "./masonry";

describe("getHeightVariant", () => {
  it("returns the expected 8-item repeating pattern", () => {
    const expected = ["base", "short", "base", "tall", "base", "base", "short", "tall"];
    for (let i = 0; i < expected.length; i++) {
      expect(getHeightVariant(i)).toBe(expected[i]);
    }
  });

  it("wraps around after the pattern length", () => {
    expect(getHeightVariant(0)).toBe(getHeightVariant(8));
    expect(getHeightVariant(3)).toBe(getHeightVariant(11));
    expect(getHeightVariant(23)).toBe(getHeightVariant(15));
  });

  it("only ever returns a valid variant", () => {
    const valid = new Set(["short", "base", "tall"]);
    for (let i = 0; i < 50; i++) {
      expect(valid.has(getHeightVariant(i))).toBe(true);
    }
  });
});
