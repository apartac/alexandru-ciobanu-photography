import { beforeEach, describe, expect, it, vi } from "vitest";

let cookieValue: string | undefined;
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (name === "lang" && cookieValue !== undefined ? { value: cookieValue } : undefined),
  }),
}));

import { getLang } from "./get-lang";

beforeEach(() => {
  cookieValue = undefined;
});

describe("getLang", () => {
  it('returns "en" when the cookie is set to "en"', async () => {
    cookieValue = "en";
    expect(await getLang()).toBe("en");
  });

  it('defaults to "ro" when there is no cookie', async () => {
    cookieValue = undefined;
    expect(await getLang()).toBe("ro");
  });

  it('defaults to "ro" for any other/garbage value', async () => {
    cookieValue = "fr";
    expect(await getLang()).toBe("ro");
  });
});
