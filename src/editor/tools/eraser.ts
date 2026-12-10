import { hitTest } from "../geometry/bounds";
import { eraseFromStroke } from "../geometry/eraser";
import type { Element } from "../model/elements";
import type { Tool, ToolContext } from "./types";

/**
 * Object mode removes every element the eraser touches. Stroke mode cuts freehand strokes where the eraser
 * passes (other elements are removed whole). Changes are applied on release as one undo step.
 */
export const eraserTool: Tool = (() => {
  let active = false;

  const radius = (ctx: ToolContext) => (ctx.ui.get().toolStyles.eraser?.eraserSize ?? 16) / 2 / ctx.ui.get().viewport.scale;

  const track = (ctx: ToolContext, world: { x: number; y: number }) => {
    const { erasing, eraserPath, toolStyles } = ctx.ui.get();
    const r = radius(ctx);
    const hits = ctx.board
      .getElements(ctx.pageId)
      .filter((el) => !erasing.includes(el.id) && hitTest(el, world, r))
      .filter((el) => toolStyles.eraser?.eraserMode !== "stroke" || el.type !== "stroke");
    ctx.ui.set({ eraserPath: [...eraserPath, world], erasing: hits.length ? [...erasing, ...hits.map((h) => h.id)] : erasing });
  };

  return {
    cursor: "cell",
    onDown(ctx, p) {
      active = true;
      ctx.ui.set({ erasing: [], eraserPath: [], selection: [] });
      track(ctx, p.world);
    },
    onMove(ctx, p) {
      if (active) track(ctx, p.world);
    },
    onUp(ctx) {
      if (!active) return;
      active = false;
      const { erasing, eraserPath, toolStyles } = ctx.ui.get();
      const removed = new Set(erasing);
      const added: Element[] = [];
      if (toolStyles.eraser?.eraserMode === "stroke") {
        for (const el of ctx.board.getElements(ctx.pageId)) {
          if (el.type !== "stroke" || removed.has(el.id)) continue;
          const pieces = eraseFromStroke(el, eraserPath, radius(ctx));
          if (pieces) {
            removed.add(el.id);
            added.push(...pieces);
          }
        }
      }
      if (removed.size) {
        ctx.board.batch(() => {
          ctx.board.deleteElements(ctx.pageId, [...removed]);
          if (added.length) ctx.board.addElements(ctx.pageId, added);
        });
      }
      ctx.ui.set({ erasing: [], eraserPath: [] });
    },
    onCancel(ctx) {
      active = false;
      ctx.ui.set({ erasing: [], eraserPath: [] });
    },
  };
})();
