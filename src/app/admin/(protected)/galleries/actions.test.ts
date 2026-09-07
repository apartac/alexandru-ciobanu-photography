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

const mockUploadImageFile = vi.fn();
const mockDeleteImageFile = vi.fn();
vi.mock("@/lib/uploads", async () => {
  const actual = await vi.importActual<typeof import("@/lib/uploads")>("@/lib/uploads");
  return {
    ...actual,
    uploadImageFile: (...args: unknown[]) => mockUploadImageFile(...args),
    deleteImageFile: (...args: unknown[]) => mockDeleteImageFile(...args),
  };
});

import { saveGallery, deleteGallery, removeGalleryImage, setGalleryCover } from "./actions";
import {
  getGalleries,
  getGalleryBySlug,
  getGalleryById,
  addGalleryImages as addGalleryImagesDb,
} from "@/lib/db/galleries";
import { getDb } from "@/lib/db/get-db";
import { UploadError } from "@/lib/uploads";

function fakeImageFile(name = "photo.png"): File {
  return new File([new Uint8Array(1000)], name, { type: "image/png" });
}

function formDataFrom(fields: Record<string, string | File>): FormData {
  const fd = new FormData();
  for (const [key, value] of Object.entries(fields)) fd.set(key, value);
  return fd;
}

function formDataWithNewImages(fields: Record<string, string>, files: File[]): FormData {
  const fd = formDataFrom(fields);
  for (const file of files) fd.append("newImages", file);
  return fd;
}

const VALID_FIELDS = {
  title: "Ana & Ștefan",
  category: "Nuntă",
  location: "Săbăoani",
};

beforeEach(async () => {
  authed = true;
  mockRevalidatePath.mockClear();
  mockUploadImageFile.mockReset();
  mockDeleteImageFile.mockReset();
  const db = await getDb();
  await db.collection("galleries").deleteMany({});
  await db.collection("rateLimits").deleteMany({});
});

describe("saveGallery", () => {
  it("rejects when not authenticated", async () => {
    authed = false;
    await expect(
      saveGallery({ status: "idle" }, formDataFrom(VALID_FIELDS)),
    ).rejects.toThrow("UNAUTHORIZED");
    expect(await getGalleries()).toEqual([]);
  });

  it("creates a new gallery with an empty images array", async () => {
    const result = await saveGallery({ status: "idle" }, formDataFrom(VALID_FIELDS));
    expect(result).toEqual({ status: "success" });

    const gallery = await getGalleryBySlug("ana-stefan");
    expect(gallery?.images).toEqual([]);
    expect(mockRevalidatePath).toHaveBeenCalledWith("/portofoliu");
  });

  it("rejects invalid input", async () => {
    const result = await saveGallery(
      { status: "idle" },
      formDataFrom({ ...VALID_FIELDS, location: "" }),
    );
    expect(result.status).toBe("error");
    expect(await getGalleries()).toEqual([]);
  });

  it("updates an existing gallery by id", async () => {
    await saveGallery({ status: "idle" }, formDataFrom(VALID_FIELDS));
    const [created] = await getGalleries();

    await saveGallery(
      { status: "idle" },
      formDataFrom({ ...VALID_FIELDS, title: "Titlu Nou", id: created._id.toString() }),
    );

    expect(await getGalleryBySlug("ana-stefan")).toBeNull();
    expect(await getGalleryBySlug("titlu-nou")).not.toBeNull();
  });
});

describe("deleteGallery", () => {
  it("rejects when not authenticated", async () => {
    await saveGallery({ status: "idle" }, formDataFrom(VALID_FIELDS));
    const [created] = await getGalleries();

    authed = false;
    await expect(deleteGallery(created._id.toString())).rejects.toThrow("UNAUTHORIZED");
    expect(await getGalleries()).toHaveLength(1);
  });

  it("removes the gallery when authenticated", async () => {
    await saveGallery({ status: "idle" }, formDataFrom(VALID_FIELDS));
    const [created] = await getGalleries();

    await deleteGallery(created._id.toString());

    expect(await getGalleries()).toEqual([]);
  });

  it("deletes every one of the gallery's images from Cloudinary", async () => {
    await saveGallery({ status: "idle" }, formDataFrom(VALID_FIELDS));
    const [gallery] = await getGalleries();
    await addGalleryImagesDb(gallery._id.toString(), [
      { publicId: "a", secureUrl: "https://x/a", width: 1, height: 1 },
      { publicId: "b", secureUrl: "https://x/b", width: 1, height: 1 },
    ]);

    await deleteGallery(gallery._id.toString());

    expect(mockDeleteImageFile).toHaveBeenCalledWith("a");
    expect(mockDeleteImageFile).toHaveBeenCalledWith("b");
  });

  it("does not throw for a malformed id", async () => {
    await saveGallery({ status: "idle" }, formDataFrom(VALID_FIELDS));
    await expect(deleteGallery("garbage-id")).resolves.not.toThrow();
    expect(await getGalleries()).toHaveLength(1);
    expect(mockDeleteImageFile).not.toHaveBeenCalled();
  });
});

describe("saveGallery new image uploads", () => {
  it("does not touch Cloudinary when creating a gallery (fields-only, two-step flow)", async () => {
    const result = await saveGallery({ status: "idle" }, formDataFrom(VALID_FIELDS));
    expect(result).toEqual({ status: "success" });
    expect(mockUploadImageFile).not.toHaveBeenCalled();
  });

  it("uploads and appends new images only when saving an existing gallery", async () => {
    await saveGallery({ status: "idle" }, formDataFrom(VALID_FIELDS));
    const [gallery] = await getGalleries();

    mockUploadImageFile
      .mockResolvedValueOnce({ publicId: "a", secureUrl: "https://x/a", width: 1, height: 1 })
      .mockResolvedValueOnce({ publicId: "b", secureUrl: "https://x/b", width: 1, height: 1 });

    const fd = formDataWithNewImages({ ...VALID_FIELDS, id: gallery._id.toString() }, [
      fakeImageFile("a.png"),
      fakeImageFile("b.png"),
    ]);

    const result = await saveGallery({ status: "idle" }, fd);
    expect(result).toEqual({ status: "success" });

    const updated = await getGalleryById(gallery._id.toString());
    expect(updated!.images.map((i) => i.publicId)).toEqual(["a", "b"]);
  });

  it("surfaces an upload error as a form error instead of throwing", async () => {
    await saveGallery({ status: "idle" }, formDataFrom(VALID_FIELDS));
    const [gallery] = await getGalleries();

    mockUploadImageFile.mockRejectedValue(new UploadError("Imaginea depășește 10MB."));
    const fd = formDataWithNewImages({ ...VALID_FIELDS, id: gallery._id.toString() }, [fakeImageFile()]);

    const result = await saveGallery({ status: "idle" }, fd);
    expect(result).toEqual({ status: "error", message: "Imaginea depășește 10MB." });
  });

  it("treats zero-byte files as not provided (e.g. an empty <input> slot in the form)", async () => {
    await saveGallery({ status: "idle" }, formDataFrom(VALID_FIELDS));
    const [gallery] = await getGalleries();

    const fd = formDataWithNewImages({ ...VALID_FIELDS, id: gallery._id.toString() }, [
      new File([], "empty.png", { type: "image/png" }),
    ]);

    const result = await saveGallery({ status: "idle" }, fd);
    expect(result).toEqual({ status: "success" });
    expect(mockUploadImageFile).not.toHaveBeenCalled();
  });

  it("if one of several uploads fails, none of the batch is saved (all-or-nothing, no orphaned partial writes in Mongo)", async () => {
    await saveGallery({ status: "idle" }, formDataFrom(VALID_FIELDS));
    const [gallery] = await getGalleries();

    mockUploadImageFile
      .mockResolvedValueOnce({ publicId: "a", secureUrl: "https://x/a", width: 1, height: 1 })
      .mockRejectedValueOnce(new UploadError("Fișierul trebuie să fie o imagine."));

    const fd = formDataWithNewImages({ ...VALID_FIELDS, id: gallery._id.toString() }, [
      fakeImageFile("a.png"),
      fakeImageFile("b.png"),
    ]);

    const result = await saveGallery({ status: "idle" }, fd);
    expect(result.status).toBe("error");

    const updated = await getGalleryById(gallery._id.toString());
    expect(updated!.images).toEqual([]);
  });
});

describe("removeGalleryImage", () => {
  it("rejects when not authenticated", async () => {
    authed = false;
    await expect(removeGalleryImage("000000000000000000000000", "x")).rejects.toThrow(
      "UNAUTHORIZED",
    );
  });

  it("removes the matching image", async () => {
    await saveGallery({ status: "idle" }, formDataFrom(VALID_FIELDS));
    const [gallery] = await getGalleries();
    await addGalleryImagesDb(gallery._id.toString(), [
      { publicId: "a", secureUrl: "https://x/a", width: 1, height: 1 },
    ]);

    await removeGalleryImage(gallery._id.toString(), "a");

    const updated = await getGalleryById(gallery._id.toString());
    expect(updated!.images).toEqual([]);
    expect(mockDeleteImageFile).toHaveBeenCalledWith("a");
  });
});

describe("setGalleryCover", () => {
  it("rejects when not authenticated", async () => {
    authed = false;
    await expect(setGalleryCover("000000000000000000000000", "x")).rejects.toThrow(
      "UNAUTHORIZED",
    );
  });

  it("moves the chosen image to the front", async () => {
    await saveGallery({ status: "idle" }, formDataFrom(VALID_FIELDS));
    const [gallery] = await getGalleries();
    await addGalleryImagesDb(gallery._id.toString(), [
      { publicId: "a", secureUrl: "https://x/a", width: 1, height: 1 },
      { publicId: "b", secureUrl: "https://x/b", width: 1, height: 1 },
    ]);

    await setGalleryCover(gallery._id.toString(), "b");

    const updated = await getGalleryById(gallery._id.toString());
    expect(updated!.images.map((i) => i.publicId)).toEqual(["b", "a"]);
  });
});

describe("admin rate limiting", () => {
  it("throttles saveGallery after 30 requests within the window", async () => {
    for (let i = 0; i < 30; i++) {
      await saveGallery({ status: "idle" }, formDataFrom(VALID_FIELDS));
    }
    const result = await saveGallery({ status: "idle" }, formDataFrom(VALID_FIELDS));
    expect(result.status).toBe("error");
    expect(result.message).toMatch(/Prea multe cereri/);
  });

  it("throttles deleteGallery (a void action) by throwing once the limit is hit", async () => {
    await saveGallery({ status: "idle" }, formDataFrom(VALID_FIELDS));
    const [gallery] = await getGalleries();

    // saveGallery above already used 1 of the 30 requests in this window.
    for (let i = 0; i < 29; i++) {
      await removeGalleryImage(gallery._id.toString(), "does-not-exist");
    }
    await expect(deleteGallery(gallery._id.toString())).rejects.toThrow("Prea multe cereri");
  });
});
