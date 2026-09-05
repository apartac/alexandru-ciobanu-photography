// Falls back to localhost until a real domain is set — used for
// sitemap/robots/canonical/Open Graph absolute URLs.
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}
