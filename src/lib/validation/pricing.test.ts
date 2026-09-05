import { describe, expect, it } from "vitest";
import { PricingPackageSchema, parseFeaturesText } from "./pricing";

const VALID = {
  category: "foto" as const,
  name: "Pachetul Foto Top",
  description: "Cel mai vandut pachet foto.",
  featuresText: "Un fotograf\nFotografii nelimitat",
  price: "1.500 €",
};

describe("PricingPackageSchema", () => {
  it("accepts a fully valid submission", () => {
    expect(PricingPackageSchema.safeParse(VALID).success).toBe(true);
  });

  it("accepts both valid category values", () => {
    expect(PricingPackageSchema.safeParse(VALID).success).toBe(true);
    expect(
      PricingPackageSchema.safeParse({ ...VALID, category: "foto-video" }).success,
    ).toBe(true);
  });

  it("rejects an invalid category", () => {
    expect(PricingPackageSchema.safeParse({ ...VALID, category: "video" }).success).toBe(
      false,
    );
  });

  it("rejects an empty name", () => {
    expect(PricingPackageSchema.safeParse({ ...VALID, name: "" }).success).toBe(false);
  });

  it("allows an empty price (shown only when showPrice is toggled on)", () => {
    expect(PricingPackageSchema.safeParse({ ...VALID, price: "" }).success).toBe(true);
  });

  it("category matching is case-sensitive ('Foto' is not 'foto')", () => {
    expect(PricingPackageSchema.safeParse({ ...VALID, category: "Foto" }).success).toBe(false);
  });

  it("rejects a whitespace-only featuresText", () => {
    expect(PricingPackageSchema.safeParse({ ...VALID, featuresText: "   \n  " }).success).toBe(
      false,
    );
  });
});

describe("parseFeaturesText", () => {
  it("splits one feature per line", () => {
    expect(parseFeaturesText("Un fotograf\nUn videograf\nGalerie on-line")).toEqual([
      "Un fotograf",
      "Un videograf",
      "Galerie on-line",
    ]);
  });

  it("trims each line and drops blank lines", () => {
    expect(parseFeaturesText("  Un fotograf  \n\n  \nGalerie on-line")).toEqual([
      "Un fotograf",
      "Galerie on-line",
    ]);
  });

  it("returns an empty array for blank input", () => {
    expect(parseFeaturesText("   \n  \n")).toEqual([]);
  });

  it("does not deduplicate repeated lines", () => {
    expect(parseFeaturesText("Un fotograf\nUn fotograf")).toEqual([
      "Un fotograf",
      "Un fotograf",
    ]);
  });

  it("handles Windows-style CRLF line endings", () => {
    expect(parseFeaturesText("Un fotograf\r\nGalerie on-line")).toEqual([
      "Un fotograf",
      "Galerie on-line",
    ]);
  });

  it("returns a single feature for input with no newlines", () => {
    expect(parseFeaturesText("Un singur element")).toEqual(["Un singur element"]);
  });
});
