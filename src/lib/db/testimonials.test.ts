import { beforeEach, describe, expect, it } from "vitest";
import { getDb } from "./get-db";
import {
  getTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonialById,
  reorderTestimonials,
  type TestimonialInput,
} from "./testimonials";

const INPUT: TestimonialInput = {
  text: "Cei mai buni din toate punctele de vedere!",
  author: "Georgiana Tăbârcea",
};

async function clearTestimonials() {
  const db = await getDb();
  await db.collection("testimonials").deleteMany({});
}

beforeEach(async () => {
  await clearTestimonials();
});

describe("getTestimonials", () => {
  it("returns an empty array when the collection is empty", async () => {
    expect(await getTestimonials("home")).toEqual([]);
  });

  it("returns only testimonials matching the requested placement, sorted by order", async () => {
    const db = await getDb();
    await db.collection("testimonials").insertMany([
      { text: "B", author: "Author B", placement: "home", order: 1 },
      { text: "A", author: "Author A", placement: "home", order: 0 },
      { text: "Work quote", author: "Couple", placement: "work", order: 0 },
    ]);

    const home = await getTestimonials("home");
    expect(home.map((t) => t.text)).toEqual(["A", "B"]);

    const work = await getTestimonials("work");
    expect(work).toHaveLength(1);
    expect(work[0].text).toBe("Work quote");
  });
});

describe("createTestimonial", () => {
  it("creates the testimonial and returns it with a real id", async () => {
    const created = await createTestimonial("home", INPUT);
    expect(created.text).toBe(INPUT.text);
    expect(created.author).toBe(INPUT.author);
    expect(created.placement).toBe("home");
    expect(created._id).toBeDefined();
  });

  it("assigns increasing order values scoped to the given placement", async () => {
    await createTestimonial("home", { ...INPUT, author: "Primul" });
    await createTestimonial("home", { ...INPUT, author: "Al doilea" });
    await createTestimonial("work", { ...INPUT, author: "Work quote" });

    const home = await getTestimonials("home");
    expect(home.map((t) => t.author)).toEqual(["Primul", "Al doilea"]);
    expect(home.map((t) => t.order)).toEqual([0, 1]);

    const work = await getTestimonials("work");
    expect(work.map((t) => t.order)).toEqual([0]);
  });
});

describe("updateTestimonial", () => {
  it("updates the fields", async () => {
    const created = await createTestimonial("home", INPUT);
    await updateTestimonial(created._id.toString(), { ...INPUT, author: "Autor Nou" });

    const items = await getTestimonials("home");
    expect(items[0].author).toBe("Autor Nou");
  });

  it("does not throw for a malformed id", async () => {
    await createTestimonial("home", INPUT);
    await expect(
      updateTestimonial("garbage-id", { ...INPUT, author: "Should not apply" }),
    ).resolves.not.toThrow();
    const items = await getTestimonials("home");
    expect(items).toHaveLength(1);
    expect(items[0].author).toBe(INPUT.author);
  });
});

describe("deleteTestimonialById", () => {
  it("removes the testimonial", async () => {
    const created = await createTestimonial("home", INPUT);
    await deleteTestimonialById(created._id.toString());
    expect(await getTestimonials("home")).toEqual([]);
  });

  it("does not throw for a malformed id and does not delete anything else", async () => {
    await createTestimonial("home", INPUT);
    await expect(deleteTestimonialById("garbage-id")).resolves.not.toThrow();
    expect(await getTestimonials("home")).toHaveLength(1);
  });
});

describe("reorderTestimonials", () => {
  it("rewrites order to match the given id list", async () => {
    const a = await createTestimonial("home", { ...INPUT, author: "A" });
    const b = await createTestimonial("home", { ...INPUT, author: "B" });
    const c = await createTestimonial("home", { ...INPUT, author: "C" });

    await reorderTestimonials([c._id.toString(), a._id.toString(), b._id.toString()]);

    const items = await getTestimonials("home");
    expect(items.map((t) => t.author)).toEqual(["C", "A", "B"]);
  });

  it("reordering one placement's ids never touches the other placement's order", async () => {
    const homeA = await createTestimonial("home", { ...INPUT, author: "Home A" });
    const homeB = await createTestimonial("home", { ...INPUT, author: "Home B" });
    await createTestimonial("work", { ...INPUT, author: "Work" });

    await reorderTestimonials([homeB._id.toString(), homeA._id.toString()]);

    expect((await getTestimonials("home")).map((t) => t.author)).toEqual(["Home B", "Home A"]);
    expect((await getTestimonials("work")).map((t) => t.author)).toEqual(["Work"]);
  });

  it("ignores malformed ids without throwing", async () => {
    const a = await createTestimonial("home", INPUT);
    await expect(reorderTestimonials(["garbage-id", a._id.toString()])).resolves.not.toThrow();
  });
});
