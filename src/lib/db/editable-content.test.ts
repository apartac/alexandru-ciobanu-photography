import { beforeEach, describe, expect, it } from "vitest";
import { getDb } from "./get-db";
import { getEditableContent, updateEditableContent } from "./editable-content";
import { DEFAULT_EDITABLE_CONTENT } from "@/lib/content/editable-content";
import type { EditableContent } from "@/lib/content/editable-content";

beforeEach(async () => {
  const db = await getDb();
  await db.collection("editableContent").deleteMany({});
});

describe("getEditableContent", () => {
  it("falls back to the default content when no document exists yet", async () => {
    expect(await getEditableContent()).toEqual(DEFAULT_EDITABLE_CONTENT);
  });

  it("fills in a field missing from a partially-saved document with its default", async () => {
    const db = await getDb();
    // Simulates a document saved before a field (about.yearsCount) existed
    // in the schema — getEditableContent must not render it blank.
    const aboutWithoutYearsCount: Record<string, unknown> = { ...DEFAULT_EDITABLE_CONTENT.about };
    delete aboutWithoutYearsCount.yearsCount;
    await db
      .collection<{ _id: string; about: unknown }>("editableContent")
      .updateOne({ _id: "site" }, { $set: { about: aboutWithoutYearsCount } }, { upsert: true });

    const result = await getEditableContent();
    expect(result.about.yearsCount).toBe(DEFAULT_EDITABLE_CONTENT.about.yearsCount);
    expect(result.about.heroSubtitle).toBe(aboutWithoutYearsCount.heroSubtitle);
  });
});

describe("updateEditableContent", () => {
  it("persists a full document and getEditableContent returns it back", async () => {
    const next: EditableContent = {
      ...DEFAULT_EDITABLE_CONTENT,
      home: { ...DEFAULT_EDITABLE_CONTENT.home, intro: "Text nou de test." },
    };
    await updateEditableContent(next);

    expect(await getEditableContent()).toEqual(next);
  });

  it("upserts (works even before any document exists)", async () => {
    const next: EditableContent = {
      ...DEFAULT_EDITABLE_CONTENT,
      contact: { ...DEFAULT_EDITABLE_CONTENT.contact, title: "Titlu nou" },
    };
    await updateEditableContent(next);
    expect((await getEditableContent()).contact.title).toBe("Titlu nou");
  });

  it("overwrites a previously saved value", async () => {
    await updateEditableContent({
      ...DEFAULT_EDITABLE_CONTENT,
      footer: { ...DEFAULT_EDITABLE_CONTENT.footer, address: "Prima" },
    });
    await updateEditableContent({
      ...DEFAULT_EDITABLE_CONTENT,
      footer: { ...DEFAULT_EDITABLE_CONTENT.footer, address: "A doua" },
    });
    expect((await getEditableContent()).footer.address).toBe("A doua");
  });
});
