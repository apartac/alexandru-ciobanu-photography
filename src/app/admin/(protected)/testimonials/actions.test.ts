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

import { saveTestimonial, deleteTestimonial, reorderTestimonials } from "./actions";
import { getTestimonials } from "@/lib/db/testimonials";
import { getDb } from "@/lib/db/get-db";

function formDataFrom(fields: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [key, value] of Object.entries(fields)) fd.set(key, value);
  return fd;
}

const VALID_FIELDS = {
  text: "Cei mai buni din toate punctele de vedere!",
  author: "Georgiana Tăbârcea",
};

const WORK_FIELDS = {
  text: "Fotografiile lui Alexandru sunt povestea nunții noastre, nu doar niște poze.",
  author: "Ioana & Vlad",
  placement: "work",
};

beforeEach(async () => {
  authed = true;
  mockRevalidatePath.mockClear();
  const db = await getDb();
  await db.collection("testimonials").deleteMany({});
  await db.collection("rateLimits").deleteMany({});
});

describe("saveTestimonial", () => {
  it("rejects when not authenticated", async () => {
    authed = false;
    await expect(
      saveTestimonial({ status: "idle" }, formDataFrom(VALID_FIELDS)),
    ).rejects.toThrow("UNAUTHORIZED");
    expect(await getTestimonials("home")).toEqual([]);
  });

  it("defaults to the home placement when none is given", async () => {
    const result = await saveTestimonial({ status: "idle" }, formDataFrom(VALID_FIELDS));
    expect(result.status).toBe("success");
    expect(result.saved?.author).toBe(VALID_FIELDS.author);
    expect(typeof result.saved?.id).toBe("string");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/portofoliu");

    const [saved] = await getTestimonials("home");
    expect(saved.placement).toBe("home");
  });

  it("creates a testimonial on the work placement when given", async () => {
    const result = await saveTestimonial({ status: "idle" }, formDataFrom(WORK_FIELDS));
    expect(result.status).toBe("success");

    const work = await getTestimonials("work");
    expect(work).toHaveLength(1);
    expect(work[0].author).toBe("Ioana & Vlad");
    expect(await getTestimonials("home")).toEqual([]);
  });

  it("rejects invalid input", async () => {
    const result = await saveTestimonial(
      { status: "idle" },
      formDataFrom({ ...VALID_FIELDS, text: "" }),
    );
    expect(result.status).toBe("error");
    expect(await getTestimonials("home")).toEqual([]);
  });

  it("updates an existing testimonial by id without moving it to another placement", async () => {
    const created = await saveTestimonial({ status: "idle" }, formDataFrom(WORK_FIELDS));
    const id = created.saved!.id;

    // "placement" is omitted here — an update must never use it to move the
    // testimonial, only create() reads it.
    await saveTestimonial(
      { status: "idle" },
      formDataFrom({ text: WORK_FIELDS.text, author: "Autor Nou", id }),
    );

    const work = await getTestimonials("work");
    expect(work).toHaveLength(1);
    expect(work[0].author).toBe("Autor Nou");
    expect(await getTestimonials("home")).toEqual([]);
  });

  it("keeps the two placements independent", async () => {
    await saveTestimonial({ status: "idle" }, formDataFrom(WORK_FIELDS));
    await saveTestimonial({ status: "idle" }, formDataFrom(VALID_FIELDS));

    expect(await getTestimonials("work")).toHaveLength(1);
    expect(await getTestimonials("home")).toHaveLength(1);
  });
});

describe("deleteTestimonial", () => {
  it("rejects when not authenticated", async () => {
    const created = await saveTestimonial({ status: "idle" }, formDataFrom(VALID_FIELDS));

    authed = false;
    await expect(deleteTestimonial(created.saved!.id)).rejects.toThrow("UNAUTHORIZED");
    expect(await getTestimonials("home")).toHaveLength(1);
  });

  it("removes the testimonial when authenticated", async () => {
    const created = await saveTestimonial({ status: "idle" }, formDataFrom(VALID_FIELDS));
    await deleteTestimonial(created.saved!.id);
    expect(await getTestimonials("home")).toEqual([]);
  });
});

describe("reorderTestimonials", () => {
  it("rejects when not authenticated", async () => {
    authed = false;
    await expect(reorderTestimonials([])).rejects.toThrow("UNAUTHORIZED");
  });

  it("rewrites order", async () => {
    const a = await saveTestimonial({ status: "idle" }, formDataFrom({ ...VALID_FIELDS, author: "A" }));
    const b = await saveTestimonial({ status: "idle" }, formDataFrom({ ...VALID_FIELDS, author: "B" }));

    await reorderTestimonials([b.saved!.id, a.saved!.id]);

    const items = await getTestimonials("home");
    expect(items.map((t) => t.author)).toEqual(["B", "A"]);
  });
});

describe("admin rate limiting", () => {
  it("throttles saveTestimonial after 30 requests within the window", async () => {
    for (let i = 0; i < 30; i++) {
      await saveTestimonial({ status: "idle" }, formDataFrom(VALID_FIELDS));
    }
    const result = await saveTestimonial({ status: "idle" }, formDataFrom(VALID_FIELDS));
    expect(result.status).toBe("error");
    expect(result.message).toMatch(/Prea multe cereri/);
  });
});
