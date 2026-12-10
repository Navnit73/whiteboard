import { createElement } from "../model/factory";
import { propsFromStyle } from "./style";
import type { Tool } from "./types";

/** Text and sticky notes: a click creates the element (or edits the one clicked) and opens the text editor. */
export function textTool(kind: "text" | "sticky"): Tool {
  return {
    cursor: kind === "text" ? "text" : "copy",
    onDown() {},
    onMove() {},
    onUp(ctx, p) {
      const existing = p.hitId ? ctx.board.getElements(ctx.pageId).find((e) => e.id === p.hitId) : undefined;
      if (existing && (existing.type === "text" || existing.type === "sticky")) {
        ctx.ui.set({ selection: [existing.id], editingId: existing.id });
        return;
      }
      const style = ctx.ui.get().toolStyles[kind] ?? {};
      const el =
        kind === "text"
          ? createElement("text", { ...propsFromStyle("text", style), x: p.world.x, y: p.world.y - 12 } as never)
          : createElement("sticky", { ...propsFromStyle("sticky", style), x: p.world.x - 100, y: p.world.y - 100 } as never);
      ctx.board.addElements(ctx.pageId, [{ ...el, z: ctx.board.nextZ(ctx.pageId) }]);
      ctx.ui.set({ selection: [el.id], editingId: el.id, tool: "select" });
    },
  };
}
