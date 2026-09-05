import { headers } from "next/headers";
import { getDb } from "@/lib/db/get-db";

export interface RateLimitOptions {
  limit: number;
  windowSeconds: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

interface RateLimitDoc {
  _id: string;
  count: number;
  expiresAt: Date;
}

let indexReady: Promise<unknown> | null = null;

function ensureIndex(db: Awaited<ReturnType<typeof getDb>>): Promise<unknown> {
  if (!indexReady) {
    indexReady = db.collection("rateLimits").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  }
  return indexReady;
}

// Fixed-window counter backed by MongoDB rather than an in-memory Map —
// counters must survive across server instances/cold starts (this may run
// on serverless hosting), and Mongo is already the one piece of shared
// state every deployment of this app has. Each (bucket, identifier,
// window) triple gets its own document, so incrementing is a single
// atomic $inc with no read-then-write race; a TTL index reaps expired
// windows automatically.
export async function checkRateLimit(
  bucket: string,
  identifier: string,
  { limit, windowSeconds }: RateLimitOptions,
): Promise<RateLimitResult> {
  const db = await getDb();
  await ensureIndex(db);

  const windowIndex = Math.floor(Date.now() / (windowSeconds * 1000));
  const windowEndMs = (windowIndex + 1) * windowSeconds * 1000;
  const key = `${bucket}:${identifier}:${windowIndex}`;

  const doc = await db.collection<RateLimitDoc>("rateLimits").findOneAndUpdate(
    { _id: key },
    {
      $inc: { count: 1 },
      $setOnInsert: { expiresAt: new Date(windowEndMs + windowSeconds * 1000) },
    },
    { upsert: true, returnDocument: "after" },
  );

  const count = doc?.count ?? 1;
  const allowed = count <= limit;
  const retryAfterSeconds = allowed ? 0 : Math.max(1, Math.ceil((windowEndMs - Date.now()) / 1000));

  return { allowed, remaining: Math.max(0, limit - count), retryAfterSeconds };
}

// For actions already gated by requireAdmin(): defense-in-depth against a
// leaked/compromised session doing rapid damage (mass delete, runaway
// automation), not the primary attack surface — so the limit is generous
// enough that normal admin usage never notices it. There's exactly one
// admin, so a single shared "admin" identifier (rather than per-IP) caps
// the account globally regardless of which IP the session is used from.
export async function checkAdminRateLimit(bucket: string): Promise<RateLimitResult> {
  return checkRateLimit(`admin:${bucket}`, "admin", { limit: 30, windowSeconds: 60 });
}

// Server Actions don't receive a Request object — reading the forwarded-IP
// headers via next/headers is the documented way to identify the caller in
// this context. Falls back to a shared "unknown" bucket (local dev, or a
// proxy that strips the header) rather than throwing.
export async function getClientIdentifier(): Promise<string> {
  const headerList = await headers();
  const forwardedFor = headerList.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0].trim();
  const realIp = headerList.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "unknown";
}
