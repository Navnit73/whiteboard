import { describe, expect, it } from "vitest";
import { parseClipboard, serializeClipboard } from "@/editor/clipboard";
import { createElement } from "@/editor/model/factory";

describe("clipboard", () => {
  const els = [createElement("shape", { x: 10, y: 10, z: 3 }), createElement("text", { x: 50, y: 60, text: "a", z: 4 })];

  it("pastes copies with new ids, offset, on top of existing content", () => {
    const pasted = parseClipboard(serializeClipboard(els), { offset: 24, baseZ: 100 })!;
    expect(pasted).toHaveLength(2);
    expect(pasted.map((e) => e.id)).not.toEqual(els.map((e) => e.id));
    expect(pasted[0]).toMatchObject({ x: 34, y: 34, z: 100 });
    expect(pasted[1]).toMatchObject({ x: 74, y: 84, z: 101, text: "a" });
  });

  it("ignores text that is not ours", () => {
    expect(parseClipboard("hello", { offset: 0, baseZ: 0 })).toBeNull();
    expect(parseClipboard('{"foo":1}', { offset: 0, baseZ: 0 })).toBeNull();
  });

  it("drops invalid elements from tampered clipboard data", () => {
    const text = serializeClipboard(els).replace('"shape":"rect"', '"shape":"virus"');
    expect(parseClipboard(text, { offset: 0, baseZ: 0 })).toHaveLength(1);
  });
});
