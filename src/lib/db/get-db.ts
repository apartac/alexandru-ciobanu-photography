import getMongoClient from "@/lib/mongodb";

export async function getDb() {
  const client = await getMongoClient();
  return client.db(process.env.MONGODB_DB);
}
