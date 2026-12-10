import type { ShapeElement } from "../model/elements";

export type Point = { x: number; y: number };

export const snap = (value: number, grid: number) => Math.round(value / grid) * grid;

/** Box from a drag gesture, in any direction. `square` keeps width === height (Shift). */
export function shapeFromDrag(start: Point, end: Point, square: boolean) {
  let dx = end.x - start.x;
  let dy = end.y - start.y;
  if (square) {
    const side = Math.max(Math.abs(dx), Math.abs(dy));
    dx = Math.sign(dx || 1) * side;
    dy = Math.sign(dy || 1) * side;
  }
  return { x: Math.min(start.x, start.x + dx), y: Math.min(start.y, start.y + dy), width: Math.abs(dx), height: Math.abs(dy) };
}

/** Line from a drag gesture. `snapAngle` rounds the direction to 15° steps (Shift). */
export function lineFromDrag(start: Point, end: Point, snapAngle: boolean) {
  let dx = end.x - start.x;
  let dy = end.y - start.y;
  if (snapAngle) {
    const step = Math.PI / 12;
    const angle = Math.round(Math.atan2(dy, dx) / step) * step;
    const length = Math.hypot(dx, dy);
    dx = Math.cos(angle) * length;
    dy = Math.sin(angle) * length;
  }
  return { x: start.x, y: start.y, points: [0, 0, dx, dy] as [number, number, number, number] };
}

/** Flat [x, y, ...] outline of a shape in its local coordinates (0..width, 0..height). */
export function shapeOutline(el: Pick<ShapeElement, "shape" | "width" | "height" | "sides">): number[] {
  const { width: w, height: h } = el;
  switch (el.shape) {
    case "rect":
      return [0, 0, w, 0, w, h, 0, h];
    case "triangle":
      return [w / 2, 0, w, h, 0, h];
    case "ellipse":
      return regular(48, w, h, 0);
    case "polygon":
      return regular(el.sides, w, h, -Math.PI / 2);
  }
}

function regular(n: number, w: number, h: number, start: number): number[] {
  return Array.from({ length: n }, (_, i) => {
    const a = start + (i / n) * Math.PI * 2;
    return [w / 2 + (Math.cos(a) * w) / 2, h / 2 + (Math.sin(a) * h) / 2];
  }).flat();
}
