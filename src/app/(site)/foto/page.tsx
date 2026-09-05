import type { Metadata } from "next";
import { getLang } from "@/lib/i18n/get-lang";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getPhotoPool } from "@/lib/db/photos";
import { getPricingPackages } from "@/lib/db/pricing";
import { getProcessSteps } from "@/lib/db/process-steps";
import { AtmosphereHero } from "@/components/hero/atmosphere-hero";
import { PricingTable } from "@/components/pricing/pricing-table";
import { ProcessSteps } from "@/components/pricing/process-steps";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const dict = getDictionary(lang);
  return buildPageMetadata({
    lang,
    path: "/foto",
    title: dict.nav.photo,
    description: dict.seo.foto.description,
  });
}

export default async function PhotoPricingPage() {
  const lang = await getLang();
  const dict = getDictionary(lang);
  const [pool, packages, steps] = await Promise.all([
    getPhotoPool(),
    getPricingPackages("foto"),
    getProcessSteps(),
  ]);

  return (
    <>
      <AtmosphereHero
        images={pool.slice(9, 12)}
        alt={dict.seo.altFallback}
        title={dict.nav.photo}
        subtitle="Pachete foto pentru 2026"
      />

      <div className="relative z-1 bg-bg">
        <section className="pt-20 px-10 pb-30">
          <div className="mx-auto max-w-300">
            <p className="m-0 max-w-[52ch] text-base leading-[1.8] font-light text-muted" style={{ textWrap: "pretty" }}>
              Pachete foto pentru 2026. Fiecare eveniment e diferit — scrie-mi și
              facem un pachet potrivit lui.
            </p>

            <div className="mt-16">
              <PricingTable packages={packages} ctaLabel={dict.pricing.cta} />
            </div>

            <div className="mt-20">
              <h2 className="m-0 mb-6 text-xl font-normal tracking-[0.04em]">
                Cum lucrăm
              </h2>
              <ProcessSteps steps={steps} />
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
