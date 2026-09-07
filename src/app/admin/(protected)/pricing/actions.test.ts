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

import { savePricingCategory, savePricingYear } from "./actions";
import { getPricingPackages, getPricingFeatureRows, getAllPricingPackages } from "@/lib/db/pricing";
import { getPricingYear } from "@/lib/db/settings";
import { getDb } from "@/lib/db/get-db";
import type { PricingCategoryMatrixInput } from "@/lib/validation/pricing";

const VALID_MATRIX: PricingCategoryMatrixInput = {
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
      features: [{ rowClientId: "row-1" }, { rowClientId: "row-2", note: "minim 1300" }],
    },
  ],
};

function formDataWithPayload(payload: unknown): FormData {
  const fd = new FormData();
  fd.set("payload", JSON.stringify(payload));
  return fd;
}

beforeEach(async () => {
  authed = true;
  mockRevalidatePath.mockClear();
  const db = await getDb();
  await db.collection("pricingPackages").deleteMany({});
  await db.collection("pricingFeatureRows").deleteMany({});
  await db.collection("settings").deleteMany({});
  await db.collection("rateLimits").deleteMany({});
});

function formDataWithYear(year: string): FormData {
  const fd = new FormData();
  fd.set("pricingYear", year);
  return fd;
}

describe("savePricingYear", () => {
  it("rejects when not authenticated", async () => {
    authed = false;
    await expect(savePricingYear({ status: "idle" }, formDataWithYear("2027"))).rejects.toThrow(
      "UNAUTHORIZED",
    );
  });

  it("saves the year and revalidates the public pages", async () => {
    const result = await savePricingYear({ status: "idle" }, formDataWithYear("2027"));
    expect(result).toEqual({ status: "success" });
    expect(await getPricingYear()).toBe(2027);

    expect(mockRevalidatePath).toHaveBeenCalledWith("/foto");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/foto-video");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/admin/pricing");
  });

  it("rejects a non-numeric year", async () => {
    const result = await savePricingYear({ status: "idle" }, formDataWithYear("not-a-year"));
    expect(result.status).toBe("error");
  });

  it("rejects a year outside the allowed range", async () => {
    const result = await savePricingYear({ status: "idle" }, formDataWithYear("1900"));
    expect(result.status).toBe("error");
  });
});

describe("savePricingCategory", () => {
  it("rejects when not authenticated", async () => {
    authed = false;
    await expect(
      savePricingCategory({ status: "idle" }, formDataWithPayload(VALID_MATRIX)),
    ).rejects.toThrow("UNAUTHORIZED");
    expect(await getAllPricingPackages()).toEqual([]);
  });

  it("saves rows and packages for the category and revalidates the public pages", async () => {
    const result = await savePricingCategory({ status: "idle" }, formDataWithPayload(VALID_MATRIX));
    expect(result).toEqual({ status: "success" });

    const rows = await getPricingFeatureRows("foto");
    expect(rows.map((r) => r.label)).toEqual(["Un fotograf", "Fotografii nelimitat"]);
    const packages = await getPricingPackages("foto");
    expect(packages[0].name).toBe("Pachetul Foto Top");

    expect(mockRevalidatePath).toHaveBeenCalledWith("/foto");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/foto-video");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/admin/pricing");
  });

  it("rejects missing payload", async () => {
    const result = await savePricingCategory({ status: "idle" }, new FormData());
    expect(result.status).toBe("error");
  });

  it("rejects malformed JSON", async () => {
    const fd = new FormData();
    fd.set("payload", "{not valid json");
    const result = await savePricingCategory({ status: "idle" }, fd);
    expect(result.status).toBe("error");
  });

  it("rejects a submission that fails schema validation", async () => {
    const result = await savePricingCategory(
      { status: "idle" },
      formDataWithPayload({ ...VALID_MATRIX, category: "not-a-category" }),
    );
    expect(result.status).toBe("error");
    expect(await getAllPricingPackages()).toEqual([]);
  });

  it("replaces a previous save of the same category rather than appending", async () => {
    await savePricingCategory({ status: "idle" }, formDataWithPayload(VALID_MATRIX));
    await savePricingCategory(
      { status: "idle" },
      formDataWithPayload({
        ...VALID_MATRIX,
        packages: [{ ...VALID_MATRIX.packages[0], name: "Nume nou" }],
      }),
    );

    const packages = await getPricingPackages("foto");
    expect(packages).toHaveLength(1);
    expect(packages[0].name).toBe("Nume nou");
  });
});

describe("admin rate limiting", () => {
  it("throttles savePricingCategory after 30 requests within the window", async () => {
    for (let i = 0; i < 30; i++) {
      await savePricingCategory({ status: "idle" }, formDataWithPayload(VALID_MATRIX));
    }
    const result = await savePricingCategory({ status: "idle" }, formDataWithPayload(VALID_MATRIX));
    expect(result.status).toBe("error");
    expect(result.message).toMatch(/Prea multe cereri/);
  });
});
