import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { content } from "@/lib/content";
import { getArticleBySlug } from "@/lib/db/articles";
import { JsonLd } from "@/components/seo/json-ld";
import { LoadingImage } from "@/components/media/loading-image";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildArticleMetaDescription } from "@/lib/seo/description";
import { buildArticleImageAlt } from "@/lib/seo/alt-text";
import { getSiteUrl } from "@/lib/site-url";

const dateFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const getCachedArticleBySlug = cache(getArticleBySlug);

export async function generateMetadata({
  params,
}: PageProps<"/jurnal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = await getCachedArticleBySlug(slug);
  if (!article) notFound();

  return buildPageMetadata({
    path: `/jurnal/${article.slug}`,
    title: article.title,
    description: buildArticleMetaDescription(article.excerpt),
    ogType: "article",
    publishedTime: article.date.toISOString(),
    image: {
      url: article.coverImage.secureUrl,
      width: article.coverImage.width,
      height: article.coverImage.height,
      alt: buildArticleImageAlt(article),
    },
  });
}

export default async function ArticlePage({
  params,
}: PageProps<"/jurnal/[slug]">) {
  const { slug } = await params;
  const article = await getCachedArticleBySlug(slug);

  if (!article) notFound();

  const t = content.article;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt,
    image: [article.coverImage.secureUrl],
    datePublished: article.date.toISOString(),
    author: { "@type": "Person", name: content.business.personName },
    publisher: { "@type": "ProfessionalService", name: content.business.name },
    mainEntityOfPage: `${getSiteUrl()}/jurnal/${article.slug}`,
  };

  return (
    <>
      <JsonLd id="article-jsonld" data={articleJsonLd} />
      <div className="relative h-[64vh] min-h-95 overflow-hidden">
        <LoadingImage
          src={article.coverImage.secureUrl}
          alt={buildArticleImageAlt(article)}
          fill
          sizes="100vw"
          className="object-contain"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(oklch(0.145 0 0 / 0.3), oklch(0.145 0 0 / 0.7))",
          }}
        />
        <div className="pointer-events-none absolute right-6 bottom-11 left-6 mx-auto max-w-250">
          <span className="block text-[10.5px] font-medium tracking-[0.3em] text-[oklch(0.9_0_0)] uppercase">
            {article.category}
          </span>
          <h1
            className="mt-4 font-script text-[oklch(0.985_0_0)]"
            style={{
              fontSize: "clamp(36px,5.4vw,72px)",
              fontWeight: 400,
              lineHeight: 1.15,
              letterSpacing: "0",
              textWrap: "balance",
            }}
          >
            {article.title}
          </h1>
          <span className="mt-4 block text-[10.5px] tracking-[0.22em] text-[oklch(0.85_0_0)] uppercase">
            {dateFormatter.format(article.date)}
          </span>
        </div>
      </div>

      <div className="bg-bg">
        <article className="mx-auto max-w-190 px-6 pt-12 pb-16 lg:px-10 lg:pt-16 lg:pb-20">
          <p
            className="m-0 mb-8 font-serif text-[22px] leading-[1.6] lg:text-xl font-light tracking-[-0.01em]"
            style={{ textWrap: "pretty" }}
          >
            {article.excerpt}
          </p>
          {article.body.map((paragraph) => (
            <p
              key={paragraph}
              className="m-0 mb-6.5 font-serif text-[19px] leading-[1.85] lg:text-[17px] font-light text-muted2"
              style={{ textWrap: "pretty" }}
            >
              {paragraph}
            </p>
          ))}
          <div className="mt-14 flex flex-wrap gap-7 border-t border-border pt-8">
            <Link href="/jurnal" className="text-link">
              {t.backToJournal}
            </Link>
            <Link href="/contact" className="text-link-muted">
              {t.checkAvailability}
            </Link>
          </div>
        </article>
      </div>
    </>
  );
}
