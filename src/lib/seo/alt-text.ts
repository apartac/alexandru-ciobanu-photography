import type { Article, Gallery } from "@/lib/db/models";

export function buildGalleryImageAlt(
  gallery: Pick<Gallery, "title" | "category" | "location">,
  index?: number,
): string {
  const base = `${gallery.title} · ${gallery.category} · ${gallery.location}`;
  return index === undefined ? base : `${base} — fotografia ${index + 1}`;
}

export function buildArticleImageAlt(article: Pick<Article, "title">): string {
  return article.title;
}
