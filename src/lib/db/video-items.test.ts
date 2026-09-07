import { beforeEach, describe, expect, it } from "vitest";
import { getDb } from "./get-db";
import {
  getVideoItems,
  getVideoItemById,
  createVideoItem,
  updateVideoItem,
  deleteVideoItemById,
  reorderVideoItems,
  type VideoItemInput,
} from "./video-items";

const INPUT: VideoItemInput = {
  title: "Nunta Ana & Ștefan",
  embedCode: '<iframe src="https://vidflow.co/embed/abc"></iframe>',
};

beforeEach(async () => {
  const db = await getDb();
  await db.collection("videoItems").deleteMany({});
});

describe("createVideoItem", () => {
  it("creates the item and returns it with a real id", async () => {
    const created = await createVideoItem(INPUT);
    expect(created.title).toBe(INPUT.title);
    expect(created.embedCode).toBe(INPUT.embedCode);
    expect(created._id).toBeDefined();
  });

  it("assigns increasing order values as items are created", async () => {
    await createVideoItem({ ...INPUT, title: "Primul" });
    await createVideoItem({ ...INPUT, title: "Al doilea" });

    const items = await getVideoItems();
    expect(items.map((i) => i.title)).toEqual(["Primul", "Al doilea"]);
    expect(items.map((i) => i.order)).toEqual([0, 1]);
  });
});

describe("getVideoItems", () => {
  it("returns an empty array when there are none", async () => {
    expect(await getVideoItems()).toEqual([]);
  });
});

describe("getVideoItemById", () => {
  it("returns null for a non-existent id", async () => {
    expect(await getVideoItemById("000000000000000000000000")).toBeNull();
  });

  it("returns null (not a throw) for a malformed id", async () => {
    await expect(getVideoItemById("not-a-valid-id")).resolves.toBeNull();
  });
});

describe("updateVideoItem", () => {
  it("updates the fields", async () => {
    const created = await createVideoItem(INPUT);
    await updateVideoItem(created._id.toString(), { ...INPUT, title: "Titlu Nou" });

    const updated = await getVideoItemById(created._id.toString());
    expect(updated?.title).toBe("Titlu Nou");
  });

  it("does not throw for a malformed id", async () => {
    await createVideoItem(INPUT);
    await expect(
      updateVideoItem("garbage-id", { ...INPUT, title: "Should not apply" }),
    ).resolves.not.toThrow();
    const items = await getVideoItems();
    expect(items).toHaveLength(1);
    expect(items[0].title).toBe(INPUT.title);
  });
});

describe("deleteVideoItemById", () => {
  it("removes the item", async () => {
    const created = await createVideoItem(INPUT);
    await deleteVideoItemById(created._id.toString());
    expect(await getVideoItems()).toEqual([]);
  });

  it("does not throw for a malformed id and does not delete anything else", async () => {
    await createVideoItem(INPUT);
    await expect(deleteVideoItemById("garbage-id")).resolves.not.toThrow();
    expect(await getVideoItems()).toHaveLength(1);
  });
});

describe("reorderVideoItems", () => {
  it("rewrites order to match the given id list", async () => {
    const a = await createVideoItem({ ...INPUT, title: "A" });
    const b = await createVideoItem({ ...INPUT, title: "B" });
    const c = await createVideoItem({ ...INPUT, title: "C" });

    await reorderVideoItems([c._id.toString(), a._id.toString(), b._id.toString()]);

    const items = await getVideoItems();
    expect(items.map((i) => i.title)).toEqual(["C", "A", "B"]);
  });

  it("ignores malformed ids without throwing", async () => {
    const a = await createVideoItem(INPUT);
    await expect(reorderVideoItems(["garbage-id", a._id.toString()])).resolves.not.toThrow();
  });
});
