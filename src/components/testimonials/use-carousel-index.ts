"use client";

import { useEffect, useState } from "react";

// Shared by every testimonial crossfade on the site (home's carousel, the
// Portofoliu closing quote) — cycles 0..length-1 on a timer, parked at 0
// (no timer) when there's nothing to cycle through.
export function useCarouselIndex(length: number, intervalMs = 15000): number {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % length), intervalMs);
    return () => clearInterval(id);
  }, [length, intervalMs]);

  return index;
}
