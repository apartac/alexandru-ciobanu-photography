import { beforeEach, describe, expect, it, vi } from "vitest";

class RedirectSignal extends Error {
  constructor(public url: string) {
    super(`REDIRECT:${url}`);
  }
}

const mockRedirect = vi.fn((url: string) => {
  throw new RedirectSignal(url);
});
vi.mock("next/navigation", () => ({
  redirect: (url: string) => mockRedirect(url),
}));

let cookieValue: string | undefined;
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === "admin_session" && cookieValue !== undefined ? { value: cookieValue } : undefined,
  }),
}));

import { isAdmin, requireAdmin } from "./require-admin";
import { createSessionCookieValue } from "./session";

beforeEach(() => {
  process.env.ADMIN_SESSION_SECRET = "test-secret-for-require-admin";
  cookieValue = undefined;
  mockRedirect.mockClear();
});

describe("isAdmin", () => {
  it("returns true for a valid session cookie", async () => {
    cookieValue = createSessionCookieValue();
    expect(await isAdmin()).toBe(true);
  });

  it("returns false when there is no cookie at all", async () => {
    cookieValue = undefined;
    expect(await isAdmin()).toBe(false);
  });

  it("returns false for a tampered/garbage cookie", async () => {
    cookieValue = "not-a-real-token";
    expect(await isAdmin()).toBe(false);
  });
});

describe("requireAdmin", () => {
  it("resolves without redirecting when the session is valid", async () => {
    cookieValue = createSessionCookieValue();
    await expect(requireAdmin()).resolves.toBeUndefined();
    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it("redirects to /admin/login when there is no valid session", async () => {
    cookieValue = undefined;
    await expect(requireAdmin()).rejects.toThrow(RedirectSignal);
    expect(mockRedirect).toHaveBeenCalledWith("/admin/login");
  });

  it("redirects when the cookie is tampered with", async () => {
    const cookie = createSessionCookieValue();
    // Flip the last character to a value guaranteed different from the
    // original (not just always "0" — a ~1/64 chance of already being "0"
    // would silently turn this into a no-op and pass with an untampered,
    // still-valid cookie).
    const flipped = cookie.at(-1) === "0" ? "1" : "0";
    cookieValue = cookie.slice(0, -1) + flipped;
    await expect(requireAdmin()).rejects.toThrow(RedirectSignal);
  });
});
