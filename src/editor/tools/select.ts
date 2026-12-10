import { boundsIntersect, elementBounds } from "../geometry/bounds";
import { shapeFromDrag, snap, type Point } from "../geometry/shapes";
import { GRID_SIZE } from "../store/ui-store";
import type { Tool } from "./types";

/**
 * Click to select (Shift toggles), drag to move the selection, drag on empty space for a marquee.
 * Moves are applied to the Konva nodes while dragging and written to the board once on release.
 */
export const selectTool: Tool = (() => {
  let mode: "drag" | "marquee" | null = null;
  let start: Point = { x: 0, y: 0 };
  let origins = new Map<string, Point>();
  let delta: Point = { x: 0, y: 0 };
  let baseSelection: string[] = [];

  return {
    cursor: "default",
    onDown(ctx, p) {
      const { selection } = ctx.ui.get();
      start = p.world;
      delta = { x: 0, y: 0 };
      if (p.hitId) {
        const el = ctx.board.getElements(ctx.pageId).find((e) => e.id === p.hitId);
        if (p.double && el && (el.type === "text" || el.type === "sticky")) {
          ctx.ui.set({ selection: [el.id], editingId: el.id });
          mode = null;
          return;
        }
        let next = selection;
        if (p.shift) next = selection.includes(p.hitId) ? selection.filter((id) => id !== p.hitId) : [...selection, p.hitId];
        else if (!selection.includes(p.hitId)) next = [p.hitId];
        ctx.ui.set({ selection: next });
        if (!next.includes(p.hitId)) return void (mode = null);
        mode = "drag";
        const byId = new Map(ctx.board.getElements(ctx.pageId).map((e) => [e.id, e]));
        origins = new Map(next.flatMap((id) => (byId.has(id) ? [[id, { x: byId.get(id)!.x, y: byId.get(id)!.y }]] : [])));
      } else {
        mode = "marquee";
        baseSelection = p.shift ? selection : [];
        ctx.ui.set({ selection: baseSelection, marquee: null });
      }
    },
    onMove(ctx, p) {
      if (mode === "drag") {
        delta = { x: p.world.x - start.x, y: p.world.y - start.y };
        for (const [id, o] of origins) ctx.stage.findOne(`#${id}`)?.position({ x: o.x + delta.x, y: o.y + delta.y });
      } else if (mode === "marquee") {
        ctx.ui.set({ marquee: shapeFromDrag(start, p.world, false) });
      }
    },
    onUp(ctx) {
      if (mode === "drag" && (delta.x || delta.y)) {
        let { x: dx, y: dy } = delta;
        const first = origins.values().next().value;
        if (ctx.ui.get().snap && first) {
          dx = snap(first.x + dx, GRID_SIZE) - first.x;
          dy = snap(first.y + dy, GRID_SIZE) - first.y;
        }
        ctx.board.updateElements(
          ctx.pageId,
          [...origins].map(([id, o]) => ({ id, patch: { x: o.x + dx, y: o.y + dy } })),
        );
      } else if (mode === "marquee") {
        const m = ctx.ui.get().marquee;
        const hits =
          m && (m.width > 2 || m.height > 2)
            ? ctx.board.getElements(ctx.pageId).filter((el) => boundsIntersect(elementBounds(el), m)).map((el) => el.id)
            : [];
        ctx.ui.set({ marquee: null, selection: [...new Set([...baseSelection, ...hits])] });
      }
      mode = null;
    },
    onCancel(ctx) {
      for (const [id, o] of origins) ctx.stage.findOne(`#${id}`)?.position(o);
      mode = null;
      ctx.ui.set({ marquee: null });
    },
  };
})();
