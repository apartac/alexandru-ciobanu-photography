import { describe, expect, it } from "vitest";
import { GallerySchema } from "./gallery";

const VALID = {
  title: "Ana & Ștefan",
  category: "Nuntă",
  location: "Săbăoani",
};

describe("GallerySchema", () => {
  it("accepts a fully valid submission", () => {
    expect(GallerySchema.safeParse(VALID).success).toBe(true);
  });

  it("rejects when the title is missing", () => {
    expect(GallerySchema.safeParse({ ...VALID, title: "" }).success).toBe(false);
  });

  it("rejects when the location is whitespace-only", () => {
    expect(GallerySchema.safeParse({ ...VALID, location: "   " }).success).toBe(false);
  });

  it("rejects a missing category field", () => {
    const withoutCategory: Partial<typeof VALID> = { ...VALID };
    delete withoutCategory.category;
    expect(GallerySchema.safeParse(withoutCategory).success).toBe(false);
  });

  it("trims surrounding whitespace", () => {
    const parsed = GallerySchema.safeParse({ ...VALID, location: "  Săbăoani  " });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.location).toBe("Săbăoani");
  });

  it("rejects a numeric value for a text field", () => {
    expect(GallerySchema.safeParse({ ...VALID, location: 123 }).success).toBe(false);
  });
});
