"use client";

import { useEffect, useState } from "react";
import { Layer, Line, Rect } from "react-konva";
import { useEditor, useUI } from "../editor-context";
import { LASER_FADE_MS } from "../tools/laser";
import { ElementNode } from "./renderers/element-node";

/** Transient drawing that is never saved: the in-progress element, marquee, eraser trail and laser. */
export function OverlayLayer() {
  const preview = useUI((s) => s.preview);
  const marquee = useUI((s) => s.marquee);
  const eraserPath = useUI((s) => s.eraserPath);
  const eraserSize = useUI((s) => s.toolStyles.eraser?.eraserSize ?? 16);
  const scale = useUI((s) => s.viewport.scale);

  return (
    <Layer listening={false}>
      {preview && <ElementNode el={preview} />}
      {marquee && (
        <Rect
          {...marquee}
          fill="rgba(79,70,229,0.08)"
          stroke="#4f46e5"
          strokeWidth={1 / scale}
          dash={[4 / scale, 4 / scale]}
        />
      )}
      {eraserPath.length > 0 && (
        <Line
          points={eraserPath.flatMap((p) => [p.x, p.y])}
          stroke="rgba(113,113,122,0.35)"
          strokeWidth={eraserSize / scale}
          lineCap="round"
          lineJoin="round"
        />
      )}
      <LaserTrail />
    </Layer>
  );
}

function LaserTrail() {
  const { ui } = useEditor();
  const laser = useUI((s) => s.laser);
  const scale = useUI((s) => s.viewport.scale);
  const [, tick] = useState(0);

  // Keep fading the trail until it is empty.
  useEffect(() => {
    if (!laser.length) return;
    const frame = requestAnimationFrame(() => {
      const now = performance.now();
      const alive = laser.filter((p) => now - p.t < LASER_FADE_MS);
      if (alive.length !== laser.length) ui.set({ laser: alive });
      else tick((n) => n + 1);
    });
    return () => cancelAnimationFrame(frame);
  });

  if (laser.length < 2) return null;
  // The trail fades by dropping points older than LASER_FADE_MS.
  return (
    <>
      <Line
        points={laser.flatMap((p) => [p.x, p.y])}
        stroke="#ef4444"
        strokeWidth={6 / scale}
        lineCap="round"
        lineJoin="round"
        tension={0.4}
        shadowColor="#ef4444"
        shadowBlur={12}
      />
    </>
  );
}
