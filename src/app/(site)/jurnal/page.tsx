import { getLang } from "@/lib/i18n/get-lang";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getPhotoPool } from "@/lib/db/photos";
import { getArticles } from "@/lib/db/articles";
import { AtmosphereHero } from "@/components/hero/atmosphere-hero";
import { JournalList } from "@/components/journal/journal-list";

export default async function JournalPage() {
  const lang = await getLang();
  const dict = getDictionary(lang);
  const [pool, articles] = await Promise.all([getPhotoPool(), getArticles()]);

  return (
    <>
      <AtmosphereHero
        images={pool.slice(3, 6)}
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
