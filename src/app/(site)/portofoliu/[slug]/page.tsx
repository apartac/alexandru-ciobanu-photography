import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getLang } from "@/lib/i18n/get-lang";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getGalleryBySlug } from "@/lib/db/galleries";
import { JsonLd } from "@/components/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildGalleryMetaDescription } from "@/lib/seo/description";
import { buildGalleryImageAlt } from "@/lib/seo/alt-text";
import { getSiteUrl } from "@/lib/site-url";

const getCachedGalleryBySlug = cache(getGalleryBySlug);

export async function generateMetadata({
  params,
}: PageProps<"/portofoliu/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [lang, gallery] = await Promise.all([getLang(), getCachedGalleryBySlug(slug)]);
  if (!gallery) notFound();

  const dict = getDictionary(lang);
  const cover = gallery.images[0];
  return buildPageMetadata({
    lang,
    path: `/portofoliu/${gallery.slug}`,
    title: gallery.title[lang],
    description: buildGalleryMetaDescription(gallery, lang, dict.seo.gallery.descriptionSuffix),
    image: cover
      ? {
          url: cover.secureUrl,
          width: cover.width,
          height: cover.height,
          alt: buildGalleryImageAlt(gallery, lang),
        }
      : undefined,
  });
}

export default async function GalleryPage({
  params,
}: PageProps<"/portofoliu/[slug]">) {
  const { slug } = await params;
  const [lang, gallery] = await Promise.all([getLang(), getCachedGalleryBySlug(slug)]);

  if (!gallery) notFound();

  const dict = getDictionary(lang);
  const cover = gallery.images[0];
  const meta = `${gallery.category[lang]} · ${gallery.location}`;

  const galleryJsonLd = {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: gallery.title[lang],
    description: buildGalleryMetaDescription(gallery, lang, dict.seo.gallery.descriptionSuffix),
    url: `${getSiteUrl()}/portofoliu/${gallery.slug}`,
    image: gallery.images.map((image) => image.secureUrl),
  };

  return (
    <>
      <JsonLd id="gallery-jsonld" data={galleryJsonLd} />
      <div className="relative h-[70vh] min-h-100 overflow-hidden">
        {cover && (
          <Image
            src={cover.secureUrl}
            alt={buildGalleryImageAlt(gallery, lang)}
            fill
            sizes="100vw"
            className="object-cover"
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
            style={{ fontSize: "clamp(40px,6vw,96px)", lineHeight: 1, fontWeight: 700 }}
          >
            {gallery.title[lang]}
          </h1>
        </div>
      </div>

      <div className="bg-bg px-6 py-16 lg:px-10 lg:py-20">
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
          {gallery.images.map((image, index) => (
            <div key={image.publicId} className="relative aspect-[4/5] overflow-hidden">
              <Image
                src={image.secureUrl}
                alt={buildGalleryImageAlt(gallery, lang, index)}
                fill
                sizes="(min-width: 1024px) 33vw, 50vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>

        <div className="mt-14 flex justify-center">
          <Link href="/portofoliu" className="text-link">
            {dict.work.backToPortfolio}
          </Link>
        </div>
      </div>
    </>
  );
}
