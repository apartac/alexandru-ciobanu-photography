import { describe, expect, it } from "vitest";
import { ContactSchema } from "./contact";

const VALID = {
  name: "Ioana Popescu",
  email: "ioana@example.com",
  phone: "0712345678",
  eventDate: "2026-06-01",
  message: "Vrem sa discutam despre nunta noastra.",
};

describe("ContactSchema", () => {
  it("accepts a fully valid submission", () => {
    expect(ContactSchema.safeParse(VALID).success).toBe(true);
  });

  it("trims whitespace-only fields to empty and rejects them", () => {
    expect(ContactSchema.safeParse({ ...VALID, name: "   " }).success).toBe(false);
    expect(ContactSchema.safeParse({ ...VALID, message: "\n\t " }).success).toBe(false);
  });

  it("rejects an invalid email", () => {
    expect(ContactSchema.safeParse({ ...VALID, email: "not-an-email" }).success).toBe(
      false,
    );
  });

  it("rejects missing fields", () => {
    const withoutName: Partial<typeof VALID> = { ...VALID };
    delete withoutName.name;
    expect(ContactSchema.safeParse(withoutName).success).toBe(false);
  });

  it("rejects a missing or blank phone number", () => {
    const withoutPhone: Partial<typeof VALID> = { ...VALID };
    delete withoutPhone.phone;
    expect(ContactSchema.safeParse(withoutPhone).success).toBe(false);
    expect(ContactSchema.safeParse({ ...VALID, phone: "   " }).success).toBe(false);
  });

  it("rejects non-string values (e.g. a File from FormData.get on a missing field)", () => {
    expect(ContactSchema.safeParse({ ...VALID, email: null }).success).toBe(false);
  });

  it("rejects a File object where a string field is expected", () => {
    const file = new File(["x"], "x.png", { type: "image/png" });
    expect(ContactSchema.safeParse({ ...VALID, name: file }).success).toBe(false);
  });

  it("accepts plus-addressed and subdomain emails", () => {
    expect(ContactSchema.safeParse({ ...VALID, email: "ioana+nunta@mail.example.co.uk" }).success).toBe(
      true,
    );
  });

  it("rejects an email with no domain", () => {
    expect(ContactSchema.safeParse({ ...VALID, email: "ioana@" }).success).toBe(false);
  });

  it("rejects an email with spaces", () => {
    expect(ContactSchema.safeParse({ ...VALID, email: "ioana popescu@example.com" }).success).toBe(
      false,
    );
  });

  it("accepts names and messages with diacritics and emoji", () => {
    expect(
      ContactSchema.safeParse({ ...VALID, name: "Ștefan Ionuț 🎉", message: "Nuntă în Iași ❤️" })
        .success,
    ).toBe(true);
  });

  it("has no length ceiling, so a very long message is accepted as-is (documented current behavior, not a recommendation)", () => {
    const longMessage = "a".repeat(20000);
    expect(ContactSchema.safeParse({ ...VALID, message: longMessage }).success).toBe(true);
  });

  it("trims surrounding whitespace from valid fields", () => {
    const parsed = ContactSchema.safeParse({ ...VALID, name: "  Ioana Popescu  " });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.name).toBe("Ioana Popescu");
  });
});
