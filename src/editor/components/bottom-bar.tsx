"use client";

import { ChevronLeft, ChevronRight, Grid3x3, Layers, Magnet, Maximize, Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { EditorActions } from "../actions";
import { useBoard, useEditor, useUI } from "../editor-context";
import { IconButton } from "./icon-button";

type Size = { width: number; height: number };

export function PageNav({ actions }: { actions: EditorActions }) {
  const t = useTranslations("Editor.pages");
  const { ui } = useEditor();
  const pages = useBoard((b) => b.listPages());
  const current = useUI((s) => s.pageId);
  const open = useUI((s) => s.pagesOpen);
  const index = pages.findIndex((p) => p.id === current);
  return (
    <div className="flex items-center gap-0.5 rounded-xl border bg-background p-1 shadow-sm">
      <IconButton label={t("label")} active={open} aria-expanded={open} onClick={() => ui.set({ pagesOpen: !open })}>
        <Layers />
      </IconButton>
      <IconButton label={t("previous")} shortcut="PageUp" disabled={index <= 0} onClick={() => actions.goToPage(pages[index - 1].id)}>
        <ChevronLeft />
      </IconButton>
      <span className="min-w-16 text-center text-xs tabular-nums" aria-live="polite">
        {t("position", { current: index + 1, total: pages.length })}
      </span>
      <IconButton
        label={t("next")}
        shortcut="PageDown"
        disabled={index >= pages.length - 1}
        onClick={() => actions.goToPage(pages[index + 1].id)}
      >
        <ChevronRight />
      </IconButton>
    </div>
  );
}

export function ViewControls({ actions, size }: { actions: EditorActions; size: Size }) {
  const t = useTranslations("Editor.view");
  const { ui } = useEditor();
  const scale = useUI((s) => s.viewport.scale);
  const grid = useUI((s) => s.grid);
  const snap = useUI((s) => s.snap);
  return (
    <div className="flex items-center gap-0.5 rounded-xl border bg-background p-1 shadow-sm">
      <IconButton label={t("grid")} active={grid} onClick={() => ui.set({ grid: !grid })}>
        <Grid3x3 />
      </IconButton>
      <IconButton label={t("snap")} active={snap} onClick={() => ui.set({ snap: !snap })}>
        <Magnet />
      </IconButton>
      <div className="mx-0.5 h-5 w-px bg-border" />
      <IconButton label={t("zoomOut")} shortcut="-" onClick={() => actions.zoom(1 / 1.2, size)}>
        <Minus />
      </IconButton>
      <Button variant="ghost" size="sm" className="min-w-14 tabular-nums" title={t("resetZoom")} aria-label={t("resetZoom")} onClick={() => actions.zoom(null, size)}>
        {Math.round(scale * 100)}%
      </Button>
      <IconButton label={t("zoomIn")} shortcut="+" onClick={() => actions.zoom(1.2, size)}>
        <Plus />
      </IconButton>
      <IconButton label={t("fit")} shortcut="Shift+1" onClick={() => actions.zoomToFit(size)}>
        <Maximize />
      </IconButton>
    </div>
  );
}
