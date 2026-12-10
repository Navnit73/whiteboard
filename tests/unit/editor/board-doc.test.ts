import { describe, expect, it, vi } from "vitest";
import * as Y from "yjs";
import { createElement } from "@/editor/model/factory";
import { BoardDoc } from "@/editor/store/board-doc";

const rect = (props = {}) => createElement("shape", { x: 0, y: 0, ...props });

function setup() {
  const board = BoardDoc.create();
  const pageId = board.listPages()[0].id;
  return { board, pageId };
}

describe("BoardDoc pages", () => {
  it("starts with one page", () => {
    expect(BoardDoc.create().listPages()).toHaveLength(1);
  });

  it("adds, renames, moves, duplicates and deletes pages", () => {
    const { board, pageId } = setup();
    const second = board.addPage("Second");
    board.renamePage(pageId, "First");
    expect(board.listPages().map((p) => p.name)).toEqual(["First", "Second"]);

    board.movePage(second, 0);
    expect(board.listPages().map((p) => p.id)).toEqual([second, pageId]);

    board.addElements(pageId, [rect()]);
    const copy = board.duplicatePage(pageId);
    expect(board.getElements(copy)).toHaveLength(1);
    expect(board.getElements(copy)[0].id).not.toBe(board.getElements(pageId)[0].id);

    board.deletePage(second);
    expect(board.listPages().map((p) => p.id)).toEqual([pageId, copy]);
  });

  it("refuses to delete the last page", () => {
    const { board, pageId } = setup();
    expect(() => board.deletePage(pageId)).toThrow();
  });
});

describe("BoardDoc elements", () => {
  it("adds elements and returns them sorted by z", () => {
    const { board, pageId } = setup();
    const a = rect({ z: 2 });
    const b = rect({ z: 1 });
    board.addElements(pageId, [a, b]);
    expect(board.getElements(pageId).map((e) => e.id)).toEqual([b.id, a.id]);
  });

  it("updates only the given fields and validates the result", () => {
    const { board, pageId } = setup();
    const a = rect();
    board.addElements(pageId, [a]);
    board.updateElements(pageId, [{ id: a.id, patch: { x: 50, fill: "#ff0000" } }]);
    expect(board.getElements(pageId)[0]).toMatchObject({ x: 50, fill: "#ff0000", width: a.width });
    expect(() => board.updateElements(pageId, [{ id: a.id, patch: { fill: "not-a-colour" } }])).toThrow();
    expect(board.getElements(pageId)[0]).toMatchObject({ fill: "#ff0000" });
  });

  it("rejects invalid elements", () => {
    const { board, pageId } = setup();
    expect(() => board.addElements(pageId, [{ ...rect(), width: -5 }])).toThrow();
    expect(board.getElements(pageId)).toHaveLength(0);
  });

  it("deletes elements", () => {
    const { board, pageId } = setup();
    const [a, b] = [rect(), rect()];
    board.addElements(pageId, [a, b]);
    board.deleteElements(pageId, [a.id]);
    expect(board.getElements(pageId).map((e) => e.id)).toEqual([b.id]);
  });

  it("brings to front and sends to back", () => {
    const { board, pageId } = setup();
    const [a, b, c] = [rect({ z: 1 }), rect({ z: 2 }), rect({ z: 3 })];
    board.addElements(pageId, [a, b, c]);
    board.bringToFront(pageId, [a.id]);
    expect(board.getElements(pageId).map((e) => e.id)).toEqual([b.id, c.id, a.id]);
    board.sendToBack(pageId, [c.id]);
    expect(board.getElements(pageId).map((e) => e.id)).toEqual([c.id, b.id, a.id]);
    expect(board.nextZ(pageId)).toBeGreaterThan(Math.max(...board.getElements(pageId).map((e) => e.z)));
  });

  it("reuses unchanged element objects between reads (cheap re-renders)", () => {
    const { board, pageId } = setup();
    const [a, b] = [rect({ z: 1 }), rect({ z: 2 })];
    board.addElements(pageId, [a, b]);
    const before = board.getElements(pageId);
    board.updateElements(pageId, [{ id: b.id, patch: { x: 9 } }]);
    const after = board.getElements(pageId);
    expect(after).not.toBe(before);
    expect(after[0]).toBe(before[0]);
    expect(after[1]).not.toBe(before[1]);
  });

  it("notifies subscribers on change", () => {
    const { board, pageId } = setup();
    const listener = vi.fn();
    const unsubscribe = board.subscribe(listener);
    board.addElements(pageId, [rect()]);
    expect(listener).toHaveBeenCalled();
    unsubscribe();
    listener.mockClear();
    board.addElements(pageId, [rect()]);
    expect(listener).not.toHaveBeenCalled();
  });
});

describe("BoardDoc undo/redo", () => {
  it("undoes and redoes each action as one step", () => {
    const { board, pageId } = setup();
    const a = rect();
    board.addElements(pageId, [a]);
    board.updateElements(pageId, [{ id: a.id, patch: { x: 100 } }]);
    board.updateElements(pageId, [{ id: a.id, patch: { y: 100 } }]);

    board.undo();
    expect(board.getElements(pageId)[0]).toMatchObject({ x: 100, y: 0 });
    board.undo();
    expect(board.getElements(pageId)[0]).toMatchObject({ x: 0, y: 0 });
    board.undo();
    expect(board.getElements(pageId)).toHaveLength(0);
    expect(board.canUndo()).toBe(false);

    board.redo();
    board.redo();
    expect(board.getElements(pageId)[0]).toMatchObject({ x: 100, y: 0 });
  });

  it("clears redo after a new action", () => {
    const { board, pageId } = setup();
    board.addElements(pageId, [rect()]);
    board.undo();
    board.addElements(pageId, [rect()]);
    expect(board.canRedo()).toBe(false);
  });

  it("does not undo the initial page or remote changes", () => {
    const { board, pageId } = setup();
    expect(board.canUndo()).toBe(false);

    const remote = new Y.Doc();
    Y.applyUpdate(remote, Y.encodeStateAsUpdate(board.doc));
    const remoteBoard = new BoardDoc(remote);
    remoteBoard.addElements(pageId, [rect()]);
    Y.applyUpdate(board.doc, Y.encodeStateAsUpdate(remote));

    expect(board.getElements(pageId)).toHaveLength(1);
    expect(board.canUndo()).toBe(false);
  });

  it("can undo page changes", () => {
    const { board } = setup();
    const id = board.addPage("Extra");
    board.undo();
    expect(board.listPages().map((p) => p.id)).not.toContain(id);
  });
});

describe("BoardDoc serialization", () => {
  it("round-trips through a snapshot", () => {
    const { board, pageId } = setup();
    board.addElements(pageId, [rect({ z: 1 }), createElement("stroke", { z: 2, points: [0, 0, 0.5, 3, 4, 0.6] })]);
    board.addPage("Two");
    const snapshot = board.toSnapshot();
    expect(BoardDoc.fromSnapshot(JSON.parse(JSON.stringify(snapshot))).toSnapshot()).toEqual(snapshot);
  });

  it("round-trips through a Yjs binary update (what gets stored and synced)", () => {
    const { board, pageId } = setup();
    board.addElements(pageId, [rect()]);
    const copy = new Y.Doc();
    Y.applyUpdate(copy, Y.encodeStateAsUpdate(board.doc));
    expect(new BoardDoc(copy).toSnapshot()).toEqual(board.toSnapshot());
  });

  it("merges concurrent edits to different fields of the same element", () => {
    const { board, pageId } = setup();
    const a = rect();
    board.addElements(pageId, [a]);
    const other = new Y.Doc();
    Y.applyUpdate(other, Y.encodeStateAsUpdate(board.doc));

    board.updateElements(pageId, [{ id: a.id, patch: { x: 10 } }]);
    new BoardDoc(other).updateElements(pageId, [{ id: a.id, patch: { fill: "#00ff00" } }]);
    Y.applyUpdate(board.doc, Y.encodeStateAsUpdate(other));

    expect(board.getElements(pageId)[0]).toMatchObject({ x: 10, fill: "#00ff00" });
  });
});
