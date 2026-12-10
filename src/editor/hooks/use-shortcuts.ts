"use client";

import { useEffect } from "react";
import type { EditorActions } from "../actions";
import type { BoardDoc } from "../store/board-doc";
import type { ToolId, UIStore } from "../store/ui-store";
import { TOOL_SHORTCUTS } from "../components/toolbar";

const isEditable = (t: EventTarget | null) => t instanceof HTMLElement && Boolean(t.closest("input, textarea, select, [contenteditable]"));

const KEY_TO_TOOL = Object.fromEntries(Object.entries(TOOL_SHORTCUTS).map(([tool, key]) => [key.toLowerCase(), tool as ToolId]));

/** Keyboard shortcuts and system clipboard (copy/cut/paste events, so no permission prompt is needed). */
export function useShortcuts(board: BoardDoc, ui: UIStore, actions: EditorActions, getSize: () => { width: number; height: number }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isEditable(e.target) || ui.get().editingId) return;
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();
      const step = e.shiftKey ? 10 : 1;
      const handled = () => e.preventDefault();

      if (mod && key === "z") return handled(), e.shiftKey ? actions.redo() : actions.undo();
      if (mod && key === "y") return handled(), actions.redo();
      if (mod && key === "a") return handled(), actions.selectAll();
      if (mod && key === "d") return handled(), actions.duplicateSelection();
      if (mod && e.key === "]") return handled(), actions.bringToFront();
      if (mod && e.key === "[") return handled(), actions.sendToBack();
      if (mod) return;

      switch (e.key) {
        case "Delete":
        case "Backspace":
          return handled(), actions.deleteSelection();
        case "Escape":
          return actions.clearSelection();
        case "ArrowLeft":
          return handled(), actions.nudge(-step, 0);
        case "ArrowRight":
          return handled(), actions.nudge(step, 0);
        case "ArrowUp":
          return handled(), actions.nudge(0, -step);
        case "ArrowDown":
          return handled(), actions.nudge(0, step);
        case "+":
        case "=":
          return handled(), actions.zoom(1.2, getSize());
        case "-":
          return handled(), actions.zoom(1 / 1.2, getSize());
        case "0":
          return handled(), actions.zoom(null, getSize());
        case "!": // Shift+1
          return handled(), actions.zoomToFit(getSize());
        case "PageUp":
        case "PageDown": {
          const pages = board.listPages();
          const i = pages.findIndex((p) => p.id === ui.get().pageId) + (e.key === "PageUp" ? -1 : 1);
          if (pages[i]) actions.goToPage(pages[i].id);
          return handled();
        }
      }
      const tool = !e.altKey && KEY_TO_TOOL[key];
      if (tool) actions.setTool(tool);
    };

    const onCopy = (e: ClipboardEvent) => {
      if (isEditable(e.target) || ui.get().editingId) return;
      const text = actions.copyText();
      if (!text) return;
      e.clipboardData?.setData("text/plain", text);
      e.preventDefault();
      if (e.type === "cut") actions.deleteSelection();
    };
    const onPaste = (e: ClipboardEvent) => {
      if (isEditable(e.target) || ui.get().editingId) return;
      const text = e.clipboardData?.getData("text/plain");
      if (text && actions.paste(text)) e.preventDefault();
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("copy", onCopy);
    window.addEventListener("cut", onCopy);
    window.addEventListener("paste", onPaste);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("copy", onCopy);
      window.removeEventListener("cut", onCopy);
      window.removeEventListener("paste", onPaste);
    };
  }, [board, ui, actions, getSize]);
}
