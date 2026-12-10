import { rmSync } from "node:fs";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import type { TestProject } from "vitest/node";

declare module "vitest" {
  export interface ProvidedContext {
    mongoUri: string;
  }
}

// A replica set (not a standalone server) so Better Auth can use transactions, as on Atlas.
export default async function setup(project: TestProject) {
  rmSync(".data/test-outbox", { recursive: true, force: true });
  const replSet = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: "wiredTiger" } });
  project.provide("mongoUri", replSet.getUri("whiteboard-test"));
  return async () => {
    await replSet.stop();
  };
}
