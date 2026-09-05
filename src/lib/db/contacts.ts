import { getDb } from "./get-db";
import type { Contact } from "./models";

export type NewContact = Omit<Contact, "_id" | "createdAt">;

export async function insertContact(contact: NewContact) {
  const db = await getDb();
  await db.collection<Omit<Contact, "_id">>("contacts").insertOne({
    ...contact,
    createdAt: new Date(),
  });
}
