"use client";

import { useState } from "react";
import { getHeightVariant, type HeightVariant } from "@/lib/masonry";
import type { Photo } from "@/lib/db/models";
import { Lightbox } from "@/components/lightbox/lightbox";
import { LoadingImage } from "@/components/media/loading-image";
import { ScrollReveal } from "@/components/motion/scroll-reveal";

const HEIGHT_CLASSES: Record<HeightVariant, string> = {
  short: "h-32 sm:h-40 lg:h-70",
  base: "h-36 sm:h-44 lg:h-80",
  tall: "h-40 sm:h-48 lg:h-90",
};

export function PhotoMosaic({ photos, alt }: { photos: Photo[]; alt: string }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <>
      <div className="columns-2 gap-1 sm:columns-3 lg:columns-4">
        {photos.map((photo, i) => (
          <ScrollReveal
            key={photo.publicId}
            delayMs={(i % 4) * 90}
            className={`mb-1 overflow-hidden break-inside-avoid ${HEIGHT_CLASSES[getHeightVariant(i)]}`}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(i)}
              aria-label={alt}
              className="relative block h-full w-full cursor-pointer border-0 bg-transparent p-0"
            >
              <LoadingImage
                src={photo.secureUrl}
                alt={alt}
                width={photo.width}
                height={photo.height}
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                className="h-full w-full object-contain transition-transform duration-500 ease-out pointer-fine:hover:scale-[1.06]"
              />
            </button>
          </ScrollReveal>
        ))}
      </div>

      {openIndex !== null && (
        <Lightbox
          images={photos.map((photo) => ({ src: photo.secureUrl, alt }))}
          index={openIndex}
          onClose={() => setOpenIndex(null)}
          onNavigate={setOpenIndex}
        />
      )}
    </>
  );
}
