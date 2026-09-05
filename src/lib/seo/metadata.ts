import type { Metadata } from "next";
import type { Lang } from "@/lib/i18n/get-lang";
import { getSiteUrl } from "@/lib/site-url";

export interface PageImage {
  url: string;
  width: number;
  height: number;
  alt: string;
}

export interface BuildPageMetadataInput {
  lang: Lang;
  path: string;
  title?: string;
  description: string;
  image?: PageImage;
  ogType?: "website" | "article";
  publishedTime?: string;
}

const OG_LOCALE: Record<Lang, string> = { ro: "ro_RO", en: "en_US" };

// Next.js merges metadata across nested segments field-by-field, but
// `openGraph`/`twitter` are replaced wholesale (not deep-merged) by any
// child segment that sets them — so siteName/locale/type must be repeated
// here on every page rather than relying on inheritance from the root
// layout. See node_modules/next/dist/docs/.../generate-metadata.md,
// "Overwriting fields".
export function buildPageMetadata({
  lang,
  path,
  title,
  description,
  image,
  ogType = "website",
  publishedTime,
}: BuildPageMetadataInput): Metadata {
  const url = `${getSiteUrl()}${path}`;
  const images = image
    ? [{ url: image.url, width: image.width, height: image.height, alt: image.alt }]
    : undefined;
  // Next's per-segment metadata merge checks `'title' in metadata` (a plain
  // `for...in`), not whether the value is truthy — a literal `title:
  // undefined` key still counts as "this segment sets a title" and wipes
  // out the root layout's title.default/template. Omitting the key
  // entirely (rather than setting it to undefined) is required so pages
  // without their own title genuinely inherit the layout's default.
  const titleField = title !== undefined ? { title } : {};

  return {
    ...titleField,
    description,
    alternates: { canonical: url },
    openGraph: {
      siteName: "Alexandru Ciobanu",
      locale: OG_LOCALE[lang],
      type: ogType,
      ...titleField,
      description,
      url,
      images,
      ...(ogType === "article" && publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      ...titleField,
      description,
      images,
    },
  };
}
