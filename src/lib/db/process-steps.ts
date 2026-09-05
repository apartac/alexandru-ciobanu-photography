import { getDb } from "./get-db";
import type { ProcessStep } from "./models";

export async function getProcessSteps(): Promise<ProcessStep[]> {
  const db = await getDb();
  return db
    .collection<ProcessStep>("processSteps")
    .find({}, { sort: { order: 1 } })
    .toArray();
}
