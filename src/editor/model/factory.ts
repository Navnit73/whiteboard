import type { ElementOf, ElementType } from "./elements";

export const newId = () => crypto.randomUUID();

const COMMON = { x: 0, y: 0, rotation: 0, opacity: 1, z: 0 };

const DEFAULTS: { [T in ElementType]: Omit<ElementOf<T>, "id" | "x" | "y" | "rotation" | "opacity" | "z"> } = {
  stroke: { type: "stroke", tool: "pen", points: [], color: "#18181b", size: 4, simulatePressure: true },
  shape: {
    type: "shape",
    shape: "rect",
    width: 120,
    height: 80,
    cornerRadius: 0,
    sides: 6,
    stroke: "#18181b",
    fill: "transparent",
    strokeWidth: 2,
    dash: false,
  },
  line: { type: "line", points: [0, 0, 120, 0], stroke: "#18181b", strokeWidth: 2, startArrow: false, endArrow: false, dash: false },
  text: { type: "text", text: "", width: 240, fontSize: 24, fontFamily: "sans", bold: false, italic: false, align: "left", color: "#18181b" },
  sticky: { type: "sticky", text: "", width: 200, height: 200, color: "yellow", fontSize: 20 },
};

/** A new element of `type` with defaults, overridden by `props`, and a fresh id. */
export function createElement<T extends ElementType>(type: T, props: Partial<Omit<ElementOf<T>, "type">>): ElementOf<T> {
  return { ...COMMON, ...DEFAULTS[type], ...props, id: props.id ?? newId() } as unknown as ElementOf<T>;
}
