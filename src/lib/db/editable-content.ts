import { cache } from "react";
import { getDb } from "./get-db";
import { DEFAULT_EDITABLE_CONTENT } from "@/lib/content/editable-content";
import type { EditableContent } from "@/lib/content/editable-content";

const DOC_ID = "site";

interface EditableContentDoc extends EditableContent {
  _id: "site";
}

type PlainObject = Record<string, unknown>;

function isPlainObject(value: unknown): value is PlainObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// One level of nesting doesn't currently exist in EditableContent (every
// section is flat), but this stays recursive defensively — cheap, and
// correct if a future field is ever added as a nested object.
function deepMerge<T>(defaults: T, overrides: Partial<T> | undefined): T {
  if (!overrides) return defaults;
  const result: PlainObject = { ...(defaults as PlainObject) };
  for (const key of Object.keys(overrides as PlainObject)) {
    const overrideValue = (overrides as PlainObject)[key];
    const defaultValue = (defaults as PlainObject)[key];
    if (overrideValue === undefined) continue;
    result[key] =
      isPlainObject(overrideValue) && isPlainObject(defaultValue)
        ? deepMerge(defaultValue, overrideValue)
        : overrideValue;
  }
  return result as T;
}

// Singleton document (fixed string _id, same idea as SiteSettings in
// src/lib/db/models.ts) holding the admin-editable subset of site copy.
//
// Wrapped in React's cache() — nav/footer render on every page alongside
// the page's own content, and several of them read this within the same
// request; without per-request memoization that would be redundant Mongo
// round-trips for one page load. Deep-merging over DEFAULT_EDITABLE_CONTENT
// means the site renders correctly before the admin ever saves anything,
// and stays correct if a field is added to the schema before the next save.
export const getEditableContent = cache(async (): Promise<EditableContent> => {
  const db = await getDb();
  const doc = await db
    .collection<EditableContentDoc>("editableContent")
    .findOne({ _id: DOC_ID }, { projection: { _id: 0 } });
  return deepMerge(DEFAULT_EDITABLE_CONTENT, (doc as Partial<EditableContent> | null) ?? undefined);
});

export async function updateEditableContent(next: EditableContent): Promise<void> {
  const db = await getDb();
  await db
    .collection<EditableContentDoc>("editableContent")
    .updateOne({ _id: DOC_ID }, { $set: next }, { upsert: true });
}
