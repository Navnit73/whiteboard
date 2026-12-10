import { describe, expect, it } from "vitest";
import { fitBounds, MAX_SCALE, screenToWorld, zoomAt } from "@/editor/viewport";

describe("viewport", () => {
  it("keeps the point under the cursor fixed when zooming", () => {
    const vp = { x: 30, y: -20, scale: 1.5 };
    const screen = { x: 400, y: 300 };
    const before = screenToWorld(vp, screen);
    const after = screenToWorld(zoomAt(vp, screen, 3), screen);
    expect(after.x).toBeCloseTo(before.x);
    expect(after.y).toBeCloseTo(before.y);
  });

  it("clamps zoom", () => {
    expect(zoomAt({ x: 0, y: 0, scale: 1 }, { x: 0, y: 0 }, 1000).scale).toBe(MAX_SCALE);
  });

  it("fits content in the centre of the screen without zooming in past 100%", () => {
    const vp = fitBounds({ x: 100, y: 100, width: 50, height: 50 }, 800, 600);
    expect(vp.scale).toBe(1);
    expect(screenToWorld(vp, { x: 400, y: 300 })).toEqual({ x: 125, y: 125 });
    expect(fitBounds({ x: 0, y: 0, width: 4000, height: 100 }, 800, 600).scale).toBeLessThan(0.2);
  });
});
