import { beforeEach, describe, expect, it } from "vitest";
import { getDb } from "./get-db";
import {
  getGalleries,
  getGalleryById,
  getGalleryBySlug,
  createGallery,
  updateGallery,
  deleteGalleryById,
  addGalleryImages,
  removeGalleryImage,
  setGalleryCoverImage,
  type GalleryInput,
} from "./galleries";
import type { Photo } from "./models";

const INPUT: GalleryInput = {
  title: { ro: "Ana & Ștefan", en: "Ana & Stefan" },
  category: { ro: "Nuntă", en: "Wedding" },
  location: "Săbăoani",
};

const PHOTO_A: Photo = { publicId: "a", secureUrl: "https://x/a", width: 100, height: 100 };
const PHOTO_B: Photo = { publicId: "b", secureUrl: "https://x/b", width: 100, height: 100 };
const PHOTO_C: Photo = { publicId: "c", secureUrl: "https://x/c", width: 100, height: 100 };

beforeEach(async () => {
  const db = await getDb();
  await db.collection("galleries").deleteMany({});
});

describe("createGallery", () => {
  it("generates a slug from the Romanian title and starts with no images", async () => {
    await createGallery(INPUT);
    const gallery = await getGalleryBySlug("ana-stefan");
    expect(gallery).not.toBeNull();
    expect(gallery!.title).toEqual(INPUT.title);
    expect(gallery!.images).toEqual([]);
  });

  it("assigns increasing order values as galleries are created", async () => {
    await createGallery({ ...INPUT, title: { ro: "Primul", en: "First" } });
    await createGallery({ ...INPUT, title: { ro: "Al doilea", en: "Second" } });

    const galleries = await getGalleries();
    expect(galleries.map((g) => g.title.ro)).toEqual(["Primul", "Al doilea"]);
    expect(galleries.map((g) => g.order)).toEqual([0, 1]);
  });
});

describe("getGalleries", () => {
  it("returns an empty array when there are none", async () => {
    expect(await getGalleries()).toEqual([]);
  });
});

describe("getGalleryById", () => {
  it("returns null for a non-existent id", async () => {
    expect(await getGalleryById("000000000000000000000000")).toBeNull();
  });

  it("returns null (not a throw) for a malformed id", async () => {
    await expect(getGalleryById("not-a-valid-id")).resolves.toBeNull();
  });
});

describe("updateGallery", () => {
  it("regenerates the slug when the Romanian title changes", async () => {
    await createGallery(INPUT);
    const original = await getGalleryBySlug("ana-stefan");

    await updateGallery(original!._id.toString(), {
      ...INPUT,
      title: { ro: "Titlu Nou", en: "New Title" },
    });

    expect(await getGalleryBySlug("ana-stefan")).toBeNull();
    const updated = await getGalleryBySlug("titlu-nou");
    expect(updated?.title.en).toBe("New Title");
  });

  it("does not throw and leaves the gallery untouched for a malformed id", async () => {
    await createGallery(INPUT);
    await expect(
      updateGallery("garbage-id", { ...INPUT, location: "Should not apply" }),
    ).resolves.not.toThrow();
    const galleries = await getGalleries();
    expect(galleries).toHaveLength(1);
    expect(galleries[0].location).toBe(INPUT.location);
  });
});

describe("deleteGalleryById", () => {
  it("removes the gallery", async () => {
    await createGallery(INPUT);
    const original = await getGalleryBySlug("ana-stefan");
    await deleteGalleryById(original!._id.toString());
    expect(await getGalleries()).toEqual([]);
  });

  it("does not throw for a malformed id and does not delete anything else", async () => {
    await createGallery(INPUT);
    await expect(deleteGalleryById("garbage-id")).resolves.not.toThrow();
    expect(await getGalleries()).toHaveLength(1);
  });
});

describe("addGalleryImages", () => {
  it("appends photos to the images array", async () => {
    await createGallery(INPUT);
    const gallery = await getGalleryBySlug("ana-stefan");

    await addGalleryImages(gallery!._id.toString(), [PHOTO_A, PHOTO_B]);
    const afterFirstAdd = await getGalleryById(gallery!._id.toString());
    expect(afterFirstAdd!.images.map((i) => i.publicId)).toEqual(["a", "b"]);

    await addGalleryImages(gallery!._id.toString(), [PHOTO_C]);
    const afterSecondAdd = await getGalleryById(gallery!._id.toString());
    expect(afterSecondAdd!.images.map((i) => i.publicId)).toEqual(["a", "b", "c"]);
  });

  it("does not throw for a malformed gallery id", async () => {
    await expect(addGalleryImages("garbage-id", [PHOTO_A])).resolves.not.toThrow();
  });
});

describe("removeGalleryImage", () => {
  it("removes only the image with the matching publicId", async () => {
    await createGallery(INPUT);
    const gallery = await getGalleryBySlug("ana-stefan");
    await addGalleryImages(gallery!._id.toString(), [PHOTO_A, PHOTO_B, PHOTO_C]);

    await removeGalleryImage(gallery!._id.toString(), "b");

    const updated = await getGalleryById(gallery!._id.toString());
    expect(updated!.images.map((i) => i.publicId)).toEqual(["a", "c"]);
  });

  it("does not throw for a malformed gallery id", async () => {
    await expect(removeGalleryImage("garbage-id", "a")).resolves.not.toThrow();
  });
});

describe("setGalleryCoverImage", () => {
  it("moves the chosen image to the front, preserving the relative order of the rest", async () => {
    await createGallery(INPUT);
    const gallery = await getGalleryBySlug("ana-stefan");
    await addGalleryImages(gallery!._id.toString(), [PHOTO_A, PHOTO_B, PHOTO_C]);

    await setGalleryCoverImage(gallery!._id.toString(), "c");

    const updated = await getGalleryById(gallery!._id.toString());
    expect(updated!.images.map((i) => i.publicId)).toEqual(["c", "a", "b"]);
  });

  it("does nothing when the gallery doesn't exist", async () => {
    await expect(
      setGalleryCoverImage("000000000000000000000000", "x"),
    ).resolves.not.toThrow();
  });

  it("does not throw for a malformed gallery id", async () => {
    await expect(setGalleryCoverImage("garbage-id", "x")).resolves.not.toThrow();
  });
});
