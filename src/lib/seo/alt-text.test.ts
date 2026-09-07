import { describe, expect, it } from "vitest";
import { buildArticleImageAlt, buildGalleryImageAlt } from "./alt-text";

const GALLERY = {
  title: "Ana & Ștefan",
  category: "Nuntă",
  location: "Săbăoani",
};

describe("buildGalleryImageAlt", () => {
  it("composes title · category · location without an index", () => {
    expect(buildGalleryImageAlt(GALLERY)).toBe("Ana & Ștefan · Nuntă · Săbăoani");
  });

  it("appends a 1-based photo index when given", () => {
    expect(buildGalleryImageAlt(GALLERY, 0)).toBe("Ana & Ștefan · Nuntă · Săbăoani — fotografia 1");
    expect(buildGalleryImageAlt(GALLERY, 4)).toBe("Ana & Ștefan · Nuntă · Săbăoani — fotografia 5");
  });
});

describe("buildArticleImageAlt", () => {
  it("returns the article title as-is", () => {
    expect(buildArticleImageAlt({ title: "Top locații pentru ședințe foto" })).toBe(
      "Top locații pentru ședințe foto",
    );
  });
});
