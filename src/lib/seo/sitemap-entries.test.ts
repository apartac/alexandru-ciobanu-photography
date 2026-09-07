import { describe, expect, it } from "vitest";
import { buildSitemapEntries } from "./sitemap-entries";

const SITE_URL = "https://alexandruciobanu.ro";

describe("buildSitemapEntries", () => {
  it("always includes the static routes, even with no galleries/articles", () => {
    const result = buildSitemapEntries({ galleries: [], articles: [] }, SITE_URL);
    const urls = result.map((entry) => entry.url);
    expect(urls).toEqual([
      `${SITE_URL}/`,
      `${SITE_URL}/portofoliu`,
      `${SITE_URL}/portofoliu-video`,
      `${SITE_URL}/jurnal`,
      `${SITE_URL}/despre`,
      `${SITE_URL}/foto`,
      `${SITE_URL}/foto-video`,
      `${SITE_URL}/contact`,
    ]);
  });

  it("sets the home page as the highest priority, weekly", () => {
    const [home] = buildSitemapEntries({ galleries: [], articles: [] }, SITE_URL);
    expect(home).toMatchObject({ priority: 1, changeFrequency: "weekly" });
  });

  it("maps each gallery to a /portofoliu/<slug> entry with no lastModified", () => {
    const result = buildSitemapEntries(
      { galleries: [{ slug: "nunta-ana-stefan" }, { slug: "tech-summit-gala" }], articles: [] },
      SITE_URL,
    );
    const galleryEntries = result.filter((entry) => entry.url.includes("/portofoliu/"));
    expect(galleryEntries).toEqual([
      { url: `${SITE_URL}/portofoliu/nunta-ana-stefan`, changeFrequency: "monthly", priority: 0.7 },
      { url: `${SITE_URL}/portofoliu/tech-summit-gala`, changeFrequency: "monthly", priority: 0.7 },
    ]);
  });

  it("maps each article to a /jurnal/<slug> entry with lastModified set to its date", () => {
    const date = new Date("2025-04-09T00:00:00.000Z");
    const result = buildSitemapEntries({ galleries: [], articles: [{ slug: "ghid-botez", date }] }, SITE_URL);
    const articleEntry = result.find((entry) => entry.url.includes("/jurnal/"));
    expect(articleEntry).toEqual({
      url: `${SITE_URL}/jurnal/ghid-botez`,
      lastModified: date,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  });

  it("total entry count is static routes + galleries + articles", () => {
    const result = buildSitemapEntries(
      {
        galleries: [{ slug: "a" }, { slug: "b" }, { slug: "c" }],
        articles: [{ slug: "x", date: new Date() }],
      },
      SITE_URL,
    );
    expect(result).toHaveLength(8 + 3 + 1);
  });
});
