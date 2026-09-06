import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getLang } from "@/lib/i18n/get-lang";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getArticleBySlug } from "@/lib/db/articles";
import { JsonLd } from "@/components/seo/json-ld";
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
  const [lang, article] = await Promise.all([getLang(), getCachedArticleBySlug(slug)]);
  if (!article) notFound();

  // Articles are Romanian-only content — title/description don't translate
  // with the lang toggle, only the surrounding OG locale does.
  return buildPageMetadata({
    lang,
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
  const [lang, article] = await Promise.all([getLang(), getCachedArticleBySlug(slug)]);

  if (!article) notFound();

  const dict = getDictionary(lang).article;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt,
    image: [article.coverImage.secureUrl],
    datePublished: article.date.toISOString(),
    author: { "@type": "Person", name: "Alexandru Ciobanu" },
    publisher: { "@type": "ProfessionalService", name: "Alexandru Ciobanu Fotografie" },
    mainEntityOfPage: `${getSiteUrl()}/jurnal/${article.slug}`,
  };

  return (
    <>
      <JsonLd id="article-jsonld" data={articleJsonLd} />
      <div className="relative h-[64vh] min-h-95 overflow-hidden">
        <Image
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
            className="mt-4 font-extralight text-[oklch(0.985_0_0)]"
            style={{
              fontSize: "clamp(28px,4vw,56px)",
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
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
        <article className="mx-auto max-w-190 px-6 pt-16 pb-24 lg:px-10 lg:pt-24 lg:pb-35">
          <p
            className="m-0 mb-8 text-xl leading-[1.6] font-light tracking-[-0.01em]"
            style={{ textWrap: "pretty" }}
          >
            {article.excerpt}
          </p>
          {article.body.map((paragraph) => (
            <p
              key={paragraph}
              className="m-0 mb-6.5 text-[17px] leading-[1.85] font-light text-muted2"
              style={{ textWrap: "pretty" }}
            >
              {paragraph}
            </p>
          ))}
          <div className="mt-14 flex flex-wrap gap-7 border-t border-border pt-8">
            <Link href="/jurnal" className="text-link">
              {dict.backToJournal}
            </Link>
            <Link href="/contact" className="text-link-muted">
              {dict.checkAvailability}
            </Link>
          </div>
        </article>
      </div>
    </>
  );
}
