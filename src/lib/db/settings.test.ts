import { beforeEach, describe, expect, it } from "vitest";
import { getDb } from "./get-db";
import { getPricingYear, setPricingYear } from "./settings";

beforeEach(async () => {
  const db = await getDb();
  await db.collection("settings").deleteMany({});
});

describe("getPricingYear", () => {
  it("falls back to a default when no settings document exists yet", async () => {
    expect(await getPricingYear()).toBe(2026);
  });
});

describe("setPricingYear", () => {
  it("persists the year and getPricingYear returns it", async () => {
    await setPricingYear(2027);
    expect(await getPricingYear()).toBe(2027);
  });

  it("upserts (works even before any settings document exists)", async () => {
    await setPricingYear(2030);
    expect(await getPricingYear()).toBe(2030);
  });

  it("overwrites a previously stored year", async () => {
    await setPricingYear(2027);
    await setPricingYear(2028);
    expect(await getPricingYear()).toBe(2028);
  });
});
