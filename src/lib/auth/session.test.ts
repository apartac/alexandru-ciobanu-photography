import { createHmac } from "crypto";
import { beforeEach, describe, expect, it } from "vitest";
import {
  createSessionCookieValue,
  isValidSessionCookieValue,
  MAX_AGE_SECONDS,
} from "./session";

const SECRET = "test-secret-for-unit-tests-only";

beforeEach(() => {
  process.env.ADMIN_SESSION_SECRET = SECRET;
});

// Mirrors session.ts's internal sign() (not exported) so tests can construct
// a validly-signed cookie for an arbitrary issued-at timestamp.
function signPayload(payload: string): string {
  return createHmac("sha256", SECRET).update(payload).digest("hex");
}

function cookieIssuedAt(timestampMs: number): string {
  const payload = timestampMs.toString();
  return `${payload}.${signPayload(payload)}`;
}

describe("session cookie signing", () => {
  it("round-trips: a freshly created value validates", () => {
    const value = createSessionCookieValue();
    expect(isValidSessionCookieValue(value)).toBe(true);
  });

  it("rejects undefined", () => {
    expect(isValidSessionCookieValue(undefined)).toBe(false);
  });

  it("rejects an empty string", () => {
    expect(isValidSessionCookieValue("")).toBe(false);
  });

  it("rejects garbage with no valid payload/signature split", () => {
    expect(isValidSessionCookieValue("not-a-valid-token")).toBe(false);
  });

  it("rejects a tampered payload (signature no longer matches)", () => {
    const value = createSessionCookieValue();
    const tampered = value.replace(/^\d+/, (n) => String(Number(n) + 1));
    expect(isValidSessionCookieValue(tampered)).toBe(false);
  });

  it("rejects a tampered signature", () => {
    const value = createSessionCookieValue();
    const [payload, signature] = value.split(".");
    const flipped = signature[0] === "0" ? "1" : "0";
    expect(isValidSessionCookieValue(`${payload}.${flipped}${signature.slice(1)}`)).toBe(
      false,
    );
  });

  it("rejects a value signed under a different secret", () => {
    const value = createSessionCookieValue();
    process.env.ADMIN_SESSION_SECRET = "a-completely-different-secret";
    expect(isValidSessionCookieValue(value)).toBe(false);
  });

  it("throws when creating a session with no secret configured", () => {
    delete process.env.ADMIN_SESSION_SECRET;
    expect(() => createSessionCookieValue()).toThrow();
  });

  it("rejects a value with no dot separator at all", () => {
    expect(isValidSessionCookieValue("justoneblob")).toBe(false);
  });

  it("rejects a value that is only a dot", () => {
    expect(isValidSessionCookieValue(".")).toBe(false);
  });

  it("ignores trailing garbage after a validly-signed value, since only the first two dot-segments are read — harmless: this can't forge a session you don't already have, it just tolerates junk appended to an already-valid cookie", () => {
    const value = createSessionCookieValue();
    expect(isValidSessionCookieValue(`${value}.extra`)).toBe(true);
  });

  it("does not let a forged extra segment substitute for a real signature (payload.garbage.<real signature> still fails, since the real signature no longer pairs with the truncated payload)", () => {
    const value = createSessionCookieValue();
    const [payload, signature] = value.split(".");
    expect(isValidSessionCookieValue(`${payload}.garbage.${signature}`)).toBe(false);
  });
});

describe("session expiry (a validly-signed cookie must not be valid forever)", () => {
  it("accepts a session issued just now", () => {
    expect(isValidSessionCookieValue(cookieIssuedAt(Date.now()))).toBe(true);
  });

  it("accepts a session right at the edge of the expiry window", () => {
    const almostExpired = Date.now() - (MAX_AGE_SECONDS - 5) * 1000;
    expect(isValidSessionCookieValue(cookieIssuedAt(almostExpired))).toBe(true);
  });

  it("rejects a session issued just past the expiry window, even with a correct signature", () => {
    const expired = Date.now() - (MAX_AGE_SECONDS + 5) * 1000;
    expect(isValidSessionCookieValue(cookieIssuedAt(expired))).toBe(false);
  });

  it("rejects a session issued long in the past", () => {
    expect(isValidSessionCookieValue(cookieIssuedAt(0))).toBe(false);
  });

  it("rejects a session claiming to be issued in the future (still tamper evidence even though correctly signed)", () => {
    const future = Date.now() + 60 * 60 * 1000;
    expect(isValidSessionCookieValue(cookieIssuedAt(future))).toBe(false);
  });

  it("rejects a non-numeric payload even if something happened to sign it", () => {
    expect(isValidSessionCookieValue(cookieIssuedAt(Number.NaN))).toBe(false);
  });
});
