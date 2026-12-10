import { lineFromDrag, shapeFromDrag, snap } from "../geometry/shapes";
import type { Element } from "../model/elements";
import { createElement } from "../model/factory";
import { GRID_SIZE } from "../store/ui-store";
import { propsFromStyle } from "./style";
import type { Point } from "../geometry/shapes";
import type { Tool, ToolContext } from "./types";

const MIN_DRAG = 4;

/** Shapes, lines and arrows: drag out a preview, commit on release. A click makes a default-sized element. */
export function dragShapeTool(kind: "shape" | "line" | "arrow"): Tool {
  let start: Point | null = null;

  const build = (ctx: ToolContext, end: Point, shift: boolean): Element => {
    const { toolStyles, snap: snapOn } = ctx.ui.get();
    const s = snapOn ? snapPoint(start!) : start!;
    const e = snapOn ? snapPoint(end) : end;
    if (kind === "shape") {
      return createElement("shape", { ...propsFromStyle("shape", toolStyles.shape ?? {}), ...shapeFromDrag(s, e, shift) } as never);
    }
    return createElement("line", { ...propsFromStyle("line", toolStyles[kind] ?? {}), ...lineFromDrag(s, e, shift) } as never);
  };

  return {
    cursor: "crosshair",
    onDown(ctx, p) {
      start = p.world;
      ctx.ui.set({ preview: null, selection: [] });
    },
    onMove(ctx, p) {
      if (start) ctx.ui.set({ preview: build(ctx, p.world, p.shift) });
    },
    onUp(ctx, p) {
      if (!start) return;
      const dragged = Math.hypot(p.world.x - start.x, p.world.y - start.y) >= MIN_DRAG;
      // A plain click creates a default-sized element at the click point.
      const end = dragged ? p.world : { x: start.x + (kind === "shape" ? 120 : 160), y: start.y + (kind === "shape" ? 80 : 0) };
      const el = { ...build(ctx, end, p.shift), z: ctx.board.nextZ(ctx.pageId) };
      ctx.board.addElements(ctx.pageId, [el]);
      ctx.ui.set({ preview: null, tool: "select", selection: [el.id] });
      start = null;
    },
    onCancel(ctx) {
      start = null;
      ctx.ui.set({ preview: null });
    },
  };
}

const snapPoint = (p: Point): Point => ({ x: snap(p.x, GRID_SIZE), y: snap(p.y, GRID_SIZE) });
