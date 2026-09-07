"use client";

import { useCallback, useEffect } from "react";
import { setLightboxOpen } from "./lightbox-visibility";
import { LoadingImage } from "@/components/media/loading-image";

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

  // Other floating page UI (the WhatsApp button) reads this to hide itself
  // — see lightbox-visibility.ts.
  useEffect(() => {
    setLightboxOpen(true);
    return () => setLightboxOpen(false);
  }, []);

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
    // Position/inset/z-index as inline styles, not Tailwind utilities
    // (fixed/inset-0/z-9999 etc.): this exact "must cover literally
    // everything" guarantee kept failing on a real phone — the WhatsApp
    // button showed through — even after clean rebuilds, because
    // uncommon/arbitrary utility values (z-9999, top-24, sm:top-28...) are
    // exactly the ones that repeatedly weren't landing there. Inline style
    // is the browser's own CSS, immune to that, and a huge zIndex means
    // this is guaranteed above literally anything else on the page.
    <div
      style={{ position: "fixed", inset: 0, zIndex: 999999 }}
      className="bg-black/95"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        aria-label="Închide"
        style={{ position: "absolute", top: 80, right: 24, zIndex: 1 }}
        className="flex h-10 w-10 items-center justify-center rounded-full border-0 bg-black/40 text-2xl font-light text-white shadow-lg hover:bg-black/60"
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
            style={{
              position: "absolute",
              top: "50%",
              left: 8,
              transform: "translateY(-50%)",
              zIndex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 56,
              height: 56,
              fontSize: 40,
            }}
            className="rounded-full border-0 bg-black/40 font-light text-white shadow-lg hover:bg-black/60"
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
            style={{
              position: "absolute",
              top: "50%",
              right: 8,
              transform: "translateY(-50%)",
              zIndex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 56,
              height: 56,
              fontSize: 40,
            }}
            className="rounded-full border-0 bg-black/40 font-light text-white shadow-lg hover:bg-black/60"
          >
            ›
          </button>
        </>
      )}

      {/* No stopPropagation here — tapping anywhere that isn't one of the
          buttons above (including the letterboxed empty space around an
          object-contain photo, which is still part of this box) closes the
          lightbox via the backdrop's onClick. No explicit z-index here (0,
          i.e. below the buttons' z-index: 1) — without that, this being
          *after* the buttons in the DOM would paint it on top of them,
          covering the X/arrows whenever the photo happens to reach that
          corner of the screen. */}
      <div
        style={{ position: "absolute", top: 96, right: 16, bottom: 16, left: 16, pointerEvents: "none" }}
      >
        <LoadingImage
          src={image.src}
          alt={image.alt}
          fill
          sizes="100vw"
          className="object-contain"
          placeholderClassName="text-white/60"
        />
      </div>
    </div>
  );
}
