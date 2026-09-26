import { Fragment } from "react";
import { CrossfadeSlideshow } from "./crossfade-slideshow";
import type { Photo } from "@/lib/db/models";

export function HomeHero({
  images,
  alt,
  titleLines,
}: {
  images: Photo[];
  alt: string;
  titleLines: string[];
}) {
  return (
    <header className="relative lg:h-screen lg:min-h-[620px]">
      <div className="relative h-[33vh] min-h-52 overflow-hidden lg:absolute lg:inset-0 lg:-z-10 lg:h-auto lg:min-h-0">
        <CrossfadeSlideshow images={images} alt={alt}>
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(oklch(0.145 0 0 / 0.5), oklch(0.145 0 0 / 0.15) 45%, oklch(0.145 0 0 / 0.8))",
            }}
          />
        </CrossfadeSlideshow>
      </div>
      <div className="flex flex-col items-center justify-center gap-4 px-6 py-9 text-center lg:pointer-events-none lg:absolute lg:inset-0 lg:gap-6.5 lg:py-0">
        <h1
          className="m-0 font-script text-fg lg:text-[oklch(0.985_0_0)]"
          style={{
            fontSize: "clamp(56px,8.6vw,140px)",
            fontWeight: 400,
            lineHeight: 1,
            letterSpacing: "0",
            textWrap: "balance",
          }}
        >
          {titleLines.map((line, i) => (
            <Fragment key={line}>
              {line}
              {i < titleLines.length - 1 && <br />}
            </Fragment>
          ))}
        </h1>
      </div>
    </header>
  );
}
