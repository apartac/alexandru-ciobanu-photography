"use client";

import { useState } from "react";
import type { Photo } from "@/lib/db/models";
import { Lightbox } from "@/components/lightbox/lightbox";
import { LoadingImage } from "@/components/media/loading-image";

// The gallery's own cover/hero image up top is a page-background element
// (title overlaid on it) and stays non-interactive — only the photo grid
// below opens full-screen, since those are the actual photos to browse.
export function GalleryPhotoGrid({
  images,
  alts,
}: {
  images: Photo[];
  alts: string[];
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
        {images.map((image, index) => (
          <button
            key={image.publicId}
            type="button"
            onClick={() => setOpenIndex(index)}
            aria-label={alts[index]}
            className="relative block aspect-[4/5] overflow-hidden border-0 bg-transparent p-0"
          >
            <LoadingImage
              src={image.secureUrl}
              alt={alts[index]}
              fill
              sizes="(min-width: 1024px) 33vw, 50vw"
              className="object-contain"
            />
          </button>
        ))}
      </div>

      {openIndex !== null && (
        <Lightbox
          images={images.map((image, i) => ({ src: image.secureUrl, alt: alts[i] }))}
          index={openIndex}
          onClose={() => setOpenIndex(null)}
          onNavigate={setOpenIndex}
        />
      )}
    </>
  );
}
