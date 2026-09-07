import type { Metadata } from "next";
import { content as dict } from "@/lib/content";
import { getSlotPhotos } from "@/lib/db/photos";
import { getPricingPackages, getPricingFeatureRows } from "@/lib/db/pricing";
import { getPricingYear } from "@/lib/db/settings";
import { getProcessSteps } from "@/lib/db/process-steps";
import { AtmosphereHero } from "@/components/hero/atmosphere-hero";
import { PricingTable } from "@/components/pricing/pricing-table";
import { ProcessSteps } from "@/components/pricing/process-steps";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: "/foto-video",
    title: dict.nav.photoVideo,
    description: dict.seo.fotoVideo.description,
  });
}

export default async function PhotoVideoPricingPage() {
  const [heroPhotos, rows, packages, steps, pricingYear] = await Promise.all([
    getSlotPhotos("hero-fotovideo"),
    getPricingFeatureRows("foto-video"),
    getPricingPackages("foto-video"),
    getProcessSteps(),
    getPricingYear(),
  ]);

  return (
    <>
      <AtmosphereHero
        images={heroPhotos}
        alt={dict.seo.altFallback}
        title={dict.nav.photoVideo}
        subtitle={`Pachete foto video pentru ${pricingYear}`}
      />

      <div className="relative z-1 bg-bg">
        <section className="pt-20 px-10 pb-30">
          <div className="mx-auto max-w-300">
            <p className="m-0 max-w-[52ch] text-base leading-[1.8] font-light text-muted" style={{ textWrap: "pretty" }}>
              Pachete foto video pentru {pricingYear}. Acoperire completă, cu echipă
              dedicată pentru imagine și film.
            </p>

            <div className="mt-16">
              <PricingTable rows={rows} packages={packages} ctaLabel={dict.pricing.cta} />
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
