import { beforeEach, describe, expect, it } from "vitest";
import { getDb } from "./get-db";
import { getTestimonials } from "./testimonials";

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
