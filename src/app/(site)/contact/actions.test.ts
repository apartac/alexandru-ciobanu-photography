import { beforeEach, describe, expect, it, vi } from "vitest";

const mockSendContactNotification = vi.fn();
vi.mock("@/lib/mailer", () => ({
  sendContactNotification: (...args: unknown[]) => mockSendContactNotification(...args),
}));

let mockLang: "ro" | "en" = "ro";
vi.mock("@/lib/i18n/get-lang", () => ({
  getLang: async () => mockLang,
}));

vi.mock("next/headers", () => ({
  headers: async () => ({ get: () => null }),
}));

import { submitContact } from "./actions";
import { getDb } from "@/lib/db/get-db";

function formDataFrom(fields: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [key, value] of Object.entries(fields)) fd.set(key, value);
  return fd;
}

const VALID_FIELDS = {
  name: "Ioana Popescu",
  email: "ioana@example.com",
  phone: "0712345678",
  eventDate: "2026-06-01",
  message: "Vrem sa discutam despre nunta noastra.",
};

beforeEach(async () => {
  mockSendContactNotification.mockReset();
  mockLang = "ro";
  const db = await getDb();
  await db.collection("contacts").deleteMany({});
  await db.collection("rateLimits").deleteMany({});
});

describe("submitContact", () => {
  it("rejects invalid input without touching the database or sending an email", async () => {
    const result = await submitContact(
      { status: "idle" },
      formDataFrom({ ...VALID_FIELDS, email: "not-an-email" }),
    );
    expect(result).toEqual({ status: "error" });

    const db = await getDb();
    expect(await db.collection("contacts").countDocuments()).toBe(0);
    expect(mockSendContactNotification).not.toHaveBeenCalled();
  });

  it("stores a valid submission and attempts to send the notification email", async () => {
    const result = await submitContact({ status: "idle" }, formDataFrom(VALID_FIELDS));
    expect(result).toEqual({ status: "success" });

    const db = await getDb();
    const docs = await db.collection("contacts").find({}).toArray();
    expect(docs).toHaveLength(1);
    expect(docs[0].name).toBe(VALID_FIELDS.name);
    expect(docs[0].phone).toBe(VALID_FIELDS.phone);
    expect(docs[0].locale).toBe("ro");

    expect(mockSendContactNotification).toHaveBeenCalledWith(
      expect.objectContaining({ name: VALID_FIELDS.name, email: VALID_FIELDS.email }),
    );
  });

  it("records the visitor's current site language as the submission locale", async () => {
    mockLang = "en";
    await submitContact({ status: "idle" }, formDataFrom(VALID_FIELDS));

    const db = await getDb();
    const [doc] = await db.collection("contacts").find({}).toArray();
    expect(doc.locale).toBe("en");
  });

  it("still reports success even when sending the email fails — the DB write is the source of truth", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    mockSendContactNotification.mockRejectedValue(new Error("SMTP down"));

    const result = await submitContact({ status: "idle" }, formDataFrom(VALID_FIELDS));

    expect(result).toEqual({ status: "success" });
    const db = await getDb();
    expect(await db.collection("contacts").countDocuments()).toBe(1);
    expect(consoleError).toHaveBeenCalled();

    consoleError.mockRestore();
  });

  it("rate-limits after 5 submissions within the window", async () => {
    for (let i = 0; i < 5; i++) {
      await submitContact({ status: "idle" }, formDataFrom(VALID_FIELDS));
    }
    const result = await submitContact({ status: "idle" }, formDataFrom(VALID_FIELDS));
    expect(result.status).toBe("error");
    expect(result.message).toMatch(/Prea multe mesaje/);

    const db = await getDb();
    expect(await db.collection("contacts").countDocuments()).toBe(5);
  });
});
