import type Konva from "konva";
import type { Point } from "../geometry/shapes";
import type { BoardDoc } from "../store/board-doc";
import type { UIStore } from "../store/ui-store";

export type ToolContext = {
  board: BoardDoc;
  ui: UIStore;
  stage: Konva.Stage;
  pageId: string;
};

export type PointerInfo = {
  /** Position in board (world) coordinates. */
  world: Point;
  pressure: number;
  pointerType: string;
  shift: boolean;
  /** Element id under the pointer, if any. */
  hitId: string | null;
  /** True for the second click of a double click. */
  double: boolean;
};

export type Tool = {
  cursor: string;
  onDown(ctx: ToolContext, p: PointerInfo): void;
  onMove(ctx: ToolContext, p: PointerInfo): void;
  onUp(ctx: ToolContext, p: PointerInfo): void;
  /** Gesture aborted (e.g. a second finger started a pinch). */
  onCancel?(ctx: ToolContext): void;
};
