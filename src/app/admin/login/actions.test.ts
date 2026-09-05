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

const mockSet = vi.fn();
const mockDelete = vi.fn();
vi.mock("next/headers", () => ({
  cookies: async () => ({ set: mockSet, delete: mockDelete }),
  headers: async () => ({ get: () => null }),
}));

import { login, logout, type LoginState } from "./actions";
import { getDb } from "@/lib/db/get-db";

function formDataWith(password: string): FormData {
  const fd = new FormData();
  fd.set("password", password);
  return fd;
}

const idle: LoginState = { status: "idle" };

beforeEach(async () => {
  mockRedirect.mockClear();
  mockSet.mockClear();
  mockDelete.mockClear();
  process.env.ADMIN_SESSION_SECRET = "test-secret-for-login-actions";
  process.env.ADMIN_PASSWORD = "correct-horse-battery-staple";
  const db = await getDb();
  await db.collection("rateLimits").deleteMany({});
});

describe("login", () => {
  it("rejects an incorrect password without setting a cookie or redirecting", async () => {
    const result = await login(idle, formDataWith("wrong-password"));
    expect(result).toEqual({ status: "error" });
    expect(mockSet).not.toHaveBeenCalled();
    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it("rejects when ADMIN_PASSWORD isn't configured at all (fails closed)", async () => {
    delete process.env.ADMIN_PASSWORD;
    const result = await login(idle, formDataWith("anything"));
    expect(result).toEqual({ status: "error" });
    expect(mockSet).not.toHaveBeenCalled();
  });

  it("sets a session cookie and redirects to /admin on a correct password", async () => {
    await expect(login(idle, formDataWith("correct-horse-battery-staple"))).rejects.toThrow(
      RedirectSignal,
    );

    expect(mockSet).toHaveBeenCalledTimes(1);
    const [name, value, options] = mockSet.mock.calls[0];
    expect(name).toBe("admin_session");
    expect(value).toMatch(/^\d+\.[0-9a-f]{64}$/);
    expect(options).toMatchObject({ httpOnly: true, path: "/" });

    expect(mockRedirect).toHaveBeenCalledWith("/admin");
  });

  it("rejects an empty password", async () => {
    const result = await login(idle, formDataWith(""));
    expect(result).toEqual({ status: "error" });
  });

  it("rate-limits after 5 attempts within the window, even with the correct password", async () => {
    for (let i = 0; i < 5; i++) {
      await login(idle, formDataWith("wrong-password"));
    }
    const result = await login(idle, formDataWith("correct-horse-battery-staple"));
    expect(result.status).toBe("error");
    expect(result.message).toMatch(/Prea multe încercări/);
    expect(mockSet).not.toHaveBeenCalled();
  });
});

describe("logout", () => {
  it("deletes the session cookie and redirects to the login page", async () => {
    await expect(logout()).rejects.toThrow(RedirectSignal);
    expect(mockDelete).toHaveBeenCalledWith("admin_session");
    expect(mockRedirect).toHaveBeenCalledWith("/admin/login");
  });
});
