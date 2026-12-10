"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type Konva from "konva";
import { createActions } from "../actions";
import { EditorContext, useBoard, useEditor as useContextValue } from "../editor-context";
import { useShortcuts } from "../hooks/use-shortcuts";
import type { BoardDoc } from "../store/board-doc";
import { createUIStore } from "../store/ui-store";
import { useStoreSlice } from "../store/create-store";
import { PageNav, ViewControls } from "./bottom-bar";
import { Canvas } from "./canvas";
import { PagesPanel } from "./pages-panel";
import { PropertiesPanel } from "./properties-panel";
import { Toolbar } from "./toolbar";
import { TopBar } from "./top-bar";

type Props = { board: BoardDoc; title: string; status?: React.ReactNode };

/** The whiteboard editor. The board document is passed in; where it is loaded from and saved to is up to the page. */
export function Editor({ board, title, status }: Props) {
  const [ui] = useState(() => createUIStore(board.listPages()[0].id));
  const stageRef = useRef<Konva.Stage | null>(null);
  const actions = useMemo(() => createActions(board, ui), [board, ui]);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const sizeRef = useRef(size);
  const onSize = useCallback((s: { width: number; height: number }) => {
    sizeRef.current = s;
    setSize(s);
  }, []);
  const getSize = useCallback(() => sizeRef.current, []);
  const context = useMemo(() => ({ board, ui, stageRef }), [board, ui]);

  useShortcuts(board, ui, actions, getSize);

  // Test hook: lets end-to-end tests read the document. Only present in builds made for E2E.
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_E2E !== "1") return;
    (window as unknown as { __whiteboard?: unknown }).__whiteboard = { board, ui };
  }, [board, ui]);

  return (
    <EditorContext.Provider value={context}>
      <div className="fixed inset-0 overflow-hidden overscroll-none">
        <Canvas onSize={onSize} />
        <PageGuard actions={actions} />
        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-3 [&>*]:pointer-events-auto">
          <TopBar title={title} actions={actions} status={status} />
        </div>
        <div className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 [&>*]:pointer-events-auto">
          <Toolbar onSelect={actions.setTool} />
        </div>
        <div className="pointer-events-none absolute top-16 right-3 [&>*]:pointer-events-auto">
          <PropertiesPanel actions={actions} />
        </div>
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end justify-between gap-3 [&>*]:pointer-events-auto">
          <div className="grid gap-2">
            <PagesPanelSlot actions={actions} />
            <PageNav actions={actions} />
          </div>
          <ViewControls actions={actions} size={size} />
        </div>
      </div>
    </EditorContext.Provider>
  );
}

function PagesPanelSlot({ actions }: { actions: ReturnType<typeof createActions> }) {
  const { ui } = useContextValue();
  const open = useStoreSlice(ui, (s) => s.pagesOpen);
  return open ? <PagesPanel actions={actions} /> : null;
}

/** If the current page disappears (undo, deleted elsewhere), move to the first page. */
function PageGuard({ actions }: { actions: ReturnType<typeof createActions> }) {
  const { ui } = useContextValue();
  const pages = useBoard((b) => b.listPages());
  const current = useStoreSlice(ui, (s) => s.pageId);
  useEffect(() => {
    if (!pages.some((p) => p.id === current)) actions.goToPage(pages[0].id);
  }, [pages, current, actions]);
  return null;
}
