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

import { addSlotPhotos, deleteSlotPhoto, reorderSlot } from "./actions";
import { getSlotPhotos, appendSlotPhotos } from "@/lib/db/photos";
import { getDb } from "@/lib/db/get-db";
import { UploadError } from "@/lib/uploads";

const PHOTO_A = { publicId: "a", secureUrl: "https://x/a", width: 1, height: 1 };
const PHOTO_B = { publicId: "b", secureUrl: "https://x/b", width: 1, height: 1 };

function fakeImageFile(name = "photo.png"): File {
  return new File([new Uint8Array(1000)], name, { type: "image/png" });
}

function formDataWithFiles(slot: string, files: File[]): FormData {
  const fd = new FormData();
  fd.set("slot", slot);
  for (const file of files) fd.append("files", file);
  return fd;
}

beforeEach(async () => {
  authed = true;
  mockRevalidatePath.mockClear();
  mockUploadImageFile.mockReset();
  mockDeleteImageFile.mockReset();
  const db = await getDb();
  await db.collection("photos").deleteMany({});
  await db.collection("rateLimits").deleteMany({});
});

describe("addSlotPhotos", () => {
  it("rejects when not authenticated", async () => {
    authed = false;
    await expect(
      addSlotPhotos({ status: "idle" }, formDataWithFiles("hero-photo", [fakeImageFile()])),
    ).rejects.toThrow("UNAUTHORIZED");
    expect(await getSlotPhotos("hero-photo")).toEqual([]);
  });

  it("rejects an unknown slot", async () => {
    const result = await addSlotPhotos({ status: "idle" }, formDataWithFiles("not-a-slot", [fakeImageFile()]));
    expect(result.status).toBe("error");
    expect(mockUploadImageFile).not.toHaveBeenCalled();
  });

  it("rejects an empty file list", async () => {
    const result = await addSlotPhotos({ status: "idle" }, formDataWithFiles("hero-photo", []));
    expect(result.status).toBe("error");
  });

  it("uploads and appends, returning the created photos", async () => {
    mockUploadImageFile.mockResolvedValueOnce(PHOTO_A).mockResolvedValueOnce(PHOTO_B);

    const result = await addSlotPhotos(
      { status: "idle" },
      formDataWithFiles("hero-photo", [fakeImageFile("a.png"), fakeImageFile("b.png")]),
    );

    expect(result.status).toBe("success");
    expect(result.added?.map((p) => p.publicId)).toEqual(["a", "b"]);
    expect(await getSlotPhotos("hero-photo")).toEqual([PHOTO_A, PHOTO_B]);
    expect(mockRevalidatePath).toHaveBeenCalledWith("/foto");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/admin/photos");
  });

  it("enforces the one-photo cap on portrait-about", async () => {
    mockUploadImageFile.mockResolvedValueOnce(PHOTO_A);
    await addSlotPhotos({ status: "idle" }, formDataWithFiles("portrait-about", [fakeImageFile()]));

    mockUploadImageFile.mockClear();
    const result = await addSlotPhotos(
      { status: "idle" },
      formDataWithFiles("portrait-about", [fakeImageFile()]),
    );

    expect(result.status).toBe("error");
    expect(mockUploadImageFile).not.toHaveBeenCalled();
    expect(await getSlotPhotos("portrait-about")).toEqual([PHOTO_A]);
  });

  it("if one of several uploads fails, none of the batch is saved", async () => {
    mockUploadImageFile
      .mockResolvedValueOnce(PHOTO_A)
      .mockRejectedValueOnce(new UploadError("Fișierul trebuie să fie o imagine."));

    const result = await addSlotPhotos(
      { status: "idle" },
      formDataWithFiles("hero-photo", [fakeImageFile("a.png"), fakeImageFile("b.png")]),
    );

    expect(result.status).toBe("error");
    expect(await getSlotPhotos("hero-photo")).toEqual([]);
  });

  it("treats zero-byte files as not provided", async () => {
    const fd = new FormData();
    fd.set("slot", "hero-photo");
    fd.append("files", new File([], "empty.png", { type: "image/png" }));
    const result = await addSlotPhotos({ status: "idle" }, fd);
    expect(result.status).toBe("error");
    expect(mockUploadImageFile).not.toHaveBeenCalled();
  });
});

describe("deleteSlotPhoto", () => {
  it("rejects when not authenticated", async () => {
    authed = false;
    await expect(deleteSlotPhoto("000000000000000000000000")).rejects.toThrow("UNAUTHORIZED");
  });

  it("deletes the photo and cleans up Cloudinary", async () => {
    const [created] = await appendSlotPhotos("hero-photo", [PHOTO_A]);
    await deleteSlotPhoto(created.id);

    expect(await getSlotPhotos("hero-photo")).toEqual([]);
    expect(mockDeleteImageFile).toHaveBeenCalledWith("a");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/foto");
  });

  it("does not throw and does not call Cloudinary for a malformed id", async () => {
    await expect(deleteSlotPhoto("garbage-id")).resolves.not.toThrow();
    expect(mockDeleteImageFile).not.toHaveBeenCalled();
  });
});

describe("reorderSlot", () => {
  it("rejects when not authenticated", async () => {
    authed = false;
    await expect(reorderSlot("hero-photo", ["x"])).rejects.toThrow("UNAUTHORIZED");
  });

  it("applies the new order", async () => {
    const [a, b] = await appendSlotPhotos("hero-photo", [PHOTO_A, PHOTO_B]);
    await reorderSlot("hero-photo", [b.id, a.id]);

    const photos = await getSlotPhotos("hero-photo");
    expect(photos.map((p) => p.publicId)).toEqual(["b", "a"]);
    expect(mockRevalidatePath).toHaveBeenCalledWith("/foto");
  });

  it("rejects an unknown slot", async () => {
    await expect(reorderSlot("not-a-slot" as never, ["x"])).rejects.toThrow("Date invalide.");
  });
});

describe("admin rate limiting", () => {
  it("throttles addSlotPhotos after 30 requests within the window", async () => {
    mockUploadImageFile.mockResolvedValue(PHOTO_A);
    for (let i = 0; i < 30; i++) {
      await addSlotPhotos({ status: "idle" }, formDataWithFiles("hero-photo", [fakeImageFile()]));
    }
    const result = await addSlotPhotos(
      { status: "idle" },
      formDataWithFiles("hero-photo", [fakeImageFile()]),
    );
    expect(result.status).toBe("error");
    expect(result.message).toMatch(/Prea multe cereri/);
  });
});
