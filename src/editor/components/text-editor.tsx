"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { useBoard, useEditor, useUI } from "../editor-context";
import { TEXT_LINE_HEIGHT } from "../geometry/bounds";
import { STICKY_COLORS } from "../model/elements";
import { canvasFont } from "./renderers/fonts";
import { STICKY_PADDING } from "./renderers/text";

/** A textarea placed exactly over the text or sticky note being edited. */
export function TextEditor() {
  const t = useTranslations("Editor");
  const { board, ui } = useEditor();
  const editingId = useUI((s) => s.editingId);
  const pageId = useUI((s) => s.pageId);
  const vp = useUI((s) => s.viewport);
  const el = useBoard((b) => (editingId ? b.getElements(pageId).find((e) => e.id === editingId) : undefined));
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const ta = ref.current;
    if (!ta) return;
    ta.focus();
    ta.setSelectionRange(ta.value.length, ta.value.length);
    autoGrow(ta);
  }, [editingId]);

  if (!el || (el.type !== "text" && el.type !== "sticky")) return null;
  const sticky = el.type === "sticky";
  const pad = sticky ? STICKY_PADDING : 0;

  const commit = () => {
    const value = ref.current?.value ?? "";
    ui.set({ editingId: null });
    const current = board.getElements(pageId).find((e) => e.id === el.id);
    if (!current) return;
    if (!sticky && !value.trim()) board.deleteElements(pageId, [el.id]);
    else if (value !== el.text) board.updateElements(pageId, [{ id: el.id, patch: { text: value } }]);
  };

  return (
    <textarea
      key={el.id}
      ref={ref}
      aria-label={sticky ? t("tools.sticky") : t("tools.text")}
      defaultValue={el.text}
      spellCheck
      onBlur={commit}
      onInput={(e) => !sticky && autoGrow(e.currentTarget)}
      onKeyDown={(e) => {
        e.stopPropagation(); // keep editor shortcuts (Delete, V, ...) out of the textarea
        if (e.key === "Escape" || (e.key === "Enter" && (e.metaKey || e.ctrlKey))) e.currentTarget.blur();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      className="absolute m-0 resize-none overflow-hidden border-0 outline-none"
      style={{
        left: vp.x + el.x * vp.scale,
        top: vp.y + el.y * vp.scale,
        width: el.width * vp.scale,
        height: sticky ? el.height * vp.scale : undefined,
        padding: pad * vp.scale,
        boxSizing: "border-box",
        borderRadius: sticky ? 4 * vp.scale : 0,
        transform: `rotate(${el.rotation}deg)`,
        transformOrigin: "0 0",
        fontSize: el.fontSize * vp.scale,
        lineHeight: TEXT_LINE_HEIGHT,
        fontFamily: canvasFont(sticky ? "sans" : el.fontFamily),
        fontWeight: !sticky && el.bold ? 700 : 400,
        fontStyle: !sticky && el.italic ? "italic" : "normal",
        textAlign: sticky ? "left" : el.align,
        color: sticky ? "#18181b" : el.color,
        caretColor: sticky ? "#18181b" : el.color,
        background: sticky ? STICKY_COLORS[el.color] : "transparent",
      }}
    />
  );
}

function autoGrow(ta: HTMLTextAreaElement) {
  ta.style.height = "auto";
  ta.style.height = `${ta.scrollHeight}px`;
}
