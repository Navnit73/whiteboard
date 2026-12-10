// Starts a throwaway MongoDB replica set, then builds and serves the app against it for Playwright.
import { spawn } from "node:child_process";
import { rmSync } from "node:fs";
import { MongoMemoryReplSet } from "mongodb-memory-server";

const port = process.env.PORT ?? "3100";
const outbox = ".data/e2e-outbox";
rmSync(outbox, { recursive: true, force: true });

const replSet = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: "wiredTiger" } });

const env = {
  ...process.env,
  MONGODB_URI: replSet.getUri("whiteboard-e2e"),
  BETTER_AUTH_SECRET: "e2e-secret-e2e-secret-e2e-secret-e2e",
  BETTER_AUTH_URL: `http://localhost:${port}`,
  EMAIL_OUTBOX_DIR: outbox,
  RESEND_API_KEY: "",
  GOOGLE_CLIENT_ID: "",
  GOOGLE_CLIENT_SECRET: "",
  // Exposes window.__whiteboard (read access to the board) for editor tests. Inlined at build time.
  NEXT_PUBLIC_E2E: "1",
};

const run = (cmd, args) =>
  new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { env, stdio: "inherit" });
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} ${args.join(" ")} exited ${code}`))));
  });

const shutdown = async (code = 0) => {
  await replSet.stop();
  process.exit(code);
};
process.on("SIGINT", () => shutdown());
process.on("SIGTERM", () => shutdown());

try {
  await run("npx", ["next", "build"]);
  await run("npx", ["next", "start", "-p", port]);
} catch (err) {
  console.error(err);
  await shutdown(1);
}
