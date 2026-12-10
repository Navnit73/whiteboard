import * as Y from "yjs";
import { elementSchema, SCHEMA_VERSION, type BoardSnapshot, type Element, type ElementPatch } from "../model/elements";
import { newId } from "../model/factory";
import { parseSnapshot } from "../model/snapshot";

/** Transaction origin for the local user's actions; only these are undoable. */
const LOCAL = "local";
const INIT = "init";

type YElement = Y.Map<unknown>;
type YPage = Y.Map<unknown>; // { name: string, elements: Y.Map<YElement> }

export type PageInfo = { id: string; name: string };
export type ElementUpdate = { id: string; patch: ElementPatch };

/**
 * The board document: pages and their elements, stored in a Y.Doc so it can be synced and merged.
 *
 * Layout: `pageOrder` (Y.Array of page ids) + `pages` (Y.Map pageId -> page map). Each element is its own
 * Y.Map, so concurrent edits to different fields of one element merge instead of overwriting each other.
 */
export class BoardDoc {
  readonly doc: Y.Doc;
  private readonly order: Y.Array<string>;
  private readonly pages: Y.Map<YPage>;
  private readonly undoManager: Y.UndoManager;
  private readonly elementCache = new WeakMap<YElement, Element>();
  private readonly listCache = new Map<string, Element[]>();
  private pagesCache: PageInfo[] | null = null;

  constructor(doc = new Y.Doc()) {
    this.doc = doc;
    this.order = doc.getArray("pageOrder");
    this.pages = doc.getMap("pages");
    this.undoManager = new Y.UndoManager([this.order, this.pages], {
      trackedOrigins: new Set([LOCAL]),
      captureTimeout: 0, // every action is its own undo step
    });
    this.order.observe(() => (this.pagesCache = null));
    this.pages.observeDeep((events) => {
      for (const e of events) {
        if (e.path.length === 0) {
          this.pagesCache = null;
          for (const key of e.keys.keys()) this.listCache.delete(key);
          continue;
        }
        this.listCache.delete(String(e.path[0]));
        if (e.path.length === 1) this.pagesCache = null; // page name changed
        if (e.path.length === 3) this.elementCache.delete(e.target as YElement); // element field changed
      }
    });
  }

  /** A new board with one empty page (not undoable). */
  static create(firstPageName = "Page 1"): BoardDoc {
    const board = new BoardDoc();
    board.doc.transact(() => board.insertPage(newId(), firstPageName, 0), INIT);
    return board;
  }

  /** Builds a board from untrusted snapshot data (validated and migrated). */
  static fromSnapshot(input: unknown): BoardDoc {
    const snapshot = parseSnapshot(input);
    const board = new BoardDoc();
    board.doc.transact(() => {
      snapshot.pages.forEach((page, i) => {
        const elements = board.insertPage(page.id, page.name, i);
        for (const el of page.elements) elements.set(el.id, toYElement(el));
      });
    }, INIT);
    return board;
  }

  toSnapshot(): BoardSnapshot {
    return structuredClone({
      schemaVersion: SCHEMA_VERSION,
      pages: this.listPages().map((p) => ({ id: p.id, name: p.name, elements: this.getElements(p.id) })),
    });
  }

  /** Calls `listener` after every change, local or remote. Returns an unsubscribe function. */
  subscribe(listener: () => void): () => void {
    this.doc.on("update", listener);
    return () => this.doc.off("update", listener);
  }

  /** Groups several operations into one undo step. */
  batch(fn: () => void) {
    this.doc.transact(fn, LOCAL);
  }

  // ---- pages ----

  listPages(): PageInfo[] {
    this.pagesCache ??= this.order
      .toArray()
      .filter((id) => this.pages.has(id))
      .map((id) => ({ id, name: String(this.pages.get(id)!.get("name") ?? "") }));
    return this.pagesCache;
  }

  addPage(name: string, index = this.order.length): string {
    const id = newId();
    this.batch(() => this.insertPage(id, name, index));
    return id;
  }

  renamePage(id: string, name: string) {
    this.batch(() => this.page(id).set("name", name.slice(0, 100)));
  }

  movePage(id: string, toIndex: number) {
    const from = this.order.toArray().indexOf(id);
    if (from === -1) throw new Error(`Unknown page ${id}`);
    this.batch(() => {
      this.order.delete(from, 1);
      this.order.insert(Math.max(0, Math.min(toIndex, this.order.length)), [id]);
    });
  }

  duplicatePage(id: string, name?: string): string {
    const source = this.page(id);
    const copyId = newId();
    const index = this.order.toArray().indexOf(id) + 1;
    this.batch(() => {
      const elements = this.insertPage(copyId, name ?? String(source.get("name")), index);
      for (const el of this.getElements(id)) {
        const copy = { ...el, id: newId() };
        elements.set(copy.id, toYElement(copy));
      }
    });
    return copyId;
  }

  deletePage(id: string) {
    if (this.listPages().length <= 1) throw new Error("A board must keep at least one page");
    const index = this.order.toArray().indexOf(id);
    this.batch(() => {
      if (index !== -1) this.order.delete(index, 1);
      this.pages.delete(id);
    });
  }

  // ---- elements ----

  /** Elements of a page sorted by z. Returns the same array (and element objects) until something changes. */
  getElements(pageId: string): Element[] {
    const cached = this.listCache.get(pageId);
    if (cached) return cached;
    const list: Element[] = [];
    this.elements(pageId).forEach((yEl) => {
      let el = this.elementCache.get(yEl);
      if (!el) {
        // Data from other clients is validated again here; invalid elements are skipped, not rendered.
        const parsed = elementSchema.safeParse(yEl.toJSON());
        if (!parsed.success) return;
        el = parsed.data;
        this.elementCache.set(yEl, el);
      }
      list.push(el);
    });
    list.sort((a, b) => a.z - b.z || (a.id < b.id ? -1 : 1));
    this.listCache.set(pageId, list);
    return list;
  }

  addElements(pageId: string, elements: Element[]) {
    const valid = elements.map((el) => elementSchema.parse(el));
    const target = this.elements(pageId);
    this.batch(() => valid.forEach((el) => target.set(el.id, toYElement(el))));
  }

  /** Applies partial updates; every resulting element is validated before anything is written. */
  updateElements(pageId: string, updates: ElementUpdate[]) {
    const target = this.elements(pageId);
    const current = new Map(this.getElements(pageId).map((el) => [el.id, el]));
    const writes = updates.flatMap(({ id, patch }) => {
      const el = current.get(id);
      const yEl = target.get(id);
      if (!el || !yEl) return [];
      const fields: Record<string, unknown> = { ...patch };
      delete fields.id; // id and type can never change
      delete fields.type;
      elementSchema.parse({ ...el, ...fields });
      const changed = Object.entries(fields).filter(([k, v]) => v !== undefined && !sameValue(el[k as keyof Element], v));
      return changed.length ? [{ yEl, changed }] : [];
    });
    if (!writes.length) return;
    this.batch(() => writes.forEach(({ yEl, changed }) => changed.forEach(([k, v]) => yEl.set(k, v))));
  }

  deleteElements(pageId: string, ids: string[]) {
    const target = this.elements(pageId);
    this.batch(() => ids.forEach((id) => target.delete(id)));
  }

  /** z for a new element so it draws on top of everything on the page. */
  nextZ(pageId: string): number {
    const els = this.getElements(pageId);
    return els.length ? els[els.length - 1].z + 1 : 0;
  }

  bringToFront(pageId: string, ids: string[]) {
    const set = new Set(ids);
    let z = this.nextZ(pageId);
    const moving = this.getElements(pageId).filter((el) => set.has(el.id));
    this.updateElements(pageId, moving.map((el) => ({ id: el.id, patch: { z: z++ } })));
  }

  sendToBack(pageId: string, ids: string[]) {
    const set = new Set(ids);
    const els = this.getElements(pageId);
    const moving = els.filter((el) => set.has(el.id));
    let z = (els[0]?.z ?? 0) - moving.length;
    this.updateElements(pageId, moving.map((el) => ({ id: el.id, patch: { z: z++ } })));
  }

  // ---- history ----

  undo() {
    this.undoManager.undo();
  }
  redo() {
    this.undoManager.redo();
  }
  canUndo() {
    return this.undoManager.canUndo();
  }
  canRedo() {
    return this.undoManager.canRedo();
  }

  destroy() {
    this.undoManager.destroy();
  }

  // ---- internals ----

  private page(id: string): YPage {
    const page = this.pages.get(id);
    if (!page) throw new Error(`Unknown page ${id}`);
    return page;
  }

  private elements(pageId: string): Y.Map<YElement> {
    return this.page(pageId).get("elements") as Y.Map<YElement>;
  }

  private insertPage(id: string, name: string, index: number): Y.Map<YElement> {
    const page = new Y.Map<unknown>();
    const elements = new Y.Map<YElement>();
    page.set("name", name);
    page.set("elements", elements);
    this.pages.set(id, page);
    this.order.insert(Math.min(index, this.order.length), [id]);
    return elements;
  }
}

function toYElement(el: Element): YElement {
  return new Y.Map<unknown>(Object.entries(el));
}

function sameValue(a: unknown, b: unknown): boolean {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => v === b[i]);
  return a === b;
}
