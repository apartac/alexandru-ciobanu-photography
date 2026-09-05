import { createHmac, timingSafeEqual } from "crypto";

export const COOKIE_NAME = "admin_session";
export const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function sign(payload: string): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("Missing ADMIN_SESSION_SECRET environment variable");
  return createHmac("sha256", secret).update(payload).digest("hex");
}

export function createSessionCookieValue(): string {
  const payload = Date.now().toString();
  return `${payload}.${sign(payload)}`;
}

export function isValidSessionCookieValue(value: string | undefined): boolean {
  if (!value) return false;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return false;

  const expected = sign(payload);
  const provided = Buffer.from(signature);
  const expectedBuf = Buffer.from(expected);
  if (provided.length !== expectedBuf.length) return false;
  if (!timingSafeEqual(provided, expectedBuf)) return false;

  // The signature alone never expires — without this, a copied/leaked
  // cookie value would stay valid forever regardless of the cookie's own
  // maxAge, since the browser (not the server) is what normally drops it.
  const issuedAt = Number(payload);
  if (!Number.isFinite(issuedAt)) return false;
  const ageSeconds = (Date.now() - issuedAt) / 1000;
  return ageSeconds >= 0 && ageSeconds <= MAX_AGE_SECONDS;
}
