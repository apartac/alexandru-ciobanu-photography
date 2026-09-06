import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { getLang } from "@/lib/i18n/get-lang";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getPhotoPool } from "@/lib/db/photos";
import { getTestimonials } from "@/lib/db/testimonials";
import { HomeHero } from "@/components/hero/home-hero";
import { PhotoMosaic } from "@/components/home/photo-mosaic";
import { TestimonialCarousel } from "@/components/testimonials/testimonial-carousel";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { IntroLoader } from "@/components/intro/intro-loader";
import { INTRO_COOKIE } from "@/components/intro/intro-cookie";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const dict = getDictionary(lang);
  const pool = await getPhotoPool();
  const heroPhoto = pool[0];
  return buildPageMetadata({
    lang,
    path: "/",
    description: dict.seo.home.description,
    image: heroPhoto
      ? {
          url: heroPhoto.secureUrl,
          width: heroPhoto.width,
          height: heroPhoto.height,
          alt: dict.seo.altFallback,
        }
      : undefined,
  });
}

export default async function HomePage() {
  const lang = await getLang();
  const dict = getDictionary(lang);
  const t = dict.home;
  const [pool, testimonials, cookieStore] = await Promise.all([
    getPhotoPool(),
    getTestimonials("home"),
    cookies(),
  ]);
  // Deciding here rather than in the browser is what keeps the loader from
  // arriving after the page it's meant to cover: no cookie means the overlay
  // ships inside the HTML and is opaque from the first paint, and a returning
  // visitor gets no overlay markup at all. The loader sets the cookie itself.
  const showIntro = !cookieStore.has(INTRO_COOKIE);

  return (
    <>
      {showIntro && <IntroLoader />}

      <HomeHero images={pool.slice(0, 3)} alt={dict.seo.altFallback} titleLines={t.heroTitleLines} />

      <div className="relative z-1 bg-bg">
        <section className="mx-auto max-w-245 px-6 py-27.5 lg:px-10">
          <p
            className="m-0 font-extralight"
            style={{
              fontSize: "clamp(20px,2.3vw,30px)",
              lineHeight: 1.6,
              letterSpacing: "-0.01em",
              textWrap: "pretty",
            }}
          >
            {t.intro}
          </p>
        </section>

        <section className="relative pb-10 sm:px-10">
          <PhotoMosaic photos={pool} alt={dict.seo.altFallback} />
          <div className="flex justify-center pt-10">
            <Link href="/portofoliu" className="eyebrow">
              {t.allGalleries}
            </Link>
          </div>
        </section>

        <section className="mx-auto max-w-245 px-6 py-20 lg:px-10 lg:py-27.5">
          <span className="eyebrow text-muted">{t.packagesEyebrow}</span>
          <h2 className="m-0 mt-3 max-w-[24ch] font-extralight" style={{ fontSize: "clamp(28px,3.2vw,44px)", letterSpacing: "-0.02em" }}>
            {t.packagesTitle}
          </h2>
          <div className="mt-12 grid gap-px bg-border sm:grid-cols-2">
            <div className="flex flex-col items-start gap-4 bg-bg2 p-9 outline -outline-offset-1 outline-accent">
              <span className="text-xl font-light text-accent">{dict.nav.photoVideo}</span>
              <p className="m-0 text-sm leading-[1.7] font-light text-muted2">
                {t.photoVideoPackageDescription}
              </p>
              <Link href="/foto-video" className="text-link mt-2">
                {t.viewPackages}
              </Link>
            </div>
            <div className="flex flex-col items-start gap-4 bg-bg p-9 outline -outline-offset-1 outline-border3">
              <span className="text-xl font-light">{dict.nav.photo}</span>
              <p className="m-0 text-sm leading-[1.7] font-light text-muted2">
                {t.photoPackageDescription}
              </p>
              <Link href="/foto" className="text-link mt-2">
                {t.viewPackages}
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-225 px-6 py-65 text-center lg:px-10">
          <TestimonialCarousel
            items={testimonials.map((testimonial) => ({
              text: testimonial.text,
              author: testimonial.author,
            }))}
          />
        </section>
      </div>
    </>
  );
}
