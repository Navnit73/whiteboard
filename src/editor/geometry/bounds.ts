import type { Element, TextElement } from "../model/elements";
import { shapeOutline, type Point } from "./shapes";

export type Bounds = { x: number; y: number; width: number; height: number };

export const TEXT_LINE_HEIGHT = 1.25;

/** Text height is not stored; estimate it the same way the renderer wraps (≈0.55em per character). */
export function estimateTextHeight(el: Pick<TextElement, "text" | "width" | "fontSize">): number {
  const charsPerLine = Math.max(1, Math.floor(el.width / (el.fontSize * 0.55)));
  const lines = el.text.split("\n").reduce((n, para) => n + Math.max(1, Math.ceil(para.length / charsPerLine)), 0);
  return lines * el.fontSize * TEXT_LINE_HEIGHT;
}

/** Bounds in the element's own (unrotated) coordinates, relative to (x, y). */
export function localBounds(el: Element): Bounds {
  switch (el.type) {
    case "stroke": {
      const xs = el.points.filter((_, i) => i % 3 === 0);
      const ys = el.points.filter((_, i) => i % 3 === 1);
      return pad(fromExtents(xs, ys), el.size / 2);
    }
    case "line": {
      const [x1, y1, x2, y2] = el.points;
      return pad(fromExtents([x1, x2], [y1, y2]), el.strokeWidth * (el.startArrow || el.endArrow ? 3 : 0.5));
    }
    case "shape":
      return pad({ x: 0, y: 0, width: el.width, height: el.height }, el.strokeWidth / 2);
    case "text":
      return { x: 0, y: 0, width: el.width, height: estimateTextHeight(el) };
    case "sticky":
      return { x: 0, y: 0, width: el.width, height: el.height };
  }
}

/** Axis-aligned bounds in world coordinates, including rotation (around the element origin). */
export function elementBounds(el: Element): Bounds {
  const b = localBounds(el);
  const corners = [
    [b.x, b.y],
    [b.x + b.width, b.y],
    [b.x + b.width, b.y + b.height],
    [b.x, b.y + b.height],
  ].map(([x, y]) => toWorld(el, { x, y }));
  return fromExtents(
    corners.map((p) => p.x),
    corners.map((p) => p.y),
  );
}

export function boundsIntersect(a: Bounds, b: Bounds): boolean {
  return a.x <= b.x + b.width && b.x <= a.x + a.width && a.y <= b.y + b.height && b.y <= a.y + a.height;
}

export function unionBounds(list: Bounds[]): Bounds | null {
  if (!list.length) return null;
  return fromExtents(
    list.flatMap((b) => [b.x, b.x + b.width]),
    list.flatMap((b) => [b.y, b.y + b.height]),
  );
}

/** Whether a world point touches the element (within `tolerance` world units). */
export function hitTest(el: Element, world: Point, tolerance: number): boolean {
  const p = toLocal(el, world);
  switch (el.type) {
    case "stroke": {
      const r = el.size / 2 + tolerance;
      const pts = el.points;
      if (pts.length === 3) return Math.hypot(p.x - pts[0], p.y - pts[1]) <= r;
      for (let i = 0; i + 5 < pts.length; i += 3) {
        if (distToSegment(p, pts[i], pts[i + 1], pts[i + 3], pts[i + 4]) <= r) return true;
      }
      return false;
    }
    case "line": {
      const [x1, y1, x2, y2] = el.points;
      return distToSegment(p, x1, y1, x2, y2) <= el.strokeWidth / 2 + tolerance;
    }
    case "shape": {
      const outline = shapeOutline(el);
      if (el.fill !== "transparent" && insidePolygon(p, outline)) return true;
      return distToPolygonEdge(p, outline) <= el.strokeWidth / 2 + tolerance;
    }
    case "text":
    case "sticky": {
      const b = localBounds(el);
      return p.x >= b.x - tolerance && p.x <= b.x + b.width + tolerance && p.y >= b.y - tolerance && p.y <= b.y + b.height + tolerance;
    }
  }
}

export function toWorld(el: Pick<Element, "x" | "y" | "rotation">, p: Point): Point {
  const a = (el.rotation * Math.PI) / 180;
  return { x: el.x + p.x * Math.cos(a) - p.y * Math.sin(a), y: el.y + p.x * Math.sin(a) + p.y * Math.cos(a) };
}

export function toLocal(el: Pick<Element, "x" | "y" | "rotation">, p: Point): Point {
  const a = (-el.rotation * Math.PI) / 180;
  const dx = p.x - el.x;
  const dy = p.y - el.y;
  return { x: dx * Math.cos(a) - dy * Math.sin(a), y: dx * Math.sin(a) + dy * Math.cos(a) };
}

export function distToSegment(p: Point, x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  const t = len2 ? Math.max(0, Math.min(1, ((p.x - x1) * dx + (p.y - y1) * dy) / len2)) : 0;
  return Math.hypot(p.x - (x1 + t * dx), p.y - (y1 + t * dy));
}

function distToPolygonEdge(p: Point, pts: number[]): number {
  let min = Infinity;
  for (let i = 0; i < pts.length; i += 2) {
    const j = (i + 2) % pts.length;
    min = Math.min(min, distToSegment(p, pts[i], pts[i + 1], pts[j], pts[j + 1]));
  }
  return min;
}

function insidePolygon(p: Point, pts: number[]): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) {
    const [xi, yi, xj, yj] = [pts[i], pts[i + 1], pts[j], pts[j + 1]];
    if (yi > p.y !== yj > p.y && p.x < ((xj - xi) * (p.y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function fromExtents(xs: number[], ys: number[]): Bounds {
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

function pad(b: Bounds, n: number): Bounds {
  return { x: b.x - n, y: b.y - n, width: b.width + 2 * n, height: b.height + 2 * n };
}
