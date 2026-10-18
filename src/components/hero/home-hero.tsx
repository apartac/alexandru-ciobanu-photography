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
      <div className="pointer-events-none absolute inset-0 flex flex-col items-end justify-end px-4 pb-4 text-right lg:items-center lg:justify-center lg:gap-6.5 lg:px-6 lg:pb-0 lg:text-center">
        <h1
          className="m-0 font-script text-[30px] text-[oklch(0.985_0_0)] [text-shadow:0_1px_8px_oklch(0.145_0_0/0.5)] lg:text-[length:clamp(56px,8.6vw,140px)] lg:text-shadow-none"
          style={{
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
