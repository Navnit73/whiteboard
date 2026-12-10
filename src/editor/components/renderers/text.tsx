import { Rect, Text } from "react-konva";
import { TEXT_LINE_HEIGHT } from "../../geometry/bounds";
import { STICKY_COLORS, type StickyElement, type TextElement } from "../../model/elements";
import { canvasFont } from "./fonts";

export const STICKY_PADDING = 14;

const fontStyle = (bold: boolean, italic: boolean) => [italic && "italic", bold && "bold"].filter(Boolean).join(" ") || "normal";

export function TextRenderer({ el }: { el: TextElement }) {
  return (
    <Text
      text={el.text}
      width={el.width}
      fontSize={el.fontSize}
      fontFamily={canvasFont(el.fontFamily)}
      fontStyle={fontStyle(el.bold, el.italic)}
      align={el.align}
      lineHeight={TEXT_LINE_HEIGHT}
      fill={el.color}
      wrap="word"
      perfectDrawEnabled={false}
    />
  );
}

export function StickyRenderer({ el }: { el: StickyElement }) {
  return (
    <>
      <Rect
        width={el.width}
        height={el.height}
        fill={STICKY_COLORS[el.color]}
        cornerRadius={4}
        shadowColor="#000"
        shadowOpacity={0.12}
        shadowBlur={8}
        shadowOffsetY={2}
        perfectDrawEnabled={false}
      />
      <Text
        x={STICKY_PADDING}
        y={STICKY_PADDING}
        width={el.width - STICKY_PADDING * 2}
        height={el.height - STICKY_PADDING * 2}
        text={el.text}
        fontSize={el.fontSize}
        fontFamily={canvasFont("sans")}
        lineHeight={TEXT_LINE_HEIGHT}
        fill="#18181b"
        wrap="word"
        ellipsis
        listening={false}
        perfectDrawEnabled={false}
      />
    </>
  );
}
