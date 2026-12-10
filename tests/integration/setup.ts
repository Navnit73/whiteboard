import { inject } from "vitest";

// Runs before each test file's imports, so src/lib/env.ts sees the in-memory database.
process.env.MONGODB_URI = inject("mongoUri");
