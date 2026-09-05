import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getDb } from "@/lib/db/get-db";

let headerMap: Record<string, string> = {};
vi.mock("next/headers", () => ({
  headers: async () => ({
    get: (name: string) => headerMap[name] ?? null,
  }),
}));

import { checkRateLimit, getClientIdentifier } from "./rate-limit";

beforeEach(async () => {
  headerMap = {};
  const db = await getDb();
  await db.collection("rateLimits").deleteMany({});
});

afterEach(() => {
  vi.useRealTimers();
});

describe("checkRateLimit", () => {
  it("allows the first request and reports remaining correctly", async () => {
    const result = await checkRateLimit("bucket", "1.2.3.4", { limit: 3, windowSeconds: 60 });
    expect(result).toEqual({ allowed: true, remaining: 2, retryAfterSeconds: 0 });
  });

  it("allows exactly up to the limit, then blocks the next one", async () => {
    const options = { limit: 3, windowSeconds: 60 };
    const id = "same-ip";
    const results = [
      await checkRateLimit("bucket", id, options),
      await checkRateLimit("bucket", id, options),
      await checkRateLimit("bucket", id, options),
      await checkRateLimit("bucket", id, options),
    ];
    expect(results.map((r) => r.allowed)).toEqual([true, true, true, false]);
    expect(results[3].remaining).toBe(0);
    expect(results[3].retryAfterSeconds).toBeGreaterThan(0);
  });

  it("tracks different identifiers independently", async () => {
    const options = { limit: 1, windowSeconds: 60 };
    const a = await checkRateLimit("bucket", "ip-a", options);
    const b = await checkRateLimit("bucket", "ip-b", options);
    expect(a.allowed).toBe(true);
    expect(b.allowed).toBe(true);
  });

  it("tracks different buckets independently for the same identifier", async () => {
    const options = { limit: 1, windowSeconds: 60 };
    const a = await checkRateLimit("bucket-a", "same-id", options);
    const b = await checkRateLimit("bucket-b", "same-id", options);
    expect(a.allowed).toBe(true);
    expect(b.allowed).toBe(true);
  });

  it("resets the count once a new window starts", async () => {
    // Only fake Date — faking setTimeout too would stall the real Mongo
    // driver's internal timers and hang the test.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));

    const options = { limit: 1, windowSeconds: 60 };
    const id = "windowed";
    const first = await checkRateLimit("bucket", id, options);
    const second = await checkRateLimit("bucket", id, options);
    expect(first.allowed).toBe(true);
    expect(second.allowed).toBe(false);

    vi.setSystemTime(new Date("2026-01-01T00:01:01.000Z"));
    const third = await checkRateLimit("bucket", id, options);
    expect(third.allowed).toBe(true);
  });
});

describe("getClientIdentifier", () => {
  it("uses the first IP in x-forwarded-for", async () => {
    headerMap["x-forwarded-for"] = "203.0.113.5, 10.0.0.1";
    expect(await getClientIdentifier()).toBe("203.0.113.5");
  });

  it("falls back to x-real-ip when x-forwarded-for is absent", async () => {
    headerMap["x-real-ip"] = "203.0.113.9";
    expect(await getClientIdentifier()).toBe("203.0.113.9");
  });

  it('falls back to "unknown" when neither header is present', async () => {
    expect(await getClientIdentifier()).toBe("unknown");
  });
});
