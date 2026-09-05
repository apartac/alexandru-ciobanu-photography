import type { Metadata } from "next";
import { getLang } from "@/lib/i18n/get-lang";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getPhotoPool } from "@/lib/db/photos";
import { getArticles } from "@/lib/db/articles";
import { AtmosphereHero } from "@/components/hero/atmosphere-hero";
import { JournalList } from "@/components/journal/journal-list";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const dict = getDictionary(lang);
  return buildPageMetadata({
    lang,
    path: "/jurnal",
    title: dict.nav.journal,
    description: dict.seo.journal.description,
  });
}

export default async function JournalPage() {
  const lang = await getLang();
  const dict = getDictionary(lang);
  const [pool, articles] = await Promise.all([getPhotoPool(), getArticles()]);

  return (
    <>
      <AtmosphereHero
        images={pool.slice(3, 6)}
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
