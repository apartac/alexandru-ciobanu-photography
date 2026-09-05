import { getDb } from "./get-db";
import { toObjectId } from "./object-id";
import { slugify } from "@/lib/slugify";
import type { Article, Photo } from "./models";

export async function getArticles(): Promise<Article[]> {
  const db = await getDb();
  return db
    .collection<Article>("articles")
    .find({}, { sort: { date: -1 } })
    .toArray();
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const db = await getDb();
  return db.collection<Article>("articles").findOne({ slug });
}

export async function getArticleById(id: string): Promise<Article | null> {
  const _id = toObjectId(id);
  if (!_id) return null;
  const db = await getDb();
  return db.collection<Article>("articles").findOne({ _id });
}

export interface ArticleInput {
  title: string;
  category: string;
  date: Date;
  excerpt: string;
  body: string[];
}

export async function createArticle(
  input: ArticleInput,
  coverImage: Photo,
): Promise<void> {
  const db = await getDb();
  await db.collection<Omit<Article, "_id">>("articles").insertOne({
    ...input,
    slug: slugify(input.title),
    coverImage,
    createdAt: new Date(),
  });
}

export async function updateArticle(
  id: string,
  input: ArticleInput,
  coverImage?: Photo,
): Promise<void> {
  const _id = toObjectId(id);
  if (!_id) return;
  const db = await getDb();
  const update: Partial<Article> = { ...input, slug: slugify(input.title) };
  if (coverImage) update.coverImage = coverImage;
  await db.collection<Article>("articles").updateOne({ _id }, { $set: update });
}

export async function deleteArticleById(id: string): Promise<void> {
  const _id = toObjectId(id);
  if (!_id) return;
  const db = await getDb();
  await db.collection("articles").deleteOne({ _id });
}
