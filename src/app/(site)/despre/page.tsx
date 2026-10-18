import type { Metadata } from "next";
import Link from "next/link";
import { content } from "@/lib/content";
import { getEditableContent } from "@/lib/db/editable-content";
import { getSlotPhotos } from "@/lib/db/photos";
import { PHOTOGRAPHER_PORTRAIT } from "@/lib/db/fixed-photos";
import { AtmosphereHero } from "@/components/hero/atmosphere-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { LoadingImage } from "@/components/media/loading-image";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { getSiteUrl } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
  const editable = await getEditableContent();
  return buildPageMetadata({
    path: "/despre",
    title: content.nav.about,
    description: content.seo.about.description,
    image: {
      url: PHOTOGRAPHER_PORTRAIT.secureUrl,
      width: PHOTOGRAPHER_PORTRAIT.width,
      height: PHOTOGRAPHER_PORTRAIT.height,
      alt: editable.about.portraitAlt,
    },
  });
}

export default async function AboutPage() {
  const [editable, heroSlides, portraitPhotos] = await Promise.all([
    getEditableContent(),
    getSlotPhotos("hero-about"),
    getSlotPhotos("portrait-about"),
  ]);
  const t = editable.about;
  const portrait = portraitPhotos[0];
  const bioPhoto = PHOTOGRAPHER_PORTRAIT;

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: content.business.personName,
    jobTitle: content.business.jobTitle,
    image: PHOTOGRAPHER_PORTRAIT.secureUrl,
    url: `${getSiteUrl()}/despre`,
    worksFor: { "@type": "ProfessionalService", name: content.business.name },
  };

  return (
    <>
      <JsonLd id="person-jsonld" data={personJsonLd} />
      <AtmosphereHero
        images={heroSlides}
        alt={content.seo.altFallback}
        title={content.nav.about}
        subtitle={t.heroSubtitle}
      />

      <div className="relative z-1 bg-bg">
        <section className="px-6 py-14 text-center lg:px-10 lg:py-20">
          <h1
            className="mx-auto max-w-[16ch] font-script"
            style={{
              fontSize: "clamp(36px,4.4vw,60px)",
              fontWeight: 400,
              lineHeight: 1.2,
              letterSpacing: "0",
              textWrap: "balance",
            }}
          >
            {t.heroBandTitle}
          </h1>
          <p className="mt-5.5 text-[11px] font-medium tracking-[0.3em] text-muted uppercase">
            {t.heroBandLine1}
            <br />
            {t.heroBandLine2}
          </p>
        </section>

        <section className="px-6 pb-14 lg:px-10 lg:pb-20">
          <div className="mx-auto grid max-w-350 grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(220px,32%)_1fr]">
            <div className="flex flex-col gap-1">
              <span className="text-[13px] font-light tracking-[0.1em] text-muted uppercase">
                {t.forMoreThan}
              </span>
              <span
                className="font-extralight"
                style={{ fontSize: "clamp(72px,10vw,128px)", lineHeight: 0.9, letterSpacing: "-0.03em" }}
              >
                {t.yearsCount}
              </span>
              <span className="text-xl font-light">{t.years}</span>
              <span className="mt-4.5 text-base font-light text-muted2">
                {t.photographEvents}
              </span>
            </div>
            {portrait && (
              <div className="relative h-55 max-h-105 min-h-50 lg:h-[74vh]">
                <LoadingImage
                  src={portrait.secureUrl}
                  alt={content.seo.altFallback}
                  width={portrait.width}
                  height={portrait.height}
                  sizes="(min-width: 1024px) 32vw, 100vw"
                  className="h-full w-full object-contain"
                />
              </div>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-225 px-6 pb-14 lg:px-10 lg:pb-20">
          <h2
            className="m-0 font-extralight"
            style={{ fontSize: "clamp(28px,3.2vw,44px)", letterSpacing: "-0.02em" }}
          >
            {t.capturingTitle}
          </h2>
          <p
            className="mt-6.5 font-serif text-[22px] font-light lg:text-[20px]"
            style={{ lineHeight: 1.6, letterSpacing: "-0.01em", textWrap: "pretty" }}
          >
            {t.capturingParagraph1}
          </p>
          <p className="mt-6.5 font-serif text-[19px] lg:text-[17px] leading-[1.8] font-light text-muted2" style={{ textWrap: "pretty" }}>
            {t.capturingParagraph2}
          </p>
          <p className="mt-5.5 font-serif text-[19px] lg:text-[17px] leading-[1.8] font-light text-muted2" style={{ textWrap: "pretty" }}>
            {t.capturingParagraph3}
          </p>
        </section>
      </div>

      <section className="px-6 py-14 text-center lg:px-10 lg:py-20">
        <h2
          className="m-0 font-extralight text-fg italic"
          style={{ fontSize: "clamp(22px,2.4vw,32px)", letterSpacing: "-0.01em" }}
        >
          {t.authenticHeadingPart1}{" "}
          <span className="not-italic font-light">{t.authenticHeadingEmphasis}</span>{" "}
          {t.authenticHeadingPart2}
        </h2>
        <p className="mt-4.5 text-base font-light tracking-[0.02em] lg:text-sm text-muted italic">
          {t.forCouples}
        </p>
        <p className="mt-1.5 text-base font-light tracking-[0.02em] lg:text-sm text-muted italic">
          {t.honestImages}
        </p>
      </section>

      <div className="relative z-1 bg-bg">
        <section className="mx-auto max-w-225 px-6 pt-10 pb-14 lg:px-10 lg:pt-14 lg:pb-20">
          <div className="grid grid-cols-1 items-start gap-9 lg:grid-cols-[220px_1fr]">
            <div className="relative h-55">
              <LoadingImage
                src={bioPhoto.secureUrl}
                alt={t.portraitAlt}
                width={bioPhoto.width}
                height={bioPhoto.height}
                sizes="(min-width: 1024px) 220px, 100vw"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <h2 className="m-0 mb-5 text-2xl font-extralight tracking-[-0.01em]">
                {t.coupleNames}
              </h2>
              <p className="font-serif text-[19px] lg:text-[17px] leading-[1.8] font-light text-muted2" style={{ textWrap: "pretty" }}>
                {t.bioParagraph}
              </p>
            </div>
          </div>
        </section>
      </div>

      <section className="px-6 py-14 text-center lg:px-10 lg:py-20">
        <div className="mx-auto flex max-w-190 flex-col items-center gap-6.5">
          <h2
            className="m-0 font-extralight text-fg"
            style={{
              fontSize: "clamp(28px,3.2vw,44px)",
              lineHeight: 1.2,
              letterSpacing: "-0.02em",
              textWrap: "balance",
            }}
          >
            {t.goodFitTitle}
          </h2>
          <p
            className="m-0 max-w-[52ch] font-serif text-lg font-light text-muted lg:text-base"
            style={{ lineHeight: 1.8, textWrap: "pretty" }}
          >
            {t.goodFitParagraph}
          </p>
          <Link href="/contact" className="mt-1.5 text-link">
            {content.about.startConversation}
          </Link>
        </div>
      </section>
    </>
  );
}
