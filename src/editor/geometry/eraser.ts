import type { StrokeElement } from "../model/elements";
import { newId } from "../model/factory";
import { toLocal } from "./bounds";
import type { Point } from "./shapes";

/**
 * Removes the parts of a stroke within `radius` of any eraser point (world coordinates).
 * Returns null if nothing was erased, otherwise the remaining pieces as new strokes (possibly none).
 */
export function eraseFromStroke(stroke: StrokeElement, eraser: Point[], radius: number): StrokeElement[] | null {
  const local = eraser.map((p) => toLocal(stroke, p));
  const r = radius + stroke.size / 2;
  const pts = stroke.points;
  const keep: boolean[] = [];
  for (let i = 0; i < pts.length; i += 3) {
    keep.push(!local.some((e) => Math.hypot(pts[i] - e.x, pts[i + 1] - e.y) <= r));
  }
  if (keep.every(Boolean)) return null;

  const pieces: StrokeElement[] = [];
  let run: number[] = [];
  const flush = () => {
    if (run.length >= 6) pieces.push({ ...stroke, id: newId(), points: run });
    run = [];
  };
  keep.forEach((k, i) => (k ? run.push(pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2]) : flush()));
  flush();
  return pieces;
}
