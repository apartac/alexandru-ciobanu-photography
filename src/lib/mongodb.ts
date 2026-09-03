import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const options = {};

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

let clientPromise: Promise<MongoClient>;

// Reuse the client across hot reloads in dev so each edit doesn't open a new connection.
if (process.env.NODE_ENV === "development") {
  if (!global._mongoClientPromise) {
    if (!uri) throw new Error("Missing MONGODB_URI environment variable");
    global._mongoClientPromise = new MongoClient(uri, options).connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  if (!uri) throw new Error("Missing MONGODB_URI environment variable");
  clientPromise = new MongoClient(uri, options).connect();
}

export default clientPromise;
