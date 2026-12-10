import type { Element, ElementPatch, ElementType, ShapeElement, STICKY_COLORS, TextElement } from "../model/elements";

/** Every style control the properties panel can show. Each tool and element type uses a subset. */
export type Style = {
  color: string;
  fill: string;
  width: number;
  opacity: number;
  fontSize: number;
  fontFamily: TextElement["fontFamily"];
  bold: boolean;
  italic: boolean;
  align: TextElement["align"];
  shape: ShapeElement["shape"];
  rounded: boolean;
  sides: number;
  dash: boolean;
  startArrow: boolean;
  endArrow: boolean;
  stickyColor: keyof typeof STICKY_COLORS;
  eraserMode: "object" | "stroke";
  eraserSize: number;
};
export type StyleKey = keyof Style;

export const ROUNDED_RADIUS = 16;

/** The style values an element exposes in the properties panel. */
export function styleOf(el: Element): Partial<Style> {
  const common = { opacity: el.opacity };
  switch (el.type) {
    case "stroke":
      return { ...common, color: el.color, width: el.size };
    case "shape":
      return {
        ...common,
        color: el.stroke,
        fill: el.fill,
        width: el.strokeWidth,
        shape: el.shape,
        rounded: el.cornerRadius > 0,
        sides: el.sides,
        dash: el.dash,
      };
    case "line":
      return { ...common, color: el.stroke, width: el.strokeWidth, dash: el.dash, startArrow: el.startArrow, endArrow: el.endArrow };
    case "text":
      return {
        ...common,
        color: el.color,
        fontSize: el.fontSize,
        fontFamily: el.fontFamily,
        bold: el.bold,
        italic: el.italic,
        align: el.align,
      };
    case "sticky":
      return { ...common, stickyColor: el.color, fontSize: el.fontSize };
  }
}

/** The element fields to change when style `key` is set to `value`; null if the element has no such style. */
export function stylePatch<K extends StyleKey>(type: ElementType, key: K, value: Style[K]): ElementPatch | null {
  if (key === "opacity") return { opacity: value as number };
  const map: Partial<Record<ElementType, Partial<Record<StyleKey, (v: never) => ElementPatch>>>> = {
    stroke: { color: (v: string) => ({ color: v }), width: (v: number) => ({ size: v }) },
    shape: {
      color: (v: string) => ({ stroke: v }),
      fill: (v: string) => ({ fill: v }),
      width: (v: number) => ({ strokeWidth: v }),
      shape: (v: ShapeElement["shape"]) => ({ shape: v }),
      rounded: (v: boolean) => ({ cornerRadius: v ? ROUNDED_RADIUS : 0 }),
      sides: (v: number) => ({ sides: v }),
      dash: (v: boolean) => ({ dash: v }),
    },
    line: {
      color: (v: string) => ({ stroke: v }),
      width: (v: number) => ({ strokeWidth: v }),
      dash: (v: boolean) => ({ dash: v }),
      startArrow: (v: boolean) => ({ startArrow: v }),
      endArrow: (v: boolean) => ({ endArrow: v }),
    },
    text: {
      color: (v: string) => ({ color: v }),
      fontSize: (v: number) => ({ fontSize: v }),
      fontFamily: (v: TextElement["fontFamily"]) => ({ fontFamily: v }),
      bold: (v: boolean) => ({ bold: v }),
      italic: (v: boolean) => ({ italic: v }),
      align: (v: TextElement["align"]) => ({ align: v }),
    },
    sticky: {
      stickyColor: (v: keyof typeof STICKY_COLORS) => ({ color: v }),
      fontSize: (v: number) => ({ fontSize: v }),
    },
  };
  const fn = map[type]?.[key] as ((v: Style[K]) => ElementPatch) | undefined;
  return fn ? fn(value) : null;
}

/** Element props for a new element of `type` drawn with `style`. */
export function propsFromStyle(type: ElementType, style: Partial<Style>): ElementPatch {
  return (Object.keys(style) as StyleKey[]).reduce<ElementPatch>(
    (acc, key) => ({ ...acc, ...stylePatch(type, key, style[key] as never) }),
    {},
  );
}

/** Style keys shared by all given elements, with the first element's values. */
export function commonStyle(elements: Element[]): Partial<Style> {
  if (!elements.length) return {};
  const styles = elements.map(styleOf);
  const shared = (Object.keys(styles[0]) as StyleKey[]).filter((k) => styles.every((s) => k in s));
  return Object.fromEntries(shared.map((k) => [k, styles[0][k]])) as Partial<Style>;
}
