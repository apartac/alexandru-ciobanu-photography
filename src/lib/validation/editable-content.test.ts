import { describe, expect, it } from "vitest";
import { EditableContentSchema } from "./editable-content";
import { DEFAULT_EDITABLE_CONTENT as VALID } from "@/lib/content/editable-content";

describe("EditableContentSchema", () => {
  it("accepts the default editable content as-is", () => {
    expect(EditableContentSchema.safeParse(VALID).success).toBe(true);
  });

  it("rejects a blank required field", () => {
    const result = EditableContentSchema.safeParse({
      ...VALID,
      contact: { ...VALID.contact, title: "" },
    });
    expect(result.success).toBe(false);
  });

  it("rejects an empty heroTitleLines array", () => {
    const result = EditableContentSchema.safeParse({
      ...VALID,
      home: { ...VALID.home, heroTitleLines: [] },
    });
    expect(result.success).toBe(false);
  });

  it("rejects a business email that isn't a valid email", () => {
    const result = EditableContentSchema.safeParse({
      ...VALID,
      business: { ...VALID.business, email: "not-an-email" },
    });
    expect(result.success).toBe(false);
  });

  it("rejects a missing top-level section", () => {
    const withoutBusiness: Record<string, unknown> = { ...VALID };
    delete withoutBusiness.business;
    expect(EditableContentSchema.safeParse(withoutBusiness).success).toBe(false);
  });
});
