import type { Metadata } from "next";
import { content } from "@/lib/content";
import { getEditableContent } from "@/lib/db/editable-content";
import { getSlotPhotos } from "@/lib/db/photos";
import { getArticles } from "@/lib/db/articles";
import { AtmosphereHero } from "@/components/hero/atmosphere-hero";
import { JournalList } from "@/components/journal/journal-list";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: "/jurnal",
    title: content.nav.journal,
    description: content.seo.journal.description,
  });
}

export default async function JournalPage() {
  const [editable, heroPhotos, articles] = await Promise.all([
    getEditableContent(),
    getSlotPhotos("hero-journal"),
    getArticles(),
  ]);

  return (
    <>
      <AtmosphereHero
        images={heroPhotos}
        alt={content.seo.altFallback}
        title={content.nav.journal}
        subtitle={editable.journal.heroSubtitle}
      />

      <div className="relative z-1 bg-bg">
        <section className="px-6 pt-14 pb-16 lg:px-10 lg:pt-20 lg:pb-20">
          <div className="mx-auto max-w-275">
            <JournalList articles={articles} />
          </div>
        </section>
      </div>
    </>
  );
}
