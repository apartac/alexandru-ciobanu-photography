import { beforeEach, describe, expect, it, vi } from "vitest";

let authed = true;
vi.mock("@/lib/auth/require-admin", () => ({
  requireAdmin: async () => {
    if (!authed) throw new Error("UNAUTHORIZED");
  },
}));

const mockRevalidatePath = vi.fn();
vi.mock("next/cache", () => ({
  revalidatePath: (...args: unknown[]) => mockRevalidatePath(...args),
}));

import { savePricingPackage, deletePricingPackage } from "./actions";
import { getPricingPackages, getAllPricingPackages } from "@/lib/db/pricing";
import { getDb } from "@/lib/db/get-db";

function formDataFrom(fields: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [key, value] of Object.entries(fields)) fd.set(key, value);
  return fd;
}

const VALID_FIELDS = {
  category: "foto",
  name: "Pachetul Foto Top",
  description: "Cel mai vandut pachet foto.",
  featuresText: "Un fotograf\nGalerie on-line",
  price: "1.500 €",
};

beforeEach(async () => {
  authed = true;
  mockRevalidatePath.mockClear();
  const db = await getDb();
  await db.collection("pricingPackages").deleteMany({});
  await db.collection("rateLimits").deleteMany({});
});

describe("savePricingPackage", () => {
  it("rejects when not authenticated", async () => {
    authed = false;
    await expect(
      savePricingPackage({ status: "idle" }, formDataFrom(VALID_FIELDS)),
    ).rejects.toThrow("UNAUTHORIZED");
    expect(await getAllPricingPackages()).toEqual([]);
  });

  it("creates a package with parsed features and checkbox defaults", async () => {
    const result = await savePricingPackage({ status: "idle" }, formDataFrom(VALID_FIELDS));
    expect(result).toEqual({ status: "success" });

    const [created] = await getPricingPackages("foto");
    expect(created.features).toEqual(["Un fotograf", "Galerie on-line"]);
    expect(created.featured).toBe(false);
    expect(created.showPrice).toBe(false);
    expect(mockRevalidatePath).toHaveBeenCalledWith("/foto");
  });

  it("sets featured and showPrice to true when their checkboxes are 'on'", async () => {
    const fd = formDataFrom(VALID_FIELDS);
    fd.set("featured", "on");
    fd.set("showPrice", "on");

    await savePricingPackage({ status: "idle" }, fd);

    const [created] = await getPricingPackages("foto");
    expect(created.featured).toBe(true);
    expect(created.showPrice).toBe(true);
  });

  it("rejects an invalid category", async () => {
    const result = await savePricingPackage(
      { status: "idle" },
      formDataFrom({ ...VALID_FIELDS, category: "not-a-category" }),
    );
    expect(result.status).toBe("error");
    expect(await getAllPricingPackages()).toEqual([]);
  });

  it("updates an existing package by id", async () => {
    await savePricingPackage({ status: "idle" }, formDataFrom(VALID_FIELDS));
    const [created] = await getPricingPackages("foto");

    await savePricingPackage(
      { status: "idle" },
      formDataFrom({ ...VALID_FIELDS, name: "Nume nou", id: created._id.toString() }),
    );

    const [updated] = await getPricingPackages("foto");
    expect(updated.name).toBe("Nume nou");
  });

  it("does not throw for a malformed id on the update path", async () => {
    const result = await savePricingPackage(
      { status: "idle" },
      formDataFrom({ ...VALID_FIELDS, id: "garbage-id" }),
    );
    expect(result).toEqual({ status: "success" });
    expect(await getAllPricingPackages()).toEqual([]);
  });

  it("splits features on Windows-style CRLF newlines too", async () => {
    const fd = formDataFrom(VALID_FIELDS);
    fd.set("featuresText", "Un fotograf\r\nGalerie on-line");
    await savePricingPackage({ status: "idle" }, fd);
    const [created] = await getPricingPackages("foto");
    expect(created.features).toEqual(["Un fotograf", "Galerie on-line"]);
  });
});

describe("deletePricingPackage", () => {
  it("rejects when not authenticated", async () => {
    await savePricingPackage({ status: "idle" }, formDataFrom(VALID_FIELDS));
    const [created] = await getPricingPackages("foto");

    authed = false;
    await expect(deletePricingPackage(created._id.toString())).rejects.toThrow("UNAUTHORIZED");
    expect(await getPricingPackages("foto")).toHaveLength(1);
  });

  it("removes the package when authenticated", async () => {
    await savePricingPackage({ status: "idle" }, formDataFrom(VALID_FIELDS));
    const [created] = await getPricingPackages("foto");

    await deletePricingPackage(created._id.toString());

    expect(await getPricingPackages("foto")).toEqual([]);
  });

  it("does not throw for a malformed id", async () => {
    await savePricingPackage({ status: "idle" }, formDataFrom(VALID_FIELDS));
    await expect(deletePricingPackage("garbage-id")).resolves.not.toThrow();
    expect(await getPricingPackages("foto")).toHaveLength(1);
  });
});

describe("admin rate limiting", () => {
  it("throttles savePricingPackage after 30 requests within the window", async () => {
    for (let i = 0; i < 30; i++) {
      await savePricingPackage({ status: "idle" }, formDataFrom(VALID_FIELDS));
    }
    const result = await savePricingPackage({ status: "idle" }, formDataFrom(VALID_FIELDS));
    expect(result.status).toBe("error");
    expect(result.message).toMatch(/Prea multe cereri/);
  });
});
