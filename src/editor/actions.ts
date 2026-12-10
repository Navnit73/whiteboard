import { parseClipboard, serializeClipboard } from "./clipboard";
import { elementBounds, unionBounds } from "./geometry/bounds";
import type { Element } from "./model/elements";
import type { BoardDoc } from "./store/board-doc";
import type { ToolId, UIStore } from "./store/ui-store";
import { stylePatch, type Style, type StyleKey } from "./tools/style";
import { fitBounds, zoomAt } from "./viewport";

const PASTE_OFFSET = 24;

/** Editor commands shared by keyboard shortcuts, toolbars and the properties panel. */
export function createActions(board: BoardDoc, ui: UIStore) {
  const page = () => ui.get().pageId;
  const selected = (): Element[] => {
    const ids = new Set(ui.get().selection);
    return board.getElements(page()).filter((el) => ids.has(el.id));
  };
  /** Drops ids that no longer exist (after undo, deletes by others, page switch). */
  const pruneSelection = () => {
    const ids = new Set(board.getElements(page()).map((e) => e.id));
    const { selection, editingId } = ui.get();
    ui.set({ selection: selection.filter((id) => ids.has(id)), editingId: editingId && ids.has(editingId) ? editingId : null });
  };
  let pasteCount = 0;
  let lastPasted = "";

  const insertCopies = (text: string, offset: number) => {
    const copies = parseClipboard(text, { offset, baseZ: board.nextZ(page()) });
    if (!copies?.length) return false;
    board.addElements(page(), copies);
    ui.set({ selection: copies.map((c) => c.id), tool: "select" });
    return true;
  };

  return {
    setTool(tool: ToolId) {
      ui.set({ tool, editingId: null, preview: null, marquee: null, ...(tool === "select" ? {} : { selection: [] }) });
    },
    undo() {
      board.undo();
      pruneSelection();
    },
    redo() {
      board.redo();
      pruneSelection();
    },
    selectAll() {
      ui.set({ tool: "select", selection: board.getElements(page()).map((e) => e.id) });
    },
    clearSelection() {
      ui.set({ selection: [], editingId: null });
    },
    deleteSelection() {
      const ids = ui.get().selection;
      if (!ids.length) return;
      board.deleteElements(page(), ids);
      ui.set({ selection: [], editingId: null });
    },
    duplicateSelection() {
      const els = selected();
      if (els.length) insertCopies(serializeClipboard(els), PASTE_OFFSET);
    },
    nudge(dx: number, dy: number) {
      board.updateElements(page(), selected().map((el) => ({ id: el.id, patch: { x: el.x + dx, y: el.y + dy } })));
    },
    bringToFront() {
      board.bringToFront(page(), ui.get().selection);
    },
    sendToBack() {
      board.sendToBack(page(), ui.get().selection);
    },
    copyText(): string | null {
      const els = selected();
      return els.length ? serializeClipboard(els) : null;
    },
    /** Returns false if the text is not board content (so the browser can handle it). */
    paste(text: string): boolean {
      pasteCount = text === lastPasted ? pasteCount + 1 : 1;
      lastPasted = text;
      return insertCopies(text, PASTE_OFFSET * pasteCount);
    },
    /** Sets styles on the selection (one undo step) if there is one, otherwise on the current tool's defaults. */
    setStyle(style: Partial<Style>) {
      const keys = Object.keys(style) as StyleKey[];
      const els = selected();
      if (els.length) {
        board.updateElements(
          page(),
          els.flatMap((el) => {
            const patch = keys.reduce((acc, k) => ({ ...acc, ...stylePatch(el.type, k, style[k] as never) }), {});
            return Object.keys(patch).length ? [{ id: el.id, patch }] : [];
          }),
        );
        return;
      }
      const { tool, toolStyles } = ui.get();
      ui.set({ toolStyles: { ...toolStyles, [tool]: { ...toolStyles[tool], ...style } } });
    },
    goToPage(pageId: string) {
      ui.set({ pageId, selection: [], editingId: null, preview: null });
    },
    /** Zooms around the centre of a `size` screen: factor > 1 zooms in; `null` resets to 100%. */
    zoom(factor: number | null, size: { width: number; height: number }) {
      const vp = ui.get().viewport;
      ui.set({ viewport: zoomAt(vp, { x: size.width / 2, y: size.height / 2 }, factor === null ? 1 : vp.scale * factor) });
    },
    zoomToFit(size: { width: number; height: number }) {
      const bounds = unionBounds(board.getElements(page()).map(elementBounds));
      ui.set({ viewport: bounds ? fitBounds(bounds, size.width, size.height) : { x: 0, y: 0, scale: 1 } });
    },
    pruneSelection,
  };
}

export type EditorActions = ReturnType<typeof createActions>;
