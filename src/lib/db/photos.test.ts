import { beforeEach, describe, expect, it } from "vitest";
import { getDb } from "./get-db";
import { getPhotoPool } from "./photos";

beforeEach(async () => {
  const db = await getDb();
  await db.collection("photos").deleteMany({});
});

describe("getPhotoPool", () => {
  it("returns an empty array when there are no photos", async () => {
    expect(await getPhotoPool()).toEqual([]);
  });

  it("returns photos sorted by order, stripped of the order field", async () => {
    const db = await getDb();
    await db.collection("photos").insertMany([
      { publicId: "b", secureUrl: "https://x/b", width: 10, height: 20, order: 1 },
      { publicId: "a", secureUrl: "https://x/a", width: 10, height: 20, order: 0 },
    ]);

    const pool = await getPhotoPool();
    expect(pool.map((p) => p.publicId)).toEqual(["a", "b"]);
    expect(pool[0]).toEqual({
      publicId: "a",
      secureUrl: "https://x/a",
      width: 10,
      height: 20,
    });
    expect(pool[0]).not.toHaveProperty("order");
  });
});
