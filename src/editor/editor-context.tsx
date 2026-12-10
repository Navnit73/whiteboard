"use client";

import type Konva from "konva";
import { createContext, type RefObject, useContext, useSyncExternalStore } from "react";
import type { BoardDoc } from "./store/board-doc";
import { useStoreSlice } from "./store/create-store";
import type { UIState, UIStore } from "./store/ui-store";

export type EditorContextValue = {
  board: BoardDoc;
  ui: UIStore;
  stageRef: RefObject<Konva.Stage | null>;
};

export const EditorContext = createContext<EditorContextValue | null>(null);

export function useEditor(): EditorContextValue {
  const ctx = useContext(EditorContext);
  if (!ctx) throw new Error("useEditor must be used inside <Editor>");
  return ctx;
}

export function useUI<S>(selector: (s: UIState) => S): S {
  return useStoreSlice(useEditor().ui, selector);
}

/** Re-renders when the board changes; `read` must return cached/primitive values (BoardDoc caches lists). */
export function useBoard<S>(read: (board: BoardDoc) => S): S {
  const { board } = useEditor();
  return useSyncExternalStore(
    (l) => board.subscribe(l),
    () => read(board),
    () => read(board),
  );
}
