import { describe, expect, it } from "vitest";
import { createElement } from "@/editor/model/factory";
import { elementSchema, SCHEMA_VERSION } from "@/editor/model/elements";
import { parseSnapshot } from "@/editor/model/snapshot";

const page = (elements: unknown[]) => ({ id: "page-0001", name: "Page 1", elements });

describe("element factory", () => {
  it.each(["stroke", "shape", "line", "text", "sticky"] as const)("creates a valid %s with defaults", (type) => {
    const el = createElement(type, { x: 10, y: 20 });
    expect(elementSchema.parse(el)).toEqual(el);
    expect(el.id).toMatch(/^[\w-]{8,}$/);
  });

  it("gives every element a unique id", () => {
    const ids = new Set(Array.from({ length: 200 }, () => createElement("shape", {}).id));
    expect(ids.size).toBe(200);
  });
});

describe("parseSnapshot", () => {
  it("round-trips a valid snapshot unchanged", () => {
    const snapshot = {
      schemaVersion: SCHEMA_VERSION,
      pages: [page([createElement("stroke", { points: [0, 0, 0.5, 5, 5, 0.7] }), createElement("text", { text: "x²" })])],
    };
    expect(parseSnapshot(JSON.parse(JSON.stringify(snapshot)))).toEqual(snapshot);
  });

  it("rejects a snapshot from a newer schema version", () => {
    expect(() => parseSnapshot({ schemaVersion: SCHEMA_VERSION + 1, pages: [page([])] })).toThrow(/version/i);
  });

  it("rejects unknown element types and bad values", () => {
    expect(() => parseSnapshot({ schemaVersion: 1, pages: [page([{ ...createElement("shape", {}), type: "virus" }])] })).toThrow();
    expect(() => parseSnapshot({ schemaVersion: 1, pages: [page([{ ...createElement("shape", {}), x: Number.NaN }])] })).toThrow();
    expect(() => parseSnapshot({ schemaVersion: 1, pages: [page([{ ...createElement("text", {}), color: "red;}" }])] })).toThrow();
  });

  it("requires at least one page", () => {
    expect(() => parseSnapshot({ schemaVersion: 1, pages: [] })).toThrow();
  });

  it("strips unknown fields instead of storing them", () => {
    const el = { ...createElement("shape", {}), evil: "<script>" };
    const parsed = parseSnapshot({ schemaVersion: 1, pages: [page([el])] });
    expect(parsed.pages[0].elements[0]).not.toHaveProperty("evil");
  });
});
