import { beforeEach, describe, expect, it } from "vitest";
import { getDb } from "./get-db";
import { getProcessSteps } from "./process-steps";

beforeEach(async () => {
  const db = await getDb();
  await db.collection("processSteps").deleteMany({});
});

describe("getProcessSteps", () => {
  it("returns an empty array when there are none", async () => {
    expect(await getProcessSteps()).toEqual([]);
  });

  it("returns steps sorted by order", async () => {
    const db = await getDb();
    await db.collection("processSteps").insertMany([
      { step: "02", title: "Pachetul potrivit", description: "...", order: 1 },
      { step: "01", title: "Contact", description: "...", order: 0 },
    ]);

    const steps = await getProcessSteps();
    expect(steps.map((s) => s.step)).toEqual(["01", "02"]);
  });
});
