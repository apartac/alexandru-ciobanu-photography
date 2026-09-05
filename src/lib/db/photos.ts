import { getDb } from "./get-db";
import type { Photo } from "./models";

interface PhotoDoc extends Photo {
  order: number;
}

export async function getPhotoPool(): Promise<Photo[]> {
  const db = await getDb();
  const docs = await db
    .collection<PhotoDoc>("photos")
    .find({}, { sort: { order: 1 } })
    .toArray();
  return docs.map(({ publicId, secureUrl, width, height }) => ({
    publicId,
    secureUrl,
    width,
    height,
  }));
}
