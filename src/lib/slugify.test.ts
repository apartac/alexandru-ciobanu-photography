import { describe, expect, it } from "vitest";
import { slugify } from "./slugify";

describe("slugify", () => {
  it("lowercases and replaces spaces with dashes", () => {
    expect(slugify("Hello World")).toBe("hello-world");
  });

  it("maps Romanian diacritics to their plain Latin equivalents", () => {
    expect(slugify("ăâîșşțţ")).toBe("aaisstt");
  });

  it("strips leading/trailing separators and collapses repeats", () => {
    expect(slugify("  --Multiple   spaces--  ")).toBe("multiple-spaces");
  });

  it("drops punctuation that isn't alphanumeric", () => {
    expect(slugify("Fotograf cununie civilă: amintiri!")).toBe(
      "fotograf-cununie-civila-amintiri",
    );
  });

  it("matches real article titles used by the seed data", () => {
    expect(slugify("Top locații pentru ședințe foto în Roman și împrejurimi")).toBe(
      "top-locatii-pentru-sedinte-foto-in-roman-si-imprejurimi",
    );
    expect(slugify("Ghid complet pentru organizarea botezului în Bacău")).toBe(
      "ghid-complet-pentru-organizarea-botezului-in-bacau",
    );
    expect(slugify("Ce stil de fotografie de nuntă ți se potrivește")).toBe(
      "ce-stil-de-fotografie-de-nunta-ti-se-potriveste",
    );
  });

  it("produces the same slug for a title regardless of case", () => {
    expect(slugify("Ana & Ștefan")).toBe(slugify("ANA & ȘTEFAN".toLowerCase()));
  });

  it("returns an empty string for empty input", () => {
    expect(slugify("")).toBe("");
  });

  it("returns an empty string for input that is entirely punctuation/whitespace", () => {
    expect(slugify("!!! --- ??? ...")).toBe("");
  });

  it("returns an empty string for scripts with no Latin decomposition (e.g. Cyrillic/CJK) — a known limitation, not a crash", () => {
    expect(slugify("北京")).toBe("");
    expect(slugify("Москва")).toBe("");
  });

  it("keeps digits", () => {
    expect(slugify("Top 10 locații 2026")).toBe("top-10-locatii-2026");
  });

  it("handles non-Romanian accented Latin letters via Unicode decomposition", () => {
    expect(slugify("Café à Montréal")).toBe("cafe-a-montreal");
  });

  it("is idempotent (slugifying an already-slugified string is a no-op)", () => {
    const once = slugify("Ana & Ștefan — Nuntă!");
    expect(slugify(once)).toBe(once);
  });

  it("handles a title that is a single very long word with no separators", () => {
    const longWord = "a".repeat(300);
    expect(slugify(longWord)).toBe(longWord);
  });
});
