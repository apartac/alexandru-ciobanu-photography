import type { MetadataRoute } from "next";

export interface SitemapGalleryInput {
  slug: string;
}

export interface SitemapArticleInput {
  slug: string;
  date: Date;
}

const STATIC_ROUTES: Array<{
  path: string;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/portofoliu", changeFrequency: "weekly", priority: 0.8 },
  { path: "/portofoliu-video", changeFrequency: "weekly", priority: 0.8 },
  { path: "/jurnal", changeFrequency: "weekly", priority: 0.8 },
  { path: "/despre", changeFrequency: "monthly", priority: 0.6 },
  { path: "/foto", changeFrequency: "monthly", priority: 0.6 },
  { path: "/foto-video", changeFrequency: "monthly", priority: 0.6 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.5 },
];

export function buildSitemapEntries(
  { galleries, articles }: { galleries: SitemapGalleryInput[]; articles: SitemapArticleInput[] },
  siteUrl: string,
): MetadataRoute.Sitemap {
  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map(({ path, changeFrequency, priority }) => ({
    url: `${siteUrl}${path}`,
    changeFrequency,
    priority,
  }));

  // Gallery has no createdAt/updatedAt field, so lastModified is omitted
  // here rather than invented.
  const galleryEntries: MetadataRoute.Sitemap = galleries.map(({ slug }) => ({
    url: `${siteUrl}/portofoliu/${slug}`,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const articleEntries: MetadataRoute.Sitemap = articles.map(({ slug, date }) => ({
    url: `${siteUrl}/jurnal/${slug}`,
    lastModified: date,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticEntries, ...galleryEntries, ...articleEntries];
}
