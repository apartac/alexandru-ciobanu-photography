import type { Metadata } from "next";
import { getLang } from "@/lib/i18n/get-lang";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getPhotoPool } from "@/lib/db/photos";
import { getGalleries } from "@/lib/db/galleries";
import { getTestimonials } from "@/lib/db/testimonials";
import { AtmosphereHero } from "@/components/hero/atmosphere-hero";
import { WorkGrid } from "@/components/work/work-grid";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const dict = getDictionary(lang);
  return buildPageMetadata({
    lang,
    path: "/portofoliu",
    title: dict.nav.portfolio,
    description: dict.seo.portfolio.description,
  });
}

export default async function WorkPage() {
  const lang = await getLang();
  const dict = getDictionary(lang);
  const [pool, galleries, closingQuotes] = await Promise.all([
    getPhotoPool(),
    getGalleries(),
    getTestimonials("work"),
  ]);
  const closingQuote = closingQuotes[0];

  return (
    <>
      <AtmosphereHero
        images={pool.slice(6, 9)}
        alt={dict.seo.altFallback}
        title={dict.nav.portfolio}
        subtitle={dict.work.heroSubtitle}
      />

      <div className="relative z-1 bg-bg">
        <section className="pt-14 pb-20 lg:pt-20 lg:pb-30">
          <div className="px-6 lg:px-10">
            <WorkGrid galleries={galleries} lang={lang} />
          </div>
          {galleries.length > 6 && (
            <div className="mt-16 text-center">
              <button type="button" className="btn-outline">
                {dict.work.loadMore}
              </button>
            </div>
          )}
        </section>
      </div>

      {closingQuote && (
        <section className="flex min-h-screen flex-col items-end justify-end px-6 pb-6 text-right lg:px-16 lg:pb-16">
          <blockquote
            className="m-0 max-w-205 font-extralight text-[oklch(0.985_0_0)]"
            style={{
              fontSize: "clamp(20px,2.4vw,30px)",
              lineHeight: 1.55,
              letterSpacing: "-0.01em",
              textWrap: "pretty",
            }}
          >
            &bdquo;{closingQuote.text}&rdquo;
          </blockquote>
          <p className="mt-6 text-[10.5px] font-medium tracking-[0.3em] text-[oklch(0.9_0_0)] uppercase">
            {closingQuote.author}
          </p>
        </section>
      )}
    </>
  );
}
