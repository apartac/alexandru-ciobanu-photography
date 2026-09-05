import { MongoMemoryServer } from "mongodb-memory-server";

// Starts one real (in-memory) MongoDB instance for the whole test run, so
// src/lib/db/*.ts tests exercise actual MongoDB query behavior instead of a
// mocked driver. process.env set here is inherited by the worker
// processes Vitest spawns to run the actual test files.
export default async function setup() {
  const mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  process.env.MONGODB_DB = "test";

  return async () => {
    await mongod.stop();
  };
}
