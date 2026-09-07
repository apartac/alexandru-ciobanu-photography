import { describe, expect, it } from "vitest";
import { PricingCategoryMatrixSchema } from "./pricing";

const VALID = {
  category: "foto" as const,
  rows: [
    { clientId: "row-1", label: "Un fotograf" },
    { clientId: "row-2", label: "Fotografii nelimitat" },
  ],
  packages: [
    {
      clientId: "pkg-1",
      name: "Pachetul Foto Top",
      description: "Cel mai vandut pachet foto.",
      price: "1.500 €",
      showPrice: false,
      featured: true,
      features: [
        { rowClientId: "row-1" },
        { rowClientId: "row-2", note: "minim 1300 fotografii" },
      ],
    },
  ],
};

describe("PricingCategoryMatrixSchema", () => {
  it("accepts a fully valid submission", () => {
    expect(PricingCategoryMatrixSchema.safeParse(VALID).success).toBe(true);
  });

  it("accepts both valid category values", () => {
    expect(
      PricingCategoryMatrixSchema.safeParse({ ...VALID, category: "foto-video" }).success,
    ).toBe(true);
  });

  it("rejects an invalid category", () => {
    expect(
      PricingCategoryMatrixSchema.safeParse({ ...VALID, category: "video" }).success,
    ).toBe(false);
  });

  it("accepts an empty rows/packages list (a category can be cleared out)", () => {
    expect(
      PricingCategoryMatrixSchema.safeParse({ ...VALID, rows: [], packages: [] }).success,
    ).toBe(true);
  });

  it("rejects an empty package name", () => {
    const result = PricingCategoryMatrixSchema.safeParse({
      ...VALID,
      packages: [{ ...VALID.packages[0], name: "" }],
    });
    expect(result.success).toBe(false);
  });

  it("allows an empty price (shown only when showPrice is toggled on)", () => {
    const result = PricingCategoryMatrixSchema.safeParse({
      ...VALID,
      packages: [{ ...VALID.packages[0], price: "" }],
    });
    expect(result.success).toBe(true);
  });

  it("rejects duplicate row clientIds", () => {
    const result = PricingCategoryMatrixSchema.safeParse({
      ...VALID,
      rows: [VALID.rows[0], VALID.rows[0]],
    });
    expect(result.success).toBe(false);
  });

  it("rejects duplicate package clientIds", () => {
    const result = PricingCategoryMatrixSchema.safeParse({
      ...VALID,
      packages: [VALID.packages[0], VALID.packages[0]],
    });
    expect(result.success).toBe(false);
  });

  it("rejects a package feature referencing a row that isn't in the submission", () => {
    const result = PricingCategoryMatrixSchema.safeParse({
      ...VALID,
      packages: [
        { ...VALID.packages[0], features: [{ rowClientId: "does-not-exist" }] },
      ],
    });
    expect(result.success).toBe(false);
  });

  it("allows a package with no included features at all", () => {
    const result = PricingCategoryMatrixSchema.safeParse({
      ...VALID,
      packages: [{ ...VALID.packages[0], features: [] }],
    });
    expect(result.success).toBe(true);
  });
});
