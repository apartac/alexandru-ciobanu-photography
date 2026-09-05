import { ObjectId } from "mongodb";

// `new ObjectId(id)` throws on a malformed string instead of returning null —
// callers pass ids that ultimately come from client-supplied form data /
// Server Action arguments, so a malformed id must fail gracefully (treated
// the same as "not found") rather than crash the action uncaught.
export function toObjectId(id: string): ObjectId | null {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}
