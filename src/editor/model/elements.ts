import { z } from "zod";

/** Bump when the stored element format changes, and add a migration in snapshot.ts. */
export const SCHEMA_VERSION = 1;

export const PALETTE = ["#18181b", "#4f46e5", "#2563eb", "#059669", "#d97706", "#dc2626", "#db2777", "#ffffff"] as const;
export const STICKY_COLORS = { yellow: "#fef08a", pink: "#fbcfe8", green: "#bbf7d0", blue: "#bfdbfe", purple: "#ddd6fe" } as const;
export const FONT_KEYS = ["sans", "serif", "mono"] as const;

const color = z.string().regex(/^#[0-9a-f]{6}$/i);
const fillColor = z.union([color, z.literal("transparent")]);
const coord = z.number().min(-1e7).max(1e7);
const size = z.number().min(0).max(1e6);

const base = {
  id: z.string().regex(/^[\w-]{8,64}$/),
  x: coord,
  y: coord,
  rotation: z.number().min(-360).max(360),
  opacity: z.number().min(0).max(1),
  /** Stacking order; higher draws on top. */
  z: z.number(),
};

export const strokeSchema = z.object({
  ...base,
  type: z.literal("stroke"),
  tool: z.enum(["pen", "highlighter"]),
  /** Flat [x, y, pressure, ...] triplets relative to (x, y). */
  points: z.array(z.number().min(-1e7).max(1e7)).max(60_000).refine((p) => p.length % 3 === 0, "points must be triplets"),
  color,
  size: z.number().positive().max(200),
  /** True when the input device gave no real pressure (mouse, most touch screens). */
  simulatePressure: z.boolean(),
});

export const shapeSchema = z.object({
  ...base,
  type: z.literal("shape"),
  shape: z.enum(["rect", "ellipse", "triangle", "polygon"]),
  width: size,
  height: size,
  cornerRadius: z.number().min(0).max(1000),
  sides: z.number().int().min(3).max(12),
  stroke: color,
  fill: fillColor,
  strokeWidth: z.number().min(0).max(100),
  dash: z.boolean(),
});

export const lineSchema = z.object({
  ...base,
  type: z.literal("line"),
  /** [x1, y1, x2, y2] relative to (x, y). */
  points: z.tuple([coord, coord, coord, coord]),
  stroke: color,
  strokeWidth: z.number().min(0.5).max(100),
  startArrow: z.boolean(),
  endArrow: z.boolean(),
  dash: z.boolean(),
});

export const textSchema = z.object({
  ...base,
  type: z.literal("text"),
  text: z.string().max(20_000),
  width: z.number().positive().max(1e6),
  fontSize: z.number().min(4).max(800),
  fontFamily: z.enum(FONT_KEYS),
  bold: z.boolean(),
  italic: z.boolean(),
  align: z.enum(["left", "center", "right"]),
  color,
});

export const stickySchema = z.object({
  ...base,
  type: z.literal("sticky"),
  text: z.string().max(5_000),
  width: z.number().min(20).max(1e5),
  height: z.number().min(20).max(1e5),
  color: z.enum(Object.keys(STICKY_COLORS) as [keyof typeof STICKY_COLORS]),
  fontSize: z.number().min(4).max(400),
});

export const elementSchema = z.discriminatedUnion("type", [strokeSchema, shapeSchema, lineSchema, textSchema, stickySchema]);

export type StrokeElement = z.infer<typeof strokeSchema>;
export type ShapeElement = z.infer<typeof shapeSchema>;
export type LineElement = z.infer<typeof lineSchema>;
export type TextElement = z.infer<typeof textSchema>;
export type StickyElement = z.infer<typeof stickySchema>;
export type Element = z.infer<typeof elementSchema>;
export type ElementType = Element["type"];
export type ElementOf<T extends ElementType> = Extract<Element, { type: T }>;

/** A partial update to an element; `id` and `type` can never change. Validated against the schema on write. */
export type ElementPatch =
  | Partial<Omit<StrokeElement, "id" | "type">>
  | Partial<Omit<ShapeElement, "id" | "type">>
  | Partial<Omit<LineElement, "id" | "type">>
  | Partial<Omit<TextElement, "id" | "type">>
  | Partial<Omit<StickyElement, "id" | "type">>;

export const pageSchema = z.object({
  id: z.string().regex(/^[\w-]{8,64}$/),
  name: z.string().max(100),
  elements: z.array(elementSchema).max(20_000),
});

export const boardSnapshotSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  pages: z.array(pageSchema).min(1).max(500),
});

export type PageSnapshot = z.infer<typeof pageSchema>;
export type BoardSnapshot = z.infer<typeof boardSnapshotSchema>;
