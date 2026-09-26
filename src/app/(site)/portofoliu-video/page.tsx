import type { Metadata } from "next";
import { content } from "@/lib/content";
import { getEditableContent } from "@/lib/db/editable-content";
import { getSlotPhotos } from "@/lib/db/photos";
import { getVideoItems } from "@/lib/db/video-items";
import { AtmosphereHero } from "@/components/hero/atmosphere-hero";
import { VideoGrid } from "@/components/video/video-grid";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: "/portofoliu-video",
    title: content.nav.videoPortfolio,
    description: content.seo.videoPortfolio.description,
  });
}

export default async function VideoPortfolioPage() {
  const [editable, heroPhotos, items] = await Promise.all([
    getEditableContent(),
    getSlotPhotos("hero-video-portfolio"),
    getVideoItems(),
  ]);

  return (
    <>
      <AtmosphereHero
        images={heroPhotos}
        alt={content.seo.altFallback}
        title={content.nav.videoPortfolio}
        subtitle={editable.videoPortfolio.heroSubtitle}
      />

      <div className="relative z-1 bg-bg">
        <section className="px-6 pt-10 pb-14 lg:px-10 lg:pt-14 lg:pb-20">
          <VideoGrid items={items} />
        </section>
      </div>
    </>
  );
}
