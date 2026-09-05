import { describe, expect, it } from "vitest";
import { ArticleSchema, parseBodyText } from "./article";

const VALID = {
  title: "Titlu articol",
  category: "Sfaturi",
  date: "2026-01-01",
  excerpt: "Un extras scurt.",
  bodyText: "Primul paragraf.\n\nAl doilea paragraf.",
};

describe("ArticleSchema", () => {
  it("accepts a fully valid submission", () => {
    expect(ArticleSchema.safeParse(VALID).success).toBe(true);
  });

  it("rejects an empty title", () => {
    expect(ArticleSchema.safeParse({ ...VALID, title: "" }).success).toBe(false);
  });

  it("rejects a whitespace-only excerpt", () => {
    expect(ArticleSchema.safeParse({ ...VALID, excerpt: "   " }).success).toBe(false);
  });

  it("rejects a missing date", () => {
    const withoutDate: Partial<typeof VALID> = { ...VALID };
    delete withoutDate.date;
    expect(ArticleSchema.safeParse(withoutDate).success).toBe(false);
  });
});

describe("parseBodyText", () => {
  it("splits on blank lines into trimmed paragraphs", () => {
    expect(parseBodyText("Primul.\n\nAl doilea.\n\nAl treilea.")).toEqual([
      "Primul.",
      "Al doilea.",
      "Al treilea.",
    ]);
  });

  it("tolerates extra whitespace around blank-line separators", () => {
    expect(parseBodyText("Primul.\n \n  \nAl doilea.")).toEqual(["Primul.", "Al doilea."]);
  });

  it("drops empty paragraphs", () => {
    expect(parseBodyText("Primul.\n\n\n\nAl doilea.")).toEqual(["Primul.", "Al doilea."]);
  });

  it("returns a single-element array for text with no blank-line separators", () => {
    expect(parseBodyText("Un singur paragraf, fara linii goale.")).toEqual([
      "Un singur paragraf, fara linii goale.",
    ]);
  });

  it("returns an empty array for blank input", () => {
    expect(parseBodyText("   \n\n  ")).toEqual([]);
  });

  it("splits correctly on Windows-style CRLF line endings (e.g. pasted from Word/Notepad)", () => {
    expect(parseBodyText("Primul paragraf.\r\n\r\nAl doilea paragraf.")).toEqual([
      "Primul paragraf.",
      "Al doilea paragraf.",
    ]);
  });

  it("does not split on a single line break within a paragraph (only a blank line separates paragraphs)", () => {
    expect(parseBodyText("Linia unu.\r\nLinia doi, tot primul paragraf.")).toEqual([
      "Linia unu.\r\nLinia doi, tot primul paragraf.",
    ]);
  });

  it("preserves diacritics and punctuation inside paragraphs", () => {
    expect(parseBodyText("Fotografia de eveniment — 100% documentară.")).toEqual([
      "Fotografia de eveniment — 100% documentară.",
    ]);
  });
});
