import { beforeEach, describe, expect, it } from "vitest";
import { getDb } from "./get-db";
import {
  getPricingPackages,
  getAllPricingPackages,
  createPricingPackage,
  updatePricingPackage,
  deletePricingPackageById,
  type PricingPackageInput,
} from "./pricing";

const FOTO_INPUT: PricingPackageInput = {
  category: "foto",
  name: "Pachetul Foto Top",
  description: "Cel mai vandut pachet foto.",
  features: ["Un fotograf", "Galerie on-line"],
  featured: true,
  price: "1.500 €",
  showPrice: false,
};

beforeEach(async () => {
  const db = await getDb();
  await db.collection("pricingPackages").deleteMany({});
});

describe("createPricingPackage", () => {
  it("assigns order per-category, independently of other categories", async () => {
    await createPricingPackage({ ...FOTO_INPUT, name: "Foto 1" });
    await createPricingPackage({ ...FOTO_INPUT, name: "Foto 2" });
    await createPricingPackage({ ...FOTO_INPUT, category: "foto-video", name: "Video 1" });

    const foto = await getPricingPackages("foto");
    const fotoVideo = await getPricingPackages("foto-video");

    expect(foto.map((p) => p.order)).toEqual([0, 1]);
    expect(fotoVideo.map((p) => p.order)).toEqual([0]);
  });
});

describe("getPricingPackages", () => {
  it("returns only packages in the requested category, sorted by order", async () => {
    await createPricingPackage({ ...FOTO_INPUT, name: "Foto B" });
    await createPricingPackage({ ...FOTO_INPUT, category: "foto-video", name: "Video A" });

    const foto = await getPricingPackages("foto");
    expect(foto).toHaveLength(1);
    expect(foto[0].name).toBe("Foto B");
  });

  it("returns an empty array for a category with no packages", async () => {
    expect(await getPricingPackages("foto")).toEqual([]);
  });
});

describe("getAllPricingPackages", () => {
  it("returns packages across all categories, grouped by category then order", async () => {
    await createPricingPackage({ ...FOTO_INPUT, category: "foto-video", name: "Video A" });
    await createPricingPackage({ ...FOTO_INPUT, name: "Foto A" });

    const all = await getAllPricingPackages();
    expect(all.map((p) => p.category)).toEqual(["foto", "foto-video"]);
  });
});

describe("updatePricingPackage", () => {
  it("updates every field including showPrice", async () => {
    await createPricingPackage(FOTO_INPUT);
    const [created] = await getPricingPackages("foto");

    await updatePricingPackage(created._id.toString(), {
      ...FOTO_INPUT,
      price: "1.999 €",
      showPrice: true,
    });

    const [updated] = await getPricingPackages("foto");
    expect(updated.price).toBe("1.999 €");
    expect(updated.showPrice).toBe(true);
  });

  it("does not throw and leaves the package untouched for a malformed id", async () => {
    await createPricingPackage(FOTO_INPUT);
    await expect(
      updatePricingPackage("garbage-id", { ...FOTO_INPUT, name: "Should not apply" }),
    ).resolves.not.toThrow();
    const [pkg] = await getPricingPackages("foto");
    expect(pkg.name).toBe(FOTO_INPUT.name);
  });
});

describe("deletePricingPackageById", () => {
  it("removes the package", async () => {
    await createPricingPackage(FOTO_INPUT);
    const [created] = await getPricingPackages("foto");

    await deletePricingPackageById(created._id.toString());

    expect(await getPricingPackages("foto")).toEqual([]);
  });

  it("does not throw for a malformed id and does not delete anything else", async () => {
    await createPricingPackage(FOTO_INPUT);
    await expect(deletePricingPackageById("garbage-id")).resolves.not.toThrow();
    expect(await getPricingPackages("foto")).toHaveLength(1);
  });
});
