import { MongoClient } from "mongodb";

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function connect(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Missing MONGODB_URI environment variable");
  return new MongoClient(uri).connect();
}

// Connects lazily (on first call, not at module load) so importing this
// module — including during `next build`'s page-data collection, which
// evaluates route modules without executing them — never requires
// MONGODB_URI to be set. Cached on `global` so repeated calls within the
// same server instance (and across Next.js dev hot-reloads) reuse one
// connection instead of opening a new one per request.
export default function getMongoClient(): Promise<MongoClient> {
  if (!global._mongoClientPromise) {
    global._mongoClientPromise = connect();
  }
  return global._mongoClientPromise;
}
