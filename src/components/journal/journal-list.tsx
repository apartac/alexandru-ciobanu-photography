import Link from "next/link";
import type { Article } from "@/lib/db/models";
import { buildArticleImageAlt } from "@/lib/seo/alt-text";
import { LoadingImage } from "@/components/media/loading-image";

// Articles are Romanian-only content (see the site-design-system skill and
// the seed data) — the date is formatted RO regardless of the lang toggle,
// consistent with the rest of the article not translating either.
const dateFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function JournalList({ articles }: { articles: Article[] }) {
  return (
    <div className="flex flex-col border-t border-border">
      {articles.map((article) => (
        <Link
          key={article.slug}
          href={`/jurnal/${article.slug}`}
          className="grid grid-cols-1 items-center gap-3.5 border-b border-border py-9 lg:grid-cols-[150px_1fr_220px] lg:gap-8"
        >
          <span className="text-[10.5px] tracking-[0.2em] text-muted uppercase">
            {dateFormatter.format(article.date)}
          </span>
          <span className="flex min-w-0 flex-col gap-2.5">
            <span
              className="font-extralight tracking-[-0.01em]"
              style={{ fontSize: "clamp(20px,2vw,28px)", textWrap: "pretty" }}
            >
              {article.title}
            </span>
            <span
              className="text-base leading-[1.7] font-light text-muted lg:text-sm"
              style={{ textWrap: "pretty" }}
            >
              {article.excerpt}
            </span>
          </span>
          <div className="relative h-27.5">
            <LoadingImage
              src={article.coverImage.secureUrl}
              alt={buildArticleImageAlt(article)}
              width={article.coverImage.width}
              height={article.coverImage.height}
              className="h-full w-full object-contain"
            />
          </div>
        </Link>
      ))}
    </div>
  );
}
