const ROMANIAN_DIACRITICS: Record<string, string> = {
  ă: "a",
  â: "a",
  î: "i",
  ș: "s",
  ş: "s",
  ț: "t",
  ţ: "t",
};

// Strips combining diacritical marks (U+0300–U+036F) left over after
// normalize("NFD") decomposes accented Latin letters (used for slugs, not
// the Romanian-specific letters above which don't decompose that way).
const COMBINING_MARKS = new RegExp("[\\u0300-\\u036f]", "g");

export function slugify(text: string): string {
  const withoutRomanianDiacritics = text
    .toLowerCase()
    .split("")
    .map((ch) => ROMANIAN_DIACRITICS[ch] ?? ch)
    .join("");

  return withoutRomanianDiacritics
    .normalize("NFD")
    .replace(COMBINING_MARKS, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
