import { beforeEach, describe, expect, it } from "vitest";
import { getDb } from "./get-db";
import {
  getSlotPhotos,
  getAllPhotosBySlot,
  appendSlotPhotos,
  deletePhotoById,
  reorderSlotPhotos,
} from "./photos";
import { PHOTO_SLOTS, type Photo } from "./models";

const PHOTO_A: Photo = { publicId: "a", secureUrl: "https://x/a", width: 10, height: 20 };
const PHOTO_B: Photo = { publicId: "b", secureUrl: "https://x/b", width: 10, height: 20 };
const PHOTO_C: Photo = { publicId: "c", secureUrl: "https://x/c", width: 10, height: 20 };

beforeEach(async () => {
  const db = await getDb();
  await db.collection("photos").deleteMany({});
});

describe("getSlotPhotos", () => {
  it("returns an empty array for a slot with no photos", async () => {
    expect(await getSlotPhotos("hero-photo")).toEqual([]);
  });

  it("returns only photos in the requested slot, sorted by order", async () => {
    await appendSlotPhotos("hero-photo", [PHOTO_A, PHOTO_B]);
    await appendSlotPhotos("hero-portfolio", [PHOTO_C]);

    const heroPhoto = await getSlotPhotos("hero-photo");
    expect(heroPhoto).toEqual([PHOTO_A, PHOTO_B]);
  });
});

describe("getAllPhotosBySlot", () => {
  it("always includes every known slot, even when empty", async () => {
    const bySlot = await getAllPhotosBySlot();
    expect(Object.keys(bySlot).sort()).toEqual([...PHOTO_SLOTS].sort());
    expect(bySlot["mosaic-home"]).toEqual([]);
  });

  it("groups photos under their slot with an id included", async () => {
    await appendSlotPhotos("hero-photo", [PHOTO_A]);
    const bySlot = await getAllPhotosBySlot();
    expect(bySlot["hero-photo"]).toHaveLength(1);
    expect(bySlot["hero-photo"][0]).toMatchObject(PHOTO_A);
    expect(typeof bySlot["hero-photo"][0].id).toBe("string");
  });
});

describe("appendSlotPhotos", () => {
  it("assigns increasing order, continuing from the current count", async () => {
    await appendSlotPhotos("hero-photo", [PHOTO_A]);
    await appendSlotPhotos("hero-photo", [PHOTO_B, PHOTO_C]);

    const photos = await getSlotPhotos("hero-photo");
    expect(photos.map((p) => p.publicId)).toEqual(["a", "b", "c"]);
  });

  it("returns the created photos with ids, for optimistic UI updates", async () => {
    const added = await appendSlotPhotos("hero-photo", [PHOTO_A]);
    expect(added).toHaveLength(1);
    expect(added[0]).toMatchObject(PHOTO_A);
    expect(typeof added[0].id).toBe("string");
  });

  it("does nothing for an empty list", async () => {
    expect(await appendSlotPhotos("hero-photo", [])).toEqual([]);
    expect(await getSlotPhotos("hero-photo")).toEqual([]);
  });
});

describe("deletePhotoById", () => {
  it("removes the photo and returns it", async () => {
    const [created] = await appendSlotPhotos("hero-photo", [PHOTO_A]);
    const deleted = await deletePhotoById(created.id);
    expect(deleted).toEqual(PHOTO_A);
    expect(await getSlotPhotos("hero-photo")).toEqual([]);
  });

  it("renumbers the remaining photos in the slot to stay dense", async () => {
    const [first] = await appendSlotPhotos("hero-photo", [PHOTO_A, PHOTO_B, PHOTO_C]);
    await deletePhotoById(first.id);

    // Appending again must not collide with an existing order value — it
    // would if the first delete left a gap instead of renumbering.
    await appendSlotPhotos("hero-photo", [{ ...PHOTO_A, publicId: "d" }]);
    const photos = await getSlotPhotos("hero-photo");
    expect(photos.map((p) => p.publicId)).toEqual(["b", "c", "d"]);
  });

  it("returns null for a missing or malformed id", async () => {
    expect(await deletePhotoById("000000000000000000000000")).toBeNull();
    expect(await deletePhotoById("garbage-id")).toBeNull();
  });
});

describe("reorderSlotPhotos", () => {
  it("applies the given order", async () => {
    const [a, b, c] = await appendSlotPhotos("hero-photo", [PHOTO_A, PHOTO_B, PHOTO_C]);
    await reorderSlotPhotos("hero-photo", [c.id, a.id, b.id]);

    const photos = await getSlotPhotos("hero-photo");
    expect(photos.map((p) => p.publicId)).toEqual(["c", "a", "b"]);
  });

  it("ignores an id that belongs to a different slot", async () => {
    const [a] = await appendSlotPhotos("hero-photo", [PHOTO_A]);
    const [b] = await appendSlotPhotos("hero-portfolio", [PHOTO_B]);

    await reorderSlotPhotos("hero-photo", [b.id, a.id]);

    // b's order is untouched because the update is scoped to `slot: "hero-photo"`.
    expect(await getSlotPhotos("hero-photo")).toEqual([PHOTO_A]);
    expect(await getSlotPhotos("hero-portfolio")).toEqual([PHOTO_B]);
  });
});
