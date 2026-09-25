import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { content } from "@/lib/content";
import { getGalleryBySlug } from "@/lib/db/galleries";
import { JsonLd } from "@/components/seo/json-ld";
import { GalleryPhotoGrid } from "@/components/work/gallery-photo-grid";
import { LoadingImage } from "@/components/media/loading-image";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildGalleryMetaDescription } from "@/lib/seo/description";
import { buildGalleryImageAlt } from "@/lib/seo/alt-text";
import { getSiteUrl } from "@/lib/site-url";

const getCachedGalleryBySlug = cache(getGalleryBySlug);

export async function generateMetadata({
  params,
}: PageProps<"/portofoliu/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const gallery = await getCachedGalleryBySlug(slug);
  if (!gallery) notFound();

  const cover = gallery.images[0];
  return buildPageMetadata({
    path: `/portofoliu/${gallery.slug}`,
    title: gallery.title,
    description: buildGalleryMetaDescription(gallery, content.seo.gallery.descriptionSuffix),
    image: cover
      ? {
          url: cover.secureUrl,
          width: cover.width,
          height: cover.height,
          alt: buildGalleryImageAlt(gallery),
        }
      : undefined,
  });
}

export default async function GalleryPage({
  params,
}: PageProps<"/portofoliu/[slug]">) {
  const { slug } = await params;
  const gallery = await getCachedGalleryBySlug(slug);

  if (!gallery) notFound();

  const cover = gallery.images[0];
  const meta = `${gallery.category} · ${gallery.location}`;

  const galleryJsonLd = {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: gallery.title,
    description: buildGalleryMetaDescription(gallery, content.seo.gallery.descriptionSuffix),
    url: `${getSiteUrl()}/portofoliu/${gallery.slug}`,
    image: gallery.images.map((image) => image.secureUrl),
  };

  return (
    <>
      <JsonLd id="gallery-jsonld" data={galleryJsonLd} />
      <div className="relative h-[70vh] min-h-100 overflow-hidden">
        {cover && (
          <LoadingImage
            src={cover.secureUrl}
            alt={buildGalleryImageAlt(gallery)}
            fill
            sizes="100vw"
            className="object-contain"
            preload
          />
        )}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(oklch(0.145 0 0 / 0.2), oklch(0.145 0 0 / 0.75))",
          }}
        />
        <div className="pointer-events-none absolute right-6 bottom-10 left-6">
          <span className="eyebrow text-[oklch(0.9_0_0)]">{meta}</span>
          <h1
            className="mt-4 font-script text-[oklch(0.985_0_0)]"
            style={{ fontSize: "clamp(40px,6vw,96px)", lineHeight: 1, fontWeight: 400 }}
          >
            {gallery.title}
          </h1>
        </div>
      </div>

      <div className="bg-bg px-6 py-16 lg:px-10 lg:py-20">
        <GalleryPhotoGrid
          images={gallery.images}
          alts={gallery.images.map((_, index) => buildGalleryImageAlt(gallery, index))}
        />

        <div className="mt-14 flex justify-center">
          <Link href="/portofoliu" className="text-link">
            {content.work.backToPortfolio}
          </Link>
        </div>
      </div>
    </>
  );
}
