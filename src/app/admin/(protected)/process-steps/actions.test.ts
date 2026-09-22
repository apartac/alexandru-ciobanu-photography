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

import { saveProcessSteps } from "./actions";
import { getProcessSteps } from "@/lib/db/process-steps";
import { getDb } from "@/lib/db/get-db";

function formDataWithPayload(payload: unknown): FormData {
  const fd = new FormData();
  fd.set("payload", JSON.stringify(payload));
  return fd;
}

async function seedSteps() {
  const db = await getDb();
  const docs = [
    { step: "01", title: "Contact", description: "Descriere contact", order: 0 },
    { step: "02", title: "Pachetul potrivit", description: "Descriere pachet", order: 1 },
  ];
  await db.collection("processSteps").insertMany(docs);
  return getProcessSteps();
}

beforeEach(async () => {
  authed = true;
  mockRevalidatePath.mockClear();
  const db = await getDb();
  await db.collection("processSteps").deleteMany({});
  await db.collection("rateLimits").deleteMany({});
});

describe("saveProcessSteps", () => {
  it("rejects when not authenticated", async () => {
    const steps = await seedSteps();
    authed = false;
    await expect(
      saveProcessSteps(
        { status: "idle" },
        formDataWithPayload({
          steps: steps.map((s) => ({ id: s._id.toString(), title: "Nou", description: "Nou" })),
        }),
      ),
    ).rejects.toThrow("UNAUTHORIZED");
    expect((await getProcessSteps())[0].title).toBe("Contact");
  });

  it("updates title and description for each step, keyed by id", async () => {
    const steps = await seedSteps();
    const result = await saveProcessSteps(
      { status: "idle" },
      formDataWithPayload({
        steps: [
          { id: steps[0]._id.toString(), title: "Contact Nou", description: "Descriere nouă 1" },
          { id: steps[1]._id.toString(), title: "Pachet Nou", description: "Descriere nouă 2" },
        ],
      }),
    );
    expect(result).toEqual({ status: "success" });

    const updated = await getProcessSteps();
    expect(updated.map((s) => s.title)).toEqual(["Contact Nou", "Pachet Nou"]);
    expect(updated.map((s) => s.step)).toEqual(["01", "02"]);
    expect(mockRevalidatePath).toHaveBeenCalledWith("/foto");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/foto-video");
  });

  it("rejects a missing payload", async () => {
    const result = await saveProcessSteps({ status: "idle" }, new FormData());
    expect(result.status).toBe("error");
  });

  it("rejects malformed JSON", async () => {
    const fd = new FormData();
    fd.set("payload", "{not valid json");
    const result = await saveProcessSteps({ status: "idle" }, fd);
    expect(result.status).toBe("error");
  });

  it("rejects a submission with a blank title, without persisting it", async () => {
    const steps = await seedSteps();
    const result = await saveProcessSteps(
      { status: "idle" },
      formDataWithPayload({
        steps: [{ id: steps[0]._id.toString(), title: "", description: "X" }],
      }),
    );
    expect(result.status).toBe("error");
    expect((await getProcessSteps())[0].title).toBe("Contact");
  });
});

describe("admin rate limiting", () => {
  it("throttles saveProcessSteps after 30 requests within the window", async () => {
    const steps = await seedSteps();
    const payload = {
      steps: steps.map((s) => ({ id: s._id.toString(), title: s.title, description: s.description })),
    };
    for (let i = 0; i < 30; i++) {
      await saveProcessSteps({ status: "idle" }, formDataWithPayload(payload));
    }
    const result = await saveProcessSteps({ status: "idle" }, formDataWithPayload(payload));
    expect(result.status).toBe("error");
    expect(result.message).toMatch(/Prea multe cereri/);
  });
});
