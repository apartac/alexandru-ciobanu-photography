import { beforeEach, describe, expect, it } from "vitest";
import { getDb } from "./get-db";
import {
  getPricingPackages,
  getAllPricingPackages,
  getPricingFeatureRows,
  replacePricingCategory,
} from "./pricing";
import type { PricingCategoryMatrixInput } from "@/lib/validation/pricing";

const FOTO_MATRIX: PricingCategoryMatrixInput = {
  category: "foto",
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

beforeEach(async () => {
  const db = await getDb();
  await db.collection("pricingPackages").deleteMany({});
  await db.collection("pricingFeatureRows").deleteMany({});
});

describe("replacePricingCategory", () => {
  it("inserts the submitted rows and packages, wiring features by real ObjectId", async () => {
    await replacePricingCategory(FOTO_MATRIX);

    const rows = await getPricingFeatureRows("foto");
    expect(rows.map((r) => r.label)).toEqual(["Un fotograf", "Fotografii nelimitat"]);

    const [pkg] = await getPricingPackages("foto");
    expect(pkg.name).toBe("Pachetul Foto Top");
    expect(pkg.features).toHaveLength(2);
    const secondRowId = rows[1]._id;
    const statusForSecondRow = pkg.features.find((f) => f.rowId.equals(secondRowId));
    expect(statusForSecondRow?.note).toBe("minim 1300 fotografii");
  });

  it("only replaces the given category, leaving the other untouched", async () => {
    await replacePricingCategory(FOTO_MATRIX);
    await replacePricingCategory({
      ...FOTO_MATRIX,
      category: "foto-video",
      packages: [{ ...FOTO_MATRIX.packages[0], name: "Pachetul Video Top" }],
    });

    expect((await getPricingPackages("foto"))[0].name).toBe("Pachetul Foto Top");
    expect((await getPricingPackages("foto-video"))[0].name).toBe("Pachetul Video Top");
  });

  it("wipes and reinserts on a second save of the same category", async () => {
    await replacePricingCategory(FOTO_MATRIX);
    await replacePricingCategory({
      ...FOTO_MATRIX,
      rows: [{ clientId: "row-1", label: "Doar un rând acum" }],
      packages: [
        {
          ...FOTO_MATRIX.packages[0],
          features: [{ rowClientId: "row-1" }],
        },
      ],
    });

    const rows = await getPricingFeatureRows("foto");
    expect(rows.map((r) => r.label)).toEqual(["Doar un rând acum"]);
    expect((await getPricingPackages("foto"))).toHaveLength(1);
  });

  it("drops a package's status for a row that is not present in the same submission", async () => {
    await replacePricingCategory({
      ...FOTO_MATRIX,
      packages: [
        {
          ...FOTO_MATRIX.packages[0],
          features: [{ rowClientId: "row-1" }, { rowClientId: "row-missing" }],
        },
      ],
    });

    const [pkg] = await getPricingPackages("foto");
    expect(pkg.features).toHaveLength(1);
  });

  it("results in zero packages/rows when the submission has none", async () => {
    await replacePricingCategory(FOTO_MATRIX);
    await replacePricingCategory({ category: "foto", rows: [], packages: [] });

    expect(await getPricingPackages("foto")).toEqual([]);
    expect(await getPricingFeatureRows("foto")).toEqual([]);
  });
});

describe("getPricingPackages", () => {
  it("returns only packages in the requested category, sorted by order", async () => {
    await replacePricingCategory(FOTO_MATRIX);
    await replacePricingCategory({
      ...FOTO_MATRIX,
      category: "foto-video",
      packages: [{ ...FOTO_MATRIX.packages[0], name: "Video A" }],
    });

    const foto = await getPricingPackages("foto");
    expect(foto).toHaveLength(1);
    expect(foto[0].name).toBe("Pachetul Foto Top");
  });

  it("returns an empty array for a category with no packages", async () => {
    expect(await getPricingPackages("foto")).toEqual([]);
  });
});

describe("getAllPricingPackages", () => {
  it("returns packages across all categories, grouped by category then order", async () => {
    await replacePricingCategory({
      ...FOTO_MATRIX,
      category: "foto-video",
      packages: [{ ...FOTO_MATRIX.packages[0], name: "Video A" }],
    });
    await replacePricingCategory(FOTO_MATRIX);

    const all = await getAllPricingPackages();
    expect(all.map((p) => p.category)).toEqual(["foto", "foto-video"]);
  });
});
