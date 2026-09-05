import { describe, expect, it } from "vitest";
import { GallerySchema } from "./gallery";

const VALID = {
  titleRo: "Ana & Ștefan",
  titleEn: "Ana & Ștefan",
  categoryRo: "Nuntă",
  categoryEn: "Wedding",
  location: "Săbăoani",
};

describe("GallerySchema", () => {
  it("accepts a fully valid submission", () => {
    expect(GallerySchema.safeParse(VALID).success).toBe(true);
  });

  it("rejects when the English title is missing", () => {
    expect(GallerySchema.safeParse({ ...VALID, titleEn: "" }).success).toBe(false);
  });

  it("rejects when the location is whitespace-only", () => {
    expect(GallerySchema.safeParse({ ...VALID, location: "   " }).success).toBe(false);
  });

  it("rejects a missing category field", () => {
    const withoutCategory: Partial<typeof VALID> = { ...VALID };
    delete withoutCategory.categoryRo;
    expect(GallerySchema.safeParse(withoutCategory).success).toBe(false);
  });

  it("trims surrounding whitespace", () => {
    const parsed = GallerySchema.safeParse({ ...VALID, location: "  Săbăoani  " });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.location).toBe("Săbăoani");
  });

  it("allows the Romanian and English titles to be identical (common for proper nouns/couple names)", () => {
    expect(GallerySchema.safeParse({ ...VALID, titleEn: VALID.titleRo }).success).toBe(true);
  });

  it("rejects a numeric value for a text field", () => {
    expect(GallerySchema.safeParse({ ...VALID, location: 123 }).success).toBe(false);
  });
});
