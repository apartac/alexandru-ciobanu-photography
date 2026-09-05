"use client";

import { useEffect, useState } from "react";

export interface TestimonialItem {
  text: string;
  author: string;
}

export function TestimonialCarousel({
  items,
  intervalMs = 15000,
}: {
  items: TestimonialItem[];
  intervalMs?: number;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (items.length < 2) return;
    const id = setInterval(
      () => setIndex((i) => (i + 1) % items.length),
      intervalMs,
    );
    return () => clearInterval(id);
  }, [items.length, intervalMs]);

  if (items.length === 0) return null;

  return (
    <div className="relative mx-auto min-h-45 max-w-190">
      {items.map((testimonial, i) => (
        <blockquote
          key={testimonial.author}
          className="absolute inset-0 m-0 transition-opacity duration-1200 ease-in-out"
          style={{
            opacity: i === index ? 1 : 0,
            fontSize: "clamp(22px,2.6vw,34px)",
            fontWeight: 200,
            lineHeight: 1.55,
            letterSpacing: "-0.01em",
            textWrap: "pretty",
          }}
        >
          &ldquo;{testimonial.text}&rdquo;
          <footer className="mt-7 text-[10.5px] font-medium tracking-[0.3em] text-muted uppercase not-italic">
            {testimonial.author}
          </footer>
        </blockquote>
      ))}
    </div>
  );
}
