// Site copy is stored as plain strings, but a few (pricing-year subtitles,
// the contact rate-limit message) need one runtime value spliced in. Kept to
// simple `{name}` placeholders rather than a templating library — this is
// the only shape these strings ever need.
export function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  );
}
