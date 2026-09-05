// `JSON.stringify` doesn't sanitize for XSS injection when the result is
// dropped into a <script> tag — escaping `<` to its unicode equivalent is
// Next's own documented mitigation (node_modules/next/dist/docs/01-app/
// 02-guides/json-ld.md).
export function buildJsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
