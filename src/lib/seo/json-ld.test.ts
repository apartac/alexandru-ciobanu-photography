import { describe, expect, it } from "vitest";
import { buildJsonLdScript } from "./json-ld";

describe("buildJsonLdScript", () => {
  it("serializes a plain object as JSON", () => {
    const result = buildJsonLdScript({ "@type": "Person", name: "Alexandru" });
    expect(JSON.parse(result.replace(/\\u003c/g, "<"))).toEqual({
      "@type": "Person",
      name: "Alexandru",
    });
  });

  it("escapes < to its unicode equivalent to prevent breaking out of the script tag", () => {
    const result = buildJsonLdScript({ name: "</script><script>alert(1)</script>" });
    expect(result).not.toContain("<");
    expect(result).toContain("\\u003c/script>\\u003cscript>");
  });

  it("round-trips through JSON.parse once the escape is reversed", () => {
    const input = { name: "<b>bold</b>", nested: { value: 1 } };
    const escaped = buildJsonLdScript(input);
    const parsed = JSON.parse(escaped.replace(/\\u003c/g, "<"));
    expect(parsed).toEqual(input);
  });
});
