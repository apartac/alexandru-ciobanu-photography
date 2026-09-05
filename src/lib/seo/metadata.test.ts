import { afterEach, describe, expect, it } from "vitest";
import { buildPageMetadata } from "./metadata";

afterEach(() => {
  delete process.env.NEXT_PUBLIC_SITE_URL;
});

describe("buildPageMetadata", () => {
  it("composes the canonical URL from the site URL and path", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://alexandruciobanu.ro";
    const result = buildPageMetadata({ lang: "ro", path: "/despre", description: "desc" });
    expect(result.alternates).toEqual({ canonical: "https://alexandruciobanu.ro/despre" });
  });

  it("maps ro to the ro_RO Open Graph locale", () => {
    const result = buildPageMetadata({ lang: "ro", path: "/", description: "desc" });
    expect(result.openGraph).toMatchObject({ locale: "ro_RO", siteName: "Alexandru Ciobanu", type: "website" });
  });

  it("maps en to the en_US Open Graph locale", () => {
    const result = buildPageMetadata({ lang: "en", path: "/", description: "desc" });
    expect(result.openGraph).toMatchObject({ locale: "en_US" });
  });

  it("omits images when no image is given", () => {
    const result = buildPageMetadata({ lang: "ro", path: "/", description: "desc" });
    expect(result.openGraph).toMatchObject({ images: undefined });
    expect(result.twitter).toMatchObject({ images: undefined });
  });

  it("includes images on both openGraph and twitter when an image is given", () => {
    const image = { url: "https://res.cloudinary.com/x/y.jpg", width: 1600, height: 1067, alt: "A photo" };
    const result = buildPageMetadata({ lang: "ro", path: "/", description: "desc", image });
    expect(result.openGraph).toMatchObject({ images: [image] });
    expect(result.twitter).toMatchObject({ images: [image] });
  });

  it("omits the title key entirely so it inherits the layout's title.default when not passed", () => {
    // Next's per-segment merge checks `'title' in metadata` — a literal
    // `title: undefined` key still counts as "this segment sets a title"
    // and wipes out the parent's title.default/template, so the key must
    // be genuinely absent, not just undefined-valued.
    const result = buildPageMetadata({ lang: "ro", path: "/", description: "desc" });
    expect("title" in result).toBe(false);
    expect(result.openGraph).toBeDefined();
    expect("title" in result.openGraph!).toBe(false);
    expect("title" in result.twitter!).toBe(false);
  });

  it("passes title through when given", () => {
    const result = buildPageMetadata({ lang: "ro", path: "/despre", title: "Despre", description: "desc" });
    expect(result.title).toBe("Despre");
    expect(result.openGraph).toMatchObject({ title: "Despre" });
  });

  it("defaults ogType to website", () => {
    const result = buildPageMetadata({ lang: "ro", path: "/", description: "desc" });
    expect(result.openGraph).toMatchObject({ type: "website" });
  });

  it("includes publishedTime only for article type", () => {
    const result = buildPageMetadata({
      lang: "ro",
      path: "/jurnal/x",
      description: "desc",
      ogType: "article",
      publishedTime: "2026-01-01T00:00:00.000Z",
    });
    expect(result.openGraph).toMatchObject({ type: "article", publishedTime: "2026-01-01T00:00:00.000Z" });
  });

  it("omits publishedTime for website type even if given", () => {
    const result = buildPageMetadata({
      lang: "ro",
      path: "/",
      description: "desc",
      publishedTime: "2026-01-01T00:00:00.000Z",
    });
    expect(result.openGraph).not.toHaveProperty("publishedTime");
  });
});
