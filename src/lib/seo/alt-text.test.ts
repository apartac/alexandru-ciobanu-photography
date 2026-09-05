import { describe, expect, it } from "vitest";
import { buildArticleImageAlt, buildGalleryImageAlt } from "./alt-text";

const GALLERY = {
  title: { ro: "Ana & Ștefan", en: "Ana & Stefan" },
  category: { ro: "Nuntă", en: "Wedding" },
  location: "Săbăoani",
};

describe("buildGalleryImageAlt", () => {
  it("composes title · category · location without an index", () => {
    expect(buildGalleryImageAlt(GALLERY, "ro")).toBe("Ana & Ștefan · Nuntă · Săbăoani");
  });

  it("uses the English fields when lang is en", () => {
    expect(buildGalleryImageAlt(GALLERY, "en")).toBe("Ana & Stefan · Wedding · Săbăoani");
  });

  it("appends a 1-based photo index when given", () => {
    expect(buildGalleryImageAlt(GALLERY, "ro", 0)).toBe("Ana & Ștefan · Nuntă · Săbăoani — fotografia 1");
    expect(buildGalleryImageAlt(GALLERY, "ro", 4)).toBe("Ana & Ștefan · Nuntă · Săbăoani — fotografia 5");
  });
});

describe("buildArticleImageAlt", () => {
  it("returns the article title as-is", () => {
    expect(buildArticleImageAlt({ title: "Top locații pentru ședințe foto" })).toBe(
      "Top locații pentru ședințe foto",
    );
  });
});
