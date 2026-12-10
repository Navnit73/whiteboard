import { boardSnapshotSchema, SCHEMA_VERSION, type BoardSnapshot } from "./elements";

/** Migrations from version N to N+1, keyed by N. Add one whenever SCHEMA_VERSION is bumped. */
const MIGRATIONS: Record<number, (snapshot: Record<string, unknown>) => Record<string, unknown>> = {};

/** Validates untrusted board data (imports, clipboard, storage) and migrates it to the current schema. */
export function parseSnapshot(input: unknown): BoardSnapshot {
  if (typeof input !== "object" || input === null) throw new Error("Board data must be an object");
  let data = input as Record<string, unknown>;
  let version = typeof data.schemaVersion === "number" ? data.schemaVersion : 0;
  if (version > SCHEMA_VERSION) throw new Error(`Board schema version ${version} is newer than supported (${SCHEMA_VERSION})`);
  while (version < SCHEMA_VERSION) {
    const migrate = MIGRATIONS[version];
    if (!migrate) throw new Error(`No migration from board schema version ${version}`);
    data = { ...migrate(data), schemaVersion: ++version };
  }
  return boardSnapshotSchema.parse(data);
}
