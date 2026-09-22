import type { Metadata } from "next";
import { content } from "@/lib/content";
import { getEditableContent } from "@/lib/db/editable-content";
import { getSlotPhotos } from "@/lib/db/photos";
import { getGalleries } from "@/lib/db/galleries";
import { getTestimonials } from "@/lib/db/testimonials";
import { AtmosphereHero } from "@/components/hero/atmosphere-hero";
import { WorkGrid } from "@/components/work/work-grid";
import { ClosingQuoteCarousel } from "@/components/testimonials/closing-quote-carousel";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: "/portofoliu",
    title: content.nav.portfolio,
    description: content.seo.portfolio.description,
  });
}

export default async function WorkPage() {
  const [editable, heroPhotos, galleries, closingQuotes] = await Promise.all([
    getEditableContent(),
    getSlotPhotos("hero-portfolio"),
    getGalleries(),
    getTestimonials("work"),
  ]);

  return (
    <>
      <AtmosphereHero
        images={heroPhotos}
        alt={content.seo.altFallback}
        title={content.nav.portfolio}
        subtitle={editable.work.heroSubtitle}
      />

      <div className="relative z-1 bg-bg">
        <section className="pt-14 pb-20 lg:pt-20 lg:pb-30">
          <div className="px-6 lg:px-10">
            <WorkGrid galleries={galleries} />
          </div>
          {galleries.length > 6 && (
            <div className="mt-16 text-center">
              <button type="button" className="btn-outline">
                {content.work.loadMore}
              </button>
            </div>
          )}
        </section>
      </div>

      {closingQuotes.length > 0 && (
        <section className="flex min-h-screen flex-col items-end justify-end px-6 pb-6 lg:px-16 lg:pb-16">
          <ClosingQuoteCarousel
            quotes={closingQuotes.map((quote) => ({ text: quote.text, author: quote.author }))}
          />
        </section>
      )}
    </>
  );
}
