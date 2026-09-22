"use client";

import { useCarouselIndex } from "./use-carousel-index";

export interface ClosingQuote {
  text: string;
  author: string;
}

// Same crossfade mechanic as TestimonialCarousel (home page), styled for
// this page's own bottom/right-anchored closing section instead — kept as
// its own component rather than a variant of that one since the visual
// treatment (colors, alignment, quote glyph) genuinely differs.
export function ClosingQuoteCarousel({ quotes }: { quotes: ClosingQuote[] }) {
  const index = useCarouselIndex(quotes.length);

  if (quotes.length === 0) return null;

  return (
    <div className="relative min-h-40 w-full max-w-205">
      {quotes.map((quote, i) => (
        <div
          key={quote.author}
          className="absolute inset-x-0 bottom-0 text-right transition-opacity duration-1200 ease-in-out"
          style={{ opacity: i === index ? 1 : 0 }}
        >
          <blockquote
            className="m-0 font-extralight text-[oklch(0.985_0_0)]"
            style={{
              fontSize: "clamp(20px,2.4vw,30px)",
              lineHeight: 1.55,
              letterSpacing: "-0.01em",
              textWrap: "pretty",
            }}
          >
            &bdquo;{quote.text}&rdquo;
          </blockquote>
          <p className="mt-6 text-[10.5px] font-medium tracking-[0.3em] text-[oklch(0.9_0_0)] uppercase">
            {quote.author}
          </p>
        </div>
      ))}
    </div>
  );
}
