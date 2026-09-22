import { beforeEach, describe, expect, it } from "vitest";
import { getDb } from "./get-db";
import { getProcessSteps, updateProcessStep } from "./process-steps";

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

describe("updateProcessStep", () => {
  it("updates the title and description", async () => {
    const db = await getDb();
    const { insertedId } = await db
      .collection("processSteps")
      .insertOne({ step: "01", title: "Contact", description: "Vechi", order: 0 });

    await updateProcessStep(insertedId.toString(), { title: "Titlu Nou", description: "Descriere Nouă" });

    const [step] = await getProcessSteps();
    expect(step.title).toBe("Titlu Nou");
    expect(step.description).toBe("Descriere Nouă");
    // step/order stay untouched by an update.
    expect(step.step).toBe("01");
  });

  it("does not throw for a malformed id", async () => {
    const db = await getDb();
    await db.collection("processSteps").insertOne({ step: "01", title: "Contact", description: "X", order: 0 });

    await expect(
      updateProcessStep("garbage-id", { title: "Should not apply", description: "X" }),
    ).resolves.not.toThrow();

    const [step] = await getProcessSteps();
    expect(step.title).toBe("Contact");
  });
});
