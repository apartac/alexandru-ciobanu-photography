import { afterEach, describe, expect, it } from "vitest";
import { getSiteUrl } from "./site-url";

afterEach(() => {
  delete process.env.NEXT_PUBLIC_SITE_URL;
});

describe("getSiteUrl", () => {
  it("falls back to localhost when unset", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    expect(getSiteUrl()).toBe("http://localhost:3000");
  });

  it("returns the configured URL as-is", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://alexandruciobanu.ro";
    expect(getSiteUrl()).toBe("https://alexandruciobanu.ro");
  });

  it("strips a trailing slash", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://alexandruciobanu.ro/";
    expect(getSiteUrl()).toBe("https://alexandruciobanu.ro");
  });

  it("strips multiple trailing slashes", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://alexandruciobanu.ro///";
    expect(getSiteUrl()).toBe("https://alexandruciobanu.ro");
  });
});
