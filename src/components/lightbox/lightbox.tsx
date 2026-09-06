"use client";

import { useCallback, useEffect } from "react";
import Image from "next/image";

export interface LightboxImage {
  src: string;
  alt: string;
}

// Full-screen photo viewer: click a thumbnail elsewhere to open, click the
// backdrop/X or press Escape to close, arrow keys (or the on-screen arrows)
// step through the same set of photos without closing.
export function Lightbox({
  images,
  index,
  onClose,
  onNavigate,
}: {
  images: LightboxImage[];
  index: number;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}) {
  const image = images[index];

  const goPrev = useCallback(() => {
    onNavigate((index - 1 + images.length) % images.length);
  }, [index, images.length, onNavigate]);

  const goNext = useCallback(() => {
    onNavigate((index + 1) % images.length);
  }, [index, images.length, onNavigate]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft" && images.length > 1) goPrev();
      else if (e.key === "ArrowRight" && images.length > 1) goNext();
    }
    document.addEventListener("keydown", handleKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose, goPrev, goNext, images.length]);

  if (!image) return null;

  return (
    <div className="fixed inset-0 z-9999 bg-black/95" onClick={onClose}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        aria-label="Închide"
        className="absolute top-20 right-6 flex h-10 w-10 items-center justify-center rounded-full border-0 bg-black/40 text-2xl font-light text-white shadow-lg hover:bg-black/60"
      >
        ×
      </button>

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="Fotografia anterioară"
            className="absolute top-1/2 left-2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border-0 bg-black/40 text-3xl font-light text-white shadow-lg hover:bg-black/60 sm:left-4"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label="Fotografia următoare"
            className="absolute top-1/2 right-2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border-0 bg-black/40 text-3xl font-light text-white shadow-lg hover:bg-black/60 sm:right-4"
          >
            ›
          </button>
        </>
      )}

      {/* No stopPropagation here — tapping anywhere that isn't one of the
          buttons above (including the letterboxed empty space around an
          object-contain photo, which is still part of this box) closes the
          lightbox via the backdrop's onClick. Insets, not vh/vw: on real
          mobile browsers the address bar resizing the visible viewport
          makes vh units unreliable — edge insets always match the actual
          visible area. */}
      <div className="pointer-events-none absolute top-24 right-4 bottom-4 left-4 sm:top-28 sm:right-16 sm:bottom-16 sm:left-16">
        <Image src={image.src} alt={image.alt} fill sizes="100vw" className="object-contain" />
      </div>
    </div>
  );
}
