import { Arrow } from "react-konva";
import type { LineElement } from "../../model/elements";

export function LineRenderer({ el }: { el: LineElement }) {
  const head = el.strokeWidth * 3 + 6;
  return (
    <Arrow
      points={el.points}
      stroke={el.stroke}
      fill={el.stroke}
      strokeWidth={el.strokeWidth}
      lineCap="round"
      lineJoin="round"
      dash={el.dash ? [el.strokeWidth * 4, el.strokeWidth * 3] : undefined}
      pointerAtBeginning={el.startArrow}
      pointerAtEnding={el.endArrow}
      pointerLength={head}
      pointerWidth={head}
      hitStrokeWidth={Math.max(el.strokeWidth, 14)}
      perfectDrawEnabled={false}
    />
  );
}
