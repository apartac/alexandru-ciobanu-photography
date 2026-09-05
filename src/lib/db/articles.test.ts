import { beforeEach, describe, expect, it } from "vitest";
import { getDb } from "./get-db";
import {
  getArticles,
  getArticleBySlug,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticleById,
  type ArticleInput,
} from "./articles";
import type { Photo } from "./models";

const COVER: Photo = { publicId: "p1", secureUrl: "https://x/p1", width: 100, height: 100 };
const COVER_2: Photo = { publicId: "p2", secureUrl: "https://x/p2", width: 200, height: 200 };

const INPUT: ArticleInput = {
  title: "Ghid complet pentru organizarea botezului în Bacău",
  category: "Fotografie de botez",
  date: new Date("2026-01-01"),
  excerpt: "Un extras.",
  body: ["Primul paragraf.", "Al doilea paragraf."],
};

beforeEach(async () => {
  const db = await getDb();
  await db.collection("articles").deleteMany({});
});

describe("createArticle", () => {
  it("generates a diacritics-stripped slug from the title", async () => {
    await createArticle(INPUT, COVER);
    const article = await getArticleBySlug("ghid-complet-pentru-organizarea-botezului-in-bacau");
    expect(article).not.toBeNull();
    expect(article!.title).toBe(INPUT.title);
    expect(article!.coverImage).toEqual(COVER);
    expect(article!.createdAt).toBeInstanceOf(Date);
  });

  it("stores the body as an ordered array of paragraphs", async () => {
    await createArticle(INPUT, COVER);
    const article = await getArticleBySlug("ghid-complet-pentru-organizarea-botezului-in-bacau");
    expect(article!.body).toEqual(["Primul paragraf.", "Al doilea paragraf."]);
  });
});

describe("getArticles", () => {
  it("returns articles sorted by date, most recent first", async () => {
    await createArticle({ ...INPUT, title: "Older" }, COVER);
    await createArticle({ ...INPUT, title: "Newer", date: new Date("2026-06-01") }, COVER);

    const articles = await getArticles();
    expect(articles.map((a) => a.title)).toEqual(["Newer", "Older"]);
  });
});

describe("getArticleById", () => {
  it("finds an article by its ObjectId string", async () => {
    await createArticle(INPUT, COVER);
    const bySlug = await getArticleBySlug("ghid-complet-pentru-organizarea-botezului-in-bacau");
    const byId = await getArticleById(bySlug!._id.toString());
    expect(byId?.title).toBe(INPUT.title);
  });

  it("returns null for an id that doesn't exist", async () => {
    await createArticle(INPUT, COVER);
    const fakeId = "000000000000000000000000";
    expect(await getArticleById(fakeId)).toBeNull();
  });

  it("returns null (not a throw) for a malformed id", async () => {
    await expect(getArticleById("not-a-valid-id")).resolves.toBeNull();
  });
});

describe("updateArticle", () => {
  it("updates fields and regenerates the slug when the title changes", async () => {
    await createArticle(INPUT, COVER);
    const original = await getArticleBySlug("ghid-complet-pentru-organizarea-botezului-in-bacau");

    await updateArticle(original!._id.toString(), { ...INPUT, title: "Titlu nou" });

    expect(await getArticleBySlug("ghid-complet-pentru-organizarea-botezului-in-bacau")).toBeNull();
    const updated = await getArticleBySlug("titlu-nou");
    expect(updated?.title).toBe("Titlu nou");
  });

  it("keeps the existing cover image when no new one is provided", async () => {
    await createArticle(INPUT, COVER);
    const original = await getArticleBySlug("ghid-complet-pentru-organizarea-botezului-in-bacau");

    await updateArticle(original!._id.toString(), { ...INPUT, excerpt: "Extras nou" });

    const updated = await getArticleById(original!._id.toString());
    expect(updated?.coverImage).toEqual(COVER);
    expect(updated?.excerpt).toBe("Extras nou");
  });

  it("replaces the cover image when a new one is provided", async () => {
    await createArticle(INPUT, COVER);
    const original = await getArticleBySlug("ghid-complet-pentru-organizarea-botezului-in-bacau");

    await updateArticle(original!._id.toString(), INPUT, COVER_2);

    const updated = await getArticleById(original!._id.toString());
    expect(updated?.coverImage).toEqual(COVER_2);
  });

  it("does not throw and leaves the collection untouched for a malformed id", async () => {
    await createArticle(INPUT, COVER);
    await expect(updateArticle("garbage-id", { ...INPUT, title: "Should not apply" })).resolves.not.toThrow();
    const articles = await getArticles();
    expect(articles).toHaveLength(1);
    expect(articles[0].title).toBe(INPUT.title);
  });
});

describe("deleteArticleById", () => {
  it("removes the article", async () => {
    await createArticle(INPUT, COVER);
    const original = await getArticleBySlug("ghid-complet-pentru-organizarea-botezului-in-bacau");

    await deleteArticleById(original!._id.toString());

    expect(await getArticles()).toEqual([]);
  });

  it("does not throw for a malformed id and does not delete anything else", async () => {
    await createArticle(INPUT, COVER);
    await expect(deleteArticleById("garbage-id")).resolves.not.toThrow();
    expect(await getArticles()).toHaveLength(1);
  });

  it("does not throw when deleting an id that doesn't exist", async () => {
    await expect(deleteArticleById("000000000000000000000000")).resolves.not.toThrow();
  });
});
