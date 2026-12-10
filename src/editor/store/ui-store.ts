import type { Bounds } from "../geometry/bounds";
import type { Point } from "../geometry/shapes";
import type { Element } from "../model/elements";
import type { Style } from "../tools/style";
import { createStore } from "./create-store";

export type ToolId = "select" | "hand" | "pen" | "highlighter" | "eraser" | "text" | "shape" | "line" | "arrow" | "sticky" | "laser";
export type Viewport = { x: number; y: number; scale: number };

const INK = "#18181b";

/** Default style per tool; only the keys present here are shown in the properties panel for that tool. */
export const DEFAULT_TOOL_STYLES: Partial<Record<ToolId, Partial<Style>>> = {
  pen: { color: INK, width: 4, opacity: 1 },
  highlighter: { color: "#facc15", width: 24, opacity: 0.4 },
  eraser: { eraserMode: "object", eraserSize: 16 },
  shape: { color: INK, fill: "transparent", width: 2, opacity: 1, shape: "rect", rounded: false, sides: 6, dash: false },
  line: { color: INK, width: 2, opacity: 1, dash: false, startArrow: false, endArrow: false },
  arrow: { color: INK, width: 2, opacity: 1, dash: false, startArrow: false, endArrow: true },
  text: { color: INK, fontSize: 24, fontFamily: "sans", bold: false, italic: false, align: "left", opacity: 1 },
  sticky: { stickyColor: "yellow", fontSize: 20, opacity: 1 },
};

export type UIState = {
  tool: ToolId;
  toolStyles: Partial<Record<ToolId, Partial<Style>>>;
  pageId: string;
  selection: string[];
  viewport: Viewport;
  /** Element whose text is being edited in the overlay textarea. */
  editingId: string | null;
  grid: boolean;
  snap: boolean;
  pagesOpen: boolean;
  // Transient gesture state (never stored in the document):
  preview: Element | null;
  marquee: Bounds | null;
  /** Elements the object eraser is about to remove (drawn faded). */
  erasing: string[];
  eraserPath: Point[];
  laser: { x: number; y: number; t: number }[];
};

export const GRID_SIZE = 24;

export function createUIStore(pageId: string) {
  return createStore<UIState>({
    tool: "pen",
    toolStyles: DEFAULT_TOOL_STYLES,
    pageId,
    selection: [],
    viewport: { x: 0, y: 0, scale: 1 },
    editingId: null,
    grid: true,
    snap: false,
    pagesOpen: false,
    preview: null,
    marquee: null,
    erasing: [],
    eraserPath: [],
    laser: [],
  });
}

export type UIStore = ReturnType<typeof createUIStore>;
