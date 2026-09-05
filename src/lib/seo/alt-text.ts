import type { Lang } from "@/lib/i18n/get-lang";
import type { Article, Gallery } from "@/lib/db/models";

export function buildGalleryImageAlt(
  gallery: Pick<Gallery, "title" | "category" | "location">,
  lang: Lang,
  index?: number,
): string {
  const base = `${gallery.title[lang]} · ${gallery.category[lang]} · ${gallery.location}`;
  return index === undefined ? base : `${base} — fotografia ${index + 1}`;
}

export function buildArticleImageAlt(article: Pick<Article, "title">): string {
  return article.title;
}
