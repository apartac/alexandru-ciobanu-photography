import type { Metadata } from "next";
import { content as dict } from "@/lib/content";
import { getSlotPhotos } from "@/lib/db/photos";
import { getArticles } from "@/lib/db/articles";
import { AtmosphereHero } from "@/components/hero/atmosphere-hero";
import { JournalList } from "@/components/journal/journal-list";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: "/jurnal",
    title: dict.nav.journal,
    description: dict.seo.journal.description,
  });
}

export default async function JournalPage() {
  const [heroPhotos, articles] = await Promise.all([
    getSlotPhotos("hero-journal"),
    getArticles(),
  ]);

  return (
    <>
      <AtmosphereHero
        images={heroPhotos}
        alt={dict.seo.altFallback}
        title={dict.nav.journal}
        subtitle={dict.journal.heroSubtitle}
      />

      <div className="relative z-1 bg-bg">
        <section className="pt-20 px-10 pb-30">
          <div className="mx-auto max-w-275">
            <JournalList articles={articles} />
          </div>
        </section>
      </div>
    </>
  );
}
