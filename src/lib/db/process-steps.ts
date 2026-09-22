import { getDb } from "./get-db";
import { toObjectId } from "./object-id";
import type { ProcessStep } from "./models";

export async function getProcessSteps(): Promise<ProcessStep[]> {
  const db = await getDb();
  return db
    .collection<ProcessStep>("processSteps")
    .find({}, { sort: { order: 1 } })
    .toArray();
}

export interface ProcessStepInput {
  title: string;
  description: string;
}

// Only title/description are updatable — the 4 steps and their "step"
// (01-04) label are fixed, seeded once, never added/removed/reordered.
export async function updateProcessStep(id: string, input: ProcessStepInput): Promise<void> {
  const _id = toObjectId(id);
  if (!_id) return;
  const db = await getDb();
  await db.collection<ProcessStep>("processSteps").updateOne({ _id }, { $set: { ...input } });
}
