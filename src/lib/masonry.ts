export type HeightVariant = "short" | "base" | "tall";

// A small repeating pattern approximating the mockup's own stagger (first/
// last item of alternating columns runs shorter/taller) without needing to
// know which CSS column an item lands in — used for the purely decorative
// home photo mosaic (raw pool photos, no semantics), rendered with a CSS
// multi-column layout so the actual column count is responsive for free.
const PATTERN: HeightVariant[] = [
  "base",
  "short",
  "base",
  "tall",
  "base",
  "base",
  "short",
  "tall",
];

export function getHeightVariant(index: number): HeightVariant {
  return PATTERN[index % PATTERN.length];
}
