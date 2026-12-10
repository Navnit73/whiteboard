import { describe, expect, it } from "vitest";
import { boundsIntersect, elementBounds, hitTest, unionBounds } from "@/editor/geometry/bounds";
import { eraseFromStroke } from "@/editor/geometry/eraser";
import { lineFromDrag, shapeFromDrag, shapeOutline, snap } from "@/editor/geometry/shapes";
import { createElement } from "@/editor/model/factory";

const close = (a: number, b: number) => expect(a).toBeCloseTo(b, 5);

describe("elementBounds", () => {
  it("is the box of an unrotated shape", () => {
    const b = elementBounds(createElement("shape", { x: 10, y: 20, width: 100, height: 50, strokeWidth: 0 }));
    expect(b).toEqual({ x: 10, y: 20, width: 100, height: 50 });
  });

  it("covers the rotated corners (rotation is around the element origin)", () => {
    const b = elementBounds(createElement("shape", { x: 0, y: 0, width: 100, height: 100, strokeWidth: 0, rotation: 90 }));
    close(b.x, -100);
    close(b.y, 0);
    close(b.width, 100);
    close(b.height, 100);
  });

  it("includes stroke thickness for freehand strokes", () => {
    const b = elementBounds(createElement("stroke", { x: 5, y: 5, size: 10, points: [0, 0, 0.5, 20, 10, 0.5] }));
    expect(b).toEqual({ x: 0, y: 0, width: 30, height: 20 });
  });

  it("handles lines drawn right-to-left", () => {
    const b = elementBounds(createElement("line", { x: 0, y: 0, strokeWidth: 2, points: [100, 50, 0, 0] }));
    expect(b.x).toBeLessThanOrEqual(0);
    expect(b.x + b.width).toBeGreaterThanOrEqual(100);
  });

  it("grows text height with wrapped lines", () => {
    const short = elementBounds(createElement("text", { text: "hi", width: 200, fontSize: 20 }));
    const long = elementBounds(createElement("text", { text: "word ".repeat(80), width: 200, fontSize: 20 }));
    expect(long.height).toBeGreaterThan(short.height * 5);
  });
});

describe("bounds helpers", () => {
  it("detects overlap and union", () => {
    const a = { x: 0, y: 0, width: 10, height: 10 };
    expect(boundsIntersect(a, { x: 5, y: 5, width: 10, height: 10 })).toBe(true);
    expect(boundsIntersect(a, { x: 11, y: 0, width: 5, height: 5 })).toBe(false);
    expect(unionBounds([a, { x: 20, y: -5, width: 5, height: 5 }])).toEqual({ x: 0, y: -5, width: 25, height: 15 });
    expect(unionBounds([])).toBeNull();
  });
});

describe("hitTest", () => {
  it("hits near a stroke and misses away from it", () => {
    const s = createElement("stroke", { x: 0, y: 0, size: 4, points: [0, 0, 0.5, 100, 0, 0.5] });
    expect(hitTest(s, { x: 50, y: 3 }, 2)).toBe(true);
    expect(hitTest(s, { x: 50, y: 20 }, 2)).toBe(false);
  });

  it("hits inside a filled shape but only the outline of an unfilled one", () => {
    const filled = createElement("shape", { x: 0, y: 0, width: 100, height: 100, fill: "#ff0000" });
    const empty = createElement("shape", { x: 0, y: 0, width: 100, height: 100, fill: "transparent" });
    expect(hitTest(filled, { x: 50, y: 50 }, 0)).toBe(true);
    expect(hitTest(empty, { x: 50, y: 50 }, 0)).toBe(false);
    expect(hitTest(empty, { x: 0, y: 50 }, 2)).toBe(true);
  });

  it("respects rotation", () => {
    const r = createElement("shape", { x: 0, y: 0, width: 100, height: 10, fill: "#ff0000", rotation: 90 });
    expect(hitTest(r, { x: -5, y: 50 }, 0)).toBe(true);
    expect(hitTest(r, { x: 50, y: 5 }, 0)).toBe(false);
  });

  it("hits anywhere on a sticky note or text box", () => {
    expect(hitTest(createElement("sticky", { x: 0, y: 0 }), { x: 100, y: 100 }, 0)).toBe(true);
    expect(hitTest(createElement("text", { x: 0, y: 0, text: "hello" }), { x: 10, y: 10 }, 0)).toBe(true);
  });
});

describe("eraseFromStroke", () => {
  const line = createElement("stroke", {
    x: 0,
    y: 0,
    size: 2,
    points: Array.from({ length: 11 }, (_, i) => [i * 10, 0, 0.5]).flat(),
  });

  it("returns null when the eraser misses", () => {
    expect(eraseFromStroke(line, [{ x: 50, y: 100 }], 5)).toBeNull();
  });

  it("splits a stroke in two when erased in the middle", () => {
    const parts = eraseFromStroke(line, [{ x: 50, y: 0 }], 5)!;
    expect(parts).toHaveLength(2);
    expect(parts.every((p) => p.type === "stroke" && p.id !== line.id)).toBe(true);
    const xs = parts.map((p) => {
      const b = elementBounds(p);
      return [b.x + 1, b.x + b.width - 1];
    });
    expect(xs[0][1]).toBeLessThan(50);
    expect(xs[1][0]).toBeGreaterThan(50);
  });

  it("removes the stroke entirely when everything is erased", () => {
    expect(eraseFromStroke(line, line.points.length ? Array.from({ length: 11 }, (_, i) => ({ x: i * 10, y: 0 })) : [], 6)).toEqual([]);
  });

  it("works on a moved stroke (points are relative to x, y)", () => {
    const moved = { ...line, x: 1000 };
    expect(eraseFromStroke(moved, [{ x: 50, y: 0 }], 5)).toBeNull();
    expect(eraseFromStroke(moved, [{ x: 1050, y: 0 }], 5)).toHaveLength(2);
  });
});

describe("drag helpers", () => {
  it("normalises a drag in any direction into a positive box", () => {
    expect(shapeFromDrag({ x: 100, y: 100 }, { x: 40, y: 60 }, false)).toEqual({ x: 40, y: 60, width: 60, height: 40 });
  });

  it("makes a square when constrained", () => {
    expect(shapeFromDrag({ x: 0, y: 0 }, { x: -30, y: 80 }, true)).toEqual({ x: -80, y: 0, width: 80, height: 80 });
  });

  it("snaps a constrained line to 15° steps", () => {
    const { points } = lineFromDrag({ x: 0, y: 0 }, { x: 100, y: 3 }, true);
    close(points[3], 0);
    close(points[2], Math.hypot(100, 3));
  });

  it("snaps values to the grid", () => {
    expect(snap(37, 24)).toBe(48);
    expect(snap(-13, 24)).toBe(-24);
  });

  it("builds outlines for every shape kind", () => {
    for (const shape of ["rect", "ellipse", "triangle", "polygon"] as const) {
      const pts = shapeOutline(createElement("shape", { shape, width: 100, height: 100 }));
      expect(pts.length).toBeGreaterThanOrEqual(6);
      expect(Math.max(...pts.filter((_, i) => i % 2 === 0))).toBeLessThanOrEqual(100.0001);
    }
  });
});
