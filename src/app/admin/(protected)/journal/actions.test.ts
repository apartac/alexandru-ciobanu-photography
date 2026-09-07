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

import { saveArticle, deleteArticle } from "./actions";
import { getArticles, getArticleBySlug } from "@/lib/db/articles";
import { getDb } from "@/lib/db/get-db";
import { UploadError } from "@/lib/uploads";

function fakeImageFile(): File {
  return new File([new Uint8Array(1000)], "cover.png", { type: "image/png" });
}

function formDataFrom(fields: Record<string, string | File>): FormData {
  const fd = new FormData();
  for (const [key, value] of Object.entries(fields)) fd.set(key, value);
  return fd;
}

const COVER = { publicId: "articles/x", secureUrl: "https://x/x.jpg", width: 800, height: 600 };

const VALID_FIELDS = {
  title: "Titlu articol",
  category: "Sfaturi",
  date: "2026-01-01",
  excerpt: "Extras.",
  bodyText: "Primul paragraf.\n\nAl doilea paragraf.",
};

beforeEach(async () => {
  authed = true;
  mockRevalidatePath.mockClear();
  mockUploadImageFile.mockReset();
  mockUploadImageFile.mockResolvedValue(COVER);
  mockDeleteImageFile.mockReset();
  const db = await getDb();
  await db.collection("articles").deleteMany({});
  await db.collection("rateLimits").deleteMany({});
});

describe("saveArticle", () => {
  it("rejects when not authenticated, before touching the database", async () => {
    authed = false;
    await expect(
      saveArticle({ status: "idle" }, formDataFrom({ ...VALID_FIELDS, cover: fakeImageFile() })),
    ).rejects.toThrow("UNAUTHORIZED");
    expect(await getArticles()).toEqual([]);
  });

  it("creates a new article with an uploaded cover image", async () => {
    const result = await saveArticle(
      { status: "idle" },
      formDataFrom({ ...VALID_FIELDS, cover: fakeImageFile() }),
    );
    expect(result).toEqual({ status: "success" });

    const articles = await getArticles();
    expect(articles).toHaveLength(1);
    expect(articles[0].coverImage).toEqual(COVER);
    expect(articles[0].body).toEqual(["Primul paragraf.", "Al doilea paragraf."]);

    expect(mockRevalidatePath).toHaveBeenCalledWith("/admin/journal");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/jurnal");
  });

  it("rejects creating an article with no cover image", async () => {
    const result = await saveArticle({ status: "idle" }, formDataFrom(VALID_FIELDS));
    expect(result.status).toBe("error");
    expect(await getArticles()).toEqual([]);
  });

  it("rejects invalid form input", async () => {
    const result = await saveArticle(
      { status: "idle" },
      formDataFrom({ ...VALID_FIELDS, title: "", cover: fakeImageFile() }),
    );
    expect(result.status).toBe("error");
  });

  it("updates an existing article without requiring a new cover image", async () => {
    await saveArticle({ status: "idle" }, formDataFrom({ ...VALID_FIELDS, cover: fakeImageFile() }));
    const [created] = await getArticles();

    mockUploadImageFile.mockClear();
    const result = await saveArticle(
      { status: "idle" },
      formDataFrom({ ...VALID_FIELDS, title: "Titlu editat", id: created._id.toString() }),
    );

    expect(result).toEqual({ status: "success" });
    expect(mockUploadImageFile).not.toHaveBeenCalled();
    expect(mockDeleteImageFile).not.toHaveBeenCalled();

    const updated = await getArticleBySlug("titlu-editat");
    expect(updated?.coverImage).toEqual(COVER);
  });

  it("deletes the old cover image from Cloudinary when it's replaced by a new one", async () => {
    await saveArticle({ status: "idle" }, formDataFrom({ ...VALID_FIELDS, cover: fakeImageFile() }));
    const [created] = await getArticles();

    const NEW_COVER = { publicId: "articles/y", secureUrl: "https://x/y.jpg", width: 800, height: 600 };
    mockUploadImageFile.mockResolvedValueOnce(NEW_COVER);

    await saveArticle(
      { status: "idle" },
      formDataFrom({ ...VALID_FIELDS, cover: fakeImageFile(), id: created._id.toString() }),
    );

    expect(mockDeleteImageFile).toHaveBeenCalledWith(COVER.publicId);
    const updated = await getArticleBySlug("titlu-articol");
    expect(updated?.coverImage).toEqual(NEW_COVER);
  });

  it("surfaces an upload error as a form error instead of throwing", async () => {
    mockUploadImageFile.mockRejectedValue(new UploadError("Fișierul trebuie să fie o imagine."));

    const result = await saveArticle(
      { status: "idle" },
      formDataFrom({ ...VALID_FIELDS, cover: fakeImageFile() }),
    );
    expect(result).toEqual({ status: "error", message: "Fișierul trebuie să fie o imagine." });
  });

  it("does not throw for a malformed id on the update path (reports success but touches nothing, matching the update-by-id contract elsewhere)", async () => {
    const result = await saveArticle(
      { status: "idle" },
      formDataFrom({ ...VALID_FIELDS, id: "garbage-id" }),
    );
    expect(result).toEqual({ status: "success" });
    expect(await getArticles()).toEqual([]);
  });

  it("treats a zero-byte cover file the same as no cover file", async () => {
    const fd = formDataFrom(VALID_FIELDS);
    fd.set("cover", new File([], "empty.png", { type: "image/png" }));
    const result = await saveArticle({ status: "idle" }, fd);
    expect(result.status).toBe("error");
    expect(mockUploadImageFile).not.toHaveBeenCalled();
  });
});

describe("deleteArticle", () => {
  it("rejects when not authenticated", async () => {
    await saveArticle({ status: "idle" }, formDataFrom({ ...VALID_FIELDS, cover: fakeImageFile() }));
    const [created] = await getArticles();

    authed = false;
    await expect(deleteArticle(created._id.toString())).rejects.toThrow("UNAUTHORIZED");
    expect(await getArticles()).toHaveLength(1);
  });

  it("removes the article when authenticated", async () => {
    await saveArticle({ status: "idle" }, formDataFrom({ ...VALID_FIELDS, cover: fakeImageFile() }));
    const [created] = await getArticles();

    await deleteArticle(created._id.toString());

    expect(await getArticles()).toEqual([]);
  });

  it("deletes the cover image from Cloudinary along with the article", async () => {
    await saveArticle({ status: "idle" }, formDataFrom({ ...VALID_FIELDS, cover: fakeImageFile() }));
    const [created] = await getArticles();

    await deleteArticle(created._id.toString());

    expect(mockDeleteImageFile).toHaveBeenCalledWith(COVER.publicId);
  });

  it("does not throw for a malformed id", async () => {
    await saveArticle({ status: "idle" }, formDataFrom({ ...VALID_FIELDS, cover: fakeImageFile() }));
    await expect(deleteArticle("garbage-id")).resolves.not.toThrow();
    expect(await getArticles()).toHaveLength(1);
    expect(mockDeleteImageFile).not.toHaveBeenCalled();
  });
});

describe("admin rate limiting", () => {
  it("throttles saveArticle after 30 requests within the window", async () => {
    for (let i = 0; i < 30; i++) {
      await saveArticle({ status: "idle" }, formDataFrom({ ...VALID_FIELDS, cover: fakeImageFile() }));
    }
    const result = await saveArticle(
      { status: "idle" },
      formDataFrom({ ...VALID_FIELDS, cover: fakeImageFile() }),
    );
    expect(result.status).toBe("error");
    expect(result.message).toMatch(/Prea multe cereri/);
  });
});
