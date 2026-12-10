import { elementSchema, type Element } from "./model/elements";
import { newId } from "./model/factory";

const MARKER = "whiteboard/elements";

export function serializeClipboard(elements: Element[]): string {
  return JSON.stringify({ type: MARKER, version: 1, elements });
}

/** Parses clipboard text (untrusted) into fresh copies, offset and stacked above `baseZ`. Null if not ours. */
export function parseClipboard(text: string, { offset, baseZ }: { offset: number; baseZ: number }): Element[] | null {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null || (data as { type?: unknown }).type !== MARKER) return null;
  const raw = (data as { elements?: unknown }).elements;
  if (!Array.isArray(raw)) return null;
  return raw
    .flatMap((el) => {
      const parsed = elementSchema.safeParse(el);
      return parsed.success ? [parsed.data] : [];
    })
    .sort((a, b) => a.z - b.z)
    .map((el, i) => ({ ...el, id: newId(), x: el.x + offset, y: el.y + offset, z: baseZ + i }));
}
