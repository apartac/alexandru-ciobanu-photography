import type { Lang } from "@/lib/i18n/get-lang";
import type { Gallery } from "@/lib/db/models";

export function buildGalleryMetaDescription(
  gallery: Pick<Gallery, "category" | "location">,
  lang: Lang,
  suffix: string,
): string {
  return `${gallery.category[lang]} · ${gallery.location} — ${suffix}`;
}

const DEFAULT_MAX_LENGTH = 155;

// Truncates on a word boundary so descriptions never end mid-word; leaves
// short excerpts untouched (no trailing ellipsis added unnecessarily).
export function buildArticleMetaDescription(excerpt: string, maxLength: number = DEFAULT_MAX_LENGTH): string {
  if (excerpt.length <= maxLength) return excerpt;

  const truncated = excerpt.slice(0, maxLength);
  const lastSpace = truncated.lastIndexOf(" ");
  const cut = lastSpace > 0 ? truncated.slice(0, lastSpace) : truncated;
  return `${cut.trimEnd()}…`;
}
