import { CrossfadeSlideshow } from "./crossfade-slideshow";
import type { Photo } from "@/lib/db/models";

// The full-viewport hero used by every non-home page (About, Portfolio,
// Foto, Foto Video, Journal): shared atmosphere photos + the page name in
// the site's handwriting accent font, with a short supporting line
// underneath. Desktop centres both on the screen; mobile tucks them small
// into the photo's bottom-right corner.
export function AtmosphereHero({
  images,
  alt,
  title,
  subtitle,
}: {
  images: Photo[];
  alt: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="relative lg:h-screen">
      <div className="relative h-[33vh] min-h-52 overflow-hidden lg:absolute lg:inset-0 lg:-z-10 lg:h-auto lg:min-h-0">
        <CrossfadeSlideshow images={images} alt={alt}>
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(oklch(0.145 0 0 / 0.35), oklch(0.145 0 0 / 0.6))",
            }}
          />
        </CrossfadeSlideshow>
      </div>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-end justify-end gap-1 px-4 pb-4 text-right lg:items-center lg:justify-center lg:gap-3 lg:px-6 lg:pb-0 lg:text-center">
        <span
          className="font-script text-[34px] text-[oklch(0.985_0_0)] [text-shadow:0_1px_8px_oklch(0.145_0_0/0.5)] lg:text-[length:clamp(64px,10vw,165px)] lg:text-shadow-none"
          style={{ fontWeight: 400, lineHeight: 1 }}
        >
          {title}
        </span>
        {subtitle && (
          <span className="max-w-[28ch] text-xs font-light text-[oklch(0.9_0_0)] lg:max-w-[36ch] lg:text-sm">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
