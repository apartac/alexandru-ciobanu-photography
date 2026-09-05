import type { MetadataRoute } from "next";
import { getGalleries } from "@/lib/db/galleries";
import { getArticles } from "@/lib/db/articles";
import { buildSitemapEntries } from "@/lib/seo/sitemap-entries";
import { getSiteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [galleries, articles] = await Promise.all([getGalleries(), getArticles()]);
  return buildSitemapEntries({ galleries, articles }, getSiteUrl());
}
