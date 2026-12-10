import type { StrokeElement } from "../model/elements";
import { createElement } from "../model/factory";
import { propsFromStyle } from "./style";
import type { Tool, ToolContext } from "./types";

/** Pen and highlighter: collect points while the pointer is down, commit one stroke on release. */
export function drawTool(kind: "pen" | "highlighter"): Tool {
  let stroke: StrokeElement | null = null;
  let realPressure = false;

  const finish = (ctx: ToolContext, commit: boolean) => {
    if (stroke && commit && stroke.points.length >= 3) {
      ctx.board.addElements(ctx.pageId, [{ ...stroke, simulatePressure: !realPressure, z: ctx.board.nextZ(ctx.pageId) }]);
    }
    stroke = null;
    ctx.ui.set({ preview: null });
  };

  return {
    cursor: "crosshair",
    onDown(ctx, p) {
      // Pens report real pressure; mice and most touch screens report 0 or 0.5.
      realPressure = p.pointerType === "pen" && p.pressure > 0 && p.pressure !== 0.5;
      const style = ctx.ui.get().toolStyles[kind] ?? {};
      stroke = createElement("stroke", {
        ...propsFromStyle("stroke", style),
        tool: kind,
        x: p.world.x,
        y: p.world.y,
        points: [0, 0, p.pressure || 0.5],
      } as Partial<StrokeElement>);
      ctx.ui.set({ preview: stroke });
    },
    onMove(ctx, p) {
      if (!stroke) return;
      const n = stroke.points.length;
      const dx = p.world.x - stroke.x;
      const dy = p.world.y - stroke.y;
      // Skip sub-pixel moves to keep stored strokes small.
      if (Math.hypot(dx - stroke.points[n - 3], dy - stroke.points[n - 2]) < 0.75) return;
      stroke = { ...stroke, points: [...stroke.points, dx, dy, p.pressure || 0.5] };
      ctx.ui.set({ preview: stroke });
    },
    onUp: (ctx) => finish(ctx, true),
    onCancel: (ctx) => finish(ctx, false),
  };
}

