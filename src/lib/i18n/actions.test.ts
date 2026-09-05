import { beforeEach, describe, expect, it, vi } from "vitest";

const mockSet = vi.fn();
vi.mock("next/headers", () => ({
  cookies: async () => ({ set: mockSet }),
}));

import { setLanguage } from "./actions";

beforeEach(() => {
  mockSet.mockClear();
});

describe("setLanguage", () => {
  it("sets the lang cookie to the requested language", async () => {
    await setLanguage("en");
    expect(mockSet).toHaveBeenCalledWith(
      "lang",
      "en",
      expect.objectContaining({ path: "/", sameSite: "lax" }),
    );
  });

  it("works for the other language too", async () => {
    await setLanguage("ro");
    expect(mockSet).toHaveBeenCalledWith("lang", "ro", expect.anything());
  });
});
