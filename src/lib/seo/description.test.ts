import { describe, expect, it } from "vitest";
import { buildArticleMetaDescription, buildGalleryMetaDescription } from "./description";

describe("buildGalleryMetaDescription", () => {
  it("composes category · location — suffix in Romanian", () => {
    const gallery = { category: { ro: "Nuntă", en: "Wedding" }, location: "Tămășeni" };
    expect(buildGalleryMetaDescription(gallery, "ro", "fotografii oneste.")).toBe(
      "Nuntă · Tămășeni — fotografii oneste.",
    );
  });

  it("uses the English category when lang is en", () => {
    const gallery = { category: { ro: "Nuntă", en: "Wedding" }, location: "Tămășeni" };
    expect(buildGalleryMetaDescription(gallery, "en", "honest photographs.")).toBe(
      "Wedding · Tămășeni — honest photographs.",
    );
  });
});

describe("buildArticleMetaDescription", () => {
  it("returns the excerpt unchanged when already under the limit", () => {
    const excerpt = "Un excerpt scurt.";
    expect(buildArticleMetaDescription(excerpt)).toBe(excerpt);
  });

  it("returns the excerpt unchanged when exactly at the limit", () => {
    const excerpt = "a".repeat(155);
    expect(buildArticleMetaDescription(excerpt)).toBe(excerpt);
  });

  it("truncates on a word boundary and appends an ellipsis when over the limit", () => {
    const excerpt =
      "Roman și împrejurimile sale oferă o varietate de locații ideale pentru realizarea unor ședințe foto memorabile care rămân în amintirea tuturor participanților ani la rândul.";
    const result = buildArticleMetaDescription(excerpt);
    expect(result.length).toBeLessThanOrEqual(156);
    expect(result.endsWith("…")).toBe(true);
    expect(result).not.toMatch(/\s…$/);
    expect(excerpt.startsWith(result.slice(0, -1))).toBe(true);
  });

  it("respects a custom maxLength", () => {
    const excerpt = "Un excerpt cu mai multe cuvinte decât ar încăpea într-un spațiu mic.";
    const result = buildArticleMetaDescription(excerpt, 20);
    expect(result.length).toBeLessThanOrEqual(21);
    expect(result.endsWith("…")).toBe(true);
  });
});
