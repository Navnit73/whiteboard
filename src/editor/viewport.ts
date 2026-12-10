import type { Bounds } from "./geometry/bounds";
import type { Point } from "./geometry/shapes";
import type { Viewport } from "./store/ui-store";

export const MIN_SCALE = 0.1;
export const MAX_SCALE = 8;
export const ZOOM_STEP = 1.2;

export const clampScale = (s: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));

/** Zooms to `scale` keeping the board point under `screen` fixed. */
export function zoomAt(vp: Viewport, screen: Point, scale: number): Viewport {
  const s = clampScale(scale);
  return { x: screen.x - ((screen.x - vp.x) * s) / vp.scale, y: screen.y - ((screen.y - vp.y) * s) / vp.scale, scale: s };
}

/** Viewport that fits `bounds` inside a `width`×`height` screen with padding (never zooms in past 100%). */
export function fitBounds(bounds: Bounds, width: number, height: number, padding = 48): Viewport {
  const scale = clampScale(
    Math.min(1, (width - padding * 2) / Math.max(bounds.width, 1), (height - padding * 2) / Math.max(bounds.height, 1)),
  );
  return {
    x: width / 2 - (bounds.x + bounds.width / 2) * scale,
    y: height / 2 - (bounds.y + bounds.height / 2) * scale,
    scale,
  };
}

export const screenToWorld = (vp: Viewport, p: Point): Point => ({ x: (p.x - vp.x) / vp.scale, y: (p.y - vp.y) / vp.scale });
