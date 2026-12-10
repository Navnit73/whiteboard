import { describe, expect, it } from "vitest";
import { elementSchema } from "@/editor/model/elements";
import { createElement } from "@/editor/model/factory";
import { commonStyle, propsFromStyle, stylePatch, styleOf } from "@/editor/tools/style";
import { DEFAULT_TOOL_STYLES } from "@/editor/store/ui-store";

describe("style mapping", () => {
  it("maps the generic colour and width to each element's own fields", () => {
    expect(stylePatch("stroke", "color", "#ff0000")).toEqual({ color: "#ff0000" });
    expect(stylePatch("shape", "color", "#ff0000")).toEqual({ stroke: "#ff0000" });
    expect(stylePatch("line", "width", 7)).toEqual({ strokeWidth: 7 });
    expect(stylePatch("stroke", "width", 7)).toEqual({ size: 7 });
    expect(stylePatch("sticky", "stickyColor", "pink")).toEqual({ color: "pink" });
  });

  it("returns null for styles an element does not have", () => {
    expect(stylePatch("stroke", "fill", "#ff0000")).toBeNull();
    expect(stylePatch("sticky", "color", "#ff0000")).toBeNull();
  });

  it("round-trips: an element's style reapplied changes nothing", () => {
    for (const type of ["stroke", "shape", "line", "text", "sticky"] as const) {
      const el = createElement(type, {});
      expect({ ...el, ...propsFromStyle(type, styleOf(el)) }).toEqual(el);
    }
  });

  it("creates valid elements from every default tool style", () => {
    const toolType = { pen: "stroke", highlighter: "stroke", shape: "shape", line: "line", arrow: "line", text: "text", sticky: "sticky" } as const;
    for (const [tool, type] of Object.entries(toolType)) {
      const el = createElement(type, propsFromStyle(type, DEFAULT_TOOL_STYLES[tool as keyof typeof toolType]!) as never);
      expect(elementSchema.safeParse(el).success, tool).toBe(true);
    }
  });

  it("shows only styles shared by every selected element", () => {
    const style = commonStyle([createElement("shape", { stroke: "#123456" }), createElement("line", {})]);
    expect(style.color).toBe("#123456");
    expect(style).toHaveProperty("dash");
    expect(style).not.toHaveProperty("fill");
  });
});
