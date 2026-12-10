import { Ellipse, Line, Rect } from "react-konva";
import { shapeOutline } from "../../geometry/shapes";
import type { ShapeElement } from "../../model/elements";

export function ShapeRenderer({ el }: { el: ShapeElement }) {
  const common = {
    stroke: el.stroke,
    strokeWidth: el.strokeWidth,
    fill: el.fill === "transparent" ? undefined : el.fill,
    dash: el.dash ? [el.strokeWidth * 4, el.strokeWidth * 3] : undefined,
    // Unfilled shapes are clickable on their outline only; widen it so it is easy to hit.
    hitStrokeWidth: Math.max(el.strokeWidth, 12),
    perfectDrawEnabled: false,
  };
  switch (el.shape) {
    case "rect":
      return <Rect width={el.width} height={el.height} cornerRadius={el.cornerRadius} {...common} />;
    case "ellipse":
      return <Ellipse x={el.width / 2} y={el.height / 2} radiusX={el.width / 2} radiusY={el.height / 2} {...common} />;
    default:
      return <Line points={shapeOutline(el)} closed lineJoin="round" {...common} />;
  }
}
