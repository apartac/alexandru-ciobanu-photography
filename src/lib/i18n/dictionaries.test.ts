import { describe, expect, it } from "vitest";
import { getDictionary } from "./dictionaries";
import { ro } from "./ro";
import { en } from "./en";

function keyPaths(obj: unknown, prefix = ""): string[] {
  if (typeof obj !== "object" || obj === null || Array.isArray(obj)) return [prefix];
  return Object.entries(obj as Record<string, unknown>).flatMap(([key, value]) =>
    keyPaths(value, prefix ? `${prefix}.${key}` : key),
  );
}

describe("getDictionary", () => {
  it('returns the Romanian dictionary for "ro"', () => {
    expect(getDictionary("ro")).toBe(ro);
  });

  it('returns the English dictionary for "en"', () => {
    expect(getDictionary("en")).toBe(en);
  });
});

describe("ro/en dictionaries", () => {
  it("expose exactly the same set of keys", () => {
    expect(keyPaths(ro).sort()).toEqual(keyPaths(en).sort());
  });

  it("have no empty string values in either language", () => {
    const roValues = keyPaths(ro).map((path) =>
      path.split(".").reduce<unknown>((obj, key) => (obj as Record<string, unknown>)[key], ro),
    );
    const enValues = keyPaths(en).map((path) =>
      path.split(".").reduce<unknown>((obj, key) => (obj as Record<string, unknown>)[key], en),
    );
    for (const value of [...roValues, ...enValues]) {
      if (typeof value === "string") {
        expect(value.length).toBeGreaterThan(0);
      }
    }
  });
});
