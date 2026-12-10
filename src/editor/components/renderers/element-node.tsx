import { memo } from "react";
import { Group } from "react-konva";
import type { Element } from "../../model/elements";
import { LineRenderer } from "./line";
import { ShapeRenderer } from "./shape";
import { StrokeRenderer } from "./stroke";
import { StickyRenderer, TextRenderer } from "./text";

function Body({ el }: { el: Element }) {
  switch (el.type) {
    case "stroke":
      return <StrokeRenderer el={el} />;
    case "shape":
      return <ShapeRenderer el={el} />;
    case "line":
      return <LineRenderer el={el} />;
    case "text":
      return <TextRenderer el={el} />;
    case "sticky":
      return <StickyRenderer el={el} />;
  }
}

/**
 * One board element. The Group carries position/rotation (the Transformer edits it) and the element id,
 * which the canvas uses for hit-testing. Memoised: BoardDoc keeps unchanged element objects identical.
 */
export const ElementNode = memo(function ElementNode({ el, hidden, faded }: { el: Element; hidden?: boolean; faded?: boolean }) {
  return (
    <Group
      id={el.id}
      name="element"
      x={el.x}
      y={el.y}
      rotation={el.rotation}
      opacity={faded ? el.opacity * 0.25 : el.opacity}
      visible={!hidden}
    >
      <Body el={el} />
    </Group>
  );
});
