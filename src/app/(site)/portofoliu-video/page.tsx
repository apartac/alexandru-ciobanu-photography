import type { Metadata } from "next";
import { content as dict } from "@/lib/content";
import { getSlotPhotos } from "@/lib/db/photos";
import { getVideoItems } from "@/lib/db/video-items";
import { AtmosphereHero } from "@/components/hero/atmosphere-hero";
import { VideoGrid } from "@/components/video/video-grid";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: "/portofoliu-video",
    title: dict.nav.videoPortfolio,
    description: dict.seo.videoPortfolio.description,
  });
}

export default async function VideoPortfolioPage() {
  const [heroPhotos, items] = await Promise.all([
    getSlotPhotos("hero-video-portfolio"),
    getVideoItems(),
  ]);

  return (
    <>
      <AtmosphereHero
        images={heroPhotos}
        alt={dict.seo.altFallback}
        title={dict.nav.videoPortfolio}
        subtitle={dict.videoPortfolio.heroSubtitle}
      />

      <div className="relative z-1 bg-bg">
        <section className="px-6 pt-14 pb-20 lg:px-10 lg:pt-20 lg:pb-30">
          <VideoGrid items={items} />
        </section>
      </div>
    </>
  );
}
