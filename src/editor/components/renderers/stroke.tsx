import { getStroke } from "perfect-freehand";
import { useMemo } from "react";
import { Line } from "react-konva";
import type { StrokeElement } from "../../model/elements";

/** Freehand ink: perfect-freehand turns points + pressure into a filled outline. */
export function StrokeRenderer({ el }: { el: StrokeElement }) {
  const outline = useMemo(() => {
    const input: number[][] = [];
    for (let i = 0; i < el.points.length; i += 3) input.push([el.points[i], el.points[i + 1], el.points[i + 2]]);
    const pen = el.tool === "pen";
    return getStroke(input, {
      size: el.size,
      thinning: pen ? 0.55 : 0,
      smoothing: 0.5,
      streamline: pen ? 0.45 : 0.3,
      simulatePressure: pen && el.simulatePressure,
      start: { cap: true },
      end: { cap: true },
      last: true,
    }).flat();
  }, [el.points, el.size, el.tool, el.simulatePressure]);

  return <Line points={outline} closed fill={el.color} perfectDrawEnabled={false} hitStrokeWidth={8} />;
}
