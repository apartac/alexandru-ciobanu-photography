import { CrossfadeSlideshow } from "./crossfade-slideshow";
import type { Photo } from "@/lib/db/models";

// The full-viewport hero used by every non-home page (About, Portfolio,
// Foto, Foto Video, Journal): shared atmosphere photos + the page name in
// the site's handwriting accent font, centred on the screen, with a short
// supporting line underneath.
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
      <div className="flex flex-col items-center justify-center gap-3 px-6 py-9 text-center lg:pointer-events-none lg:absolute lg:inset-0 lg:py-0">
        <span
          className="font-script text-fg lg:text-[oklch(0.985_0_0)]"
          style={{ fontSize: "clamp(64px,10vw,165px)", fontWeight: 400, lineHeight: 1 }}
        >
          {title}
        </span>
        {subtitle && (
          <span className="max-w-[36ch] text-sm font-light text-muted lg:text-[oklch(0.9_0_0)]">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
