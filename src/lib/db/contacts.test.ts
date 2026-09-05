import { beforeEach, describe, expect, it } from "vitest";
import { getDb } from "./get-db";
import { insertContact } from "./contacts";

beforeEach(async () => {
  const db = await getDb();
  await db.collection("contacts").deleteMany({});
});

describe("insertContact", () => {
  it("stores the submission with a generated createdAt timestamp", async () => {
    const before = new Date();

    await insertContact({
      name: "Ioana Popescu",
      email: "ioana@example.com",
      phone: "0712345678",
      eventDate: "2026-06-01",
      message: "Vrem sa discutam despre nunta noastra.",
      locale: "ro",
    });

    const db = await getDb();
    const docs = await db.collection("contacts").find({}).toArray();
    expect(docs).toHaveLength(1);

    const doc = docs[0];
    expect(doc.name).toBe("Ioana Popescu");
    expect(doc.email).toBe("ioana@example.com");
    expect(doc.locale).toBe("ro");
    expect(doc.createdAt).toBeInstanceOf(Date);
    expect(doc.createdAt.getTime()).toBeGreaterThanOrEqual(before.getTime());
  });

  it("stores multiple submissions independently", async () => {
    await insertContact({
      name: "A",
      email: "a@example.com",
      phone: "0711111111",
      eventDate: "2026-01-01",
      message: "m1",
      locale: "ro",
    });
    await insertContact({
      name: "B",
      email: "b@example.com",
      phone: "0722222222",
      eventDate: "2026-02-02",
      message: "m2",
      locale: "en",
    });

    const db = await getDb();
    const docs = await db.collection("contacts").find({}).toArray();
    expect(docs).toHaveLength(2);
    expect(docs.map((d) => d.name).sort()).toEqual(["A", "B"]);
  });
});
