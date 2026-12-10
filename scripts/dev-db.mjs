// Local MongoDB for development without Docker: a single-node replica set (needed for transactions),
// with data kept in .data/mongo between restarts. Usage: npm run db
import { mkdirSync } from "node:fs";
import { MongoMemoryReplSet } from "mongodb-memory-server";

const dbPath = ".data/mongo";
mkdirSync(dbPath, { recursive: true });

const replSet = await MongoMemoryReplSet.create({
  replSet: { count: 1, name: "rs0", storageEngine: "wiredTiger" },
  instanceOpts: [{ port: 27017, dbPath }],
});

console.log(`MongoDB ready: ${replSet.getUri("whiteboard")}`);
console.log("Press Ctrl+C to stop.");

const stop = async () => {
  await replSet.stop({ doCleanup: false }); // keep data on disk
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
