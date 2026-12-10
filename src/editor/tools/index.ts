import type { ToolId } from "../store/ui-store";
import { drawTool } from "./draw";
import { eraserTool } from "./eraser";
import { laserTool } from "./laser";
import { selectTool } from "./select";
import { dragShapeTool } from "./shape";
import { textTool } from "./text";
import type { Tool } from "./types";

/** Hand panning is handled by the canvas itself (also via Space or the middle mouse button). */
const handTool: Tool = { cursor: "grab", onDown() {}, onMove() {}, onUp() {} };

export const TOOLS: Record<ToolId, Tool> = {
  select: selectTool,
  hand: handTool,
  pen: drawTool("pen"),
  highlighter: drawTool("highlighter"),
  eraser: eraserTool,
  text: textTool("text"),
  shape: dragShapeTool("shape"),
  line: dragShapeTool("line"),
  arrow: dragShapeTool("arrow"),
  sticky: textTool("sticky"),
  laser: laserTool,
};
