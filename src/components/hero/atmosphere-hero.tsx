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
    <>
      <div className="fixed inset-0 -z-10 overflow-hidden">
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
      <div className="relative h-screen">
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
          <span
            className="font-script text-[oklch(0.985_0_0)]"
            style={{ fontSize: "clamp(64px,10vw,165px)", fontWeight: 400, lineHeight: 1 }}
          >
            {title}
          </span>
          {subtitle && (
            <span className="max-w-[36ch] text-sm font-light text-[oklch(0.9_0_0)]">
              {subtitle}
            </span>
          )}
        </div>
      </div>
    </>
  );
}
