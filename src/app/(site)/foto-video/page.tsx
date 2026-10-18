import type { Metadata } from "next";
import { content } from "@/lib/content";
import { getEditableContent } from "@/lib/db/editable-content";
import { interpolate } from "@/lib/content/interpolate";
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
    title: content.nav.photoVideo,
    description: content.seo.fotoVideo.description,
  });
}

export default async function PhotoVideoPricingPage() {
  const [editable, heroPhotos, rows, packages, steps, pricingYear] = await Promise.all([
    getEditableContent(),
    getSlotPhotos("hero-fotovideo"),
    getPricingFeatureRows("foto-video"),
    getPricingPackages("foto-video"),
    getProcessSteps(),
    getPricingYear(),
  ]);
  const t = editable.fotoVideo;

  return (
    <>
      <AtmosphereHero
        images={heroPhotos}
        alt={content.seo.altFallback}
        title={content.nav.photoVideo}
        subtitle={interpolate(t.subtitleTemplate, { pricingYear })}
      />

      <div className="relative z-1 bg-bg">
        <section className="px-6 pt-14 pb-16 lg:px-10 lg:pt-20 lg:pb-20">
          <div className="mx-auto max-w-300">
            <p className="m-0 max-w-[52ch] text-lg lg:text-base leading-[1.8] font-light text-muted" style={{ textWrap: "pretty" }}>
              {interpolate(t.intro, { pricingYear })}
            </p>

            <div className="mt-10">
              <PricingTable rows={rows} packages={packages} ctaLabel={content.pricing.cta} />
            </div>

            <div className="mt-14">
              <h2 className="m-0 mb-6 text-xl font-normal tracking-[0.04em]">
                {t.processHeading}
              </h2>
              <ProcessSteps steps={steps} />
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
