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
    <header className="relative h-screen min-h-[620px]">
      <div className="fixed inset-0 -z-10 overflow-hidden">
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
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-6.5 px-6 pb-20.5 text-center">
        <h1
          className="m-0 font-display text-[oklch(0.985_0_0)] italic"
          style={{
            fontSize: "clamp(40px,6.4vw,104px)",
            fontWeight: 500,
            lineHeight: 1,
            letterSpacing: "-0.02em",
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
