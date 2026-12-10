"use client";

import { cn } from "cn";
import { ArrowDown, ArrowUp, Copy, Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { EditorActions } from "../actions";
import { useBoard, useEditor, useUI } from "../editor-context";
import { IconButton } from "./icon-button";

/** Lists pages: switch, add, rename (double-click), duplicate, reorder and delete. */
export function PagesPanel({ actions }: { actions: EditorActions }) {
  const t = useTranslations("Editor.pages");
  const { board } = useEditor();
  const pages = useBoard((b) => b.listPages());
  const current = useUI((s) => s.pageId);
  const [renaming, setRenaming] = useState<string | null>(null);

  const add = () => actions.goToPage(board.addPage(t("defaultName", { n: pages.length + 1 }), pages.findIndex((p) => p.id === current) + 1));

  return (
    <section aria-label={t("label")} className="grid w-64 gap-2 rounded-xl border bg-background p-2 shadow-sm">
      <ol className="grid max-h-80 gap-0.5 overflow-y-auto">
        {pages.map((page, i) => (
          <li key={page.id} className={cn("group flex items-center gap-1 rounded-lg pr-1", page.id === current && "bg-muted")}>
            {renaming === page.id ? (
              <input
                autoFocus
                aria-label={t("rename")}
                defaultValue={page.name}
                maxLength={100}
                className="h-8 min-w-0 flex-1 rounded-md border bg-background px-2 text-sm outline-none focus:border-ring"
                onBlur={(e) => {
                  const name = e.currentTarget.value.trim();
                  if (name && name !== page.name) board.renamePage(page.id, name);
                  setRenaming(null);
                }}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === "Enter") e.currentTarget.blur();
                  if (e.key === "Escape") setRenaming(null);
                }}
              />
            ) : (
              <button
                type="button"
                aria-current={page.id === current ? "page" : undefined}
                onClick={() => actions.goToPage(page.id)}
                onDoubleClick={() => setRenaming(page.id)}
                title={t("rename")}
                className="h-8 min-w-0 flex-1 truncate rounded-md px-2 text-left text-sm"
              >
                <span className="mr-2 text-muted-foreground tabular-nums">{i + 1}</span>
                {page.name}
              </button>
            )}
            <div className="flex opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
              <IconButton size="icon-xs" label={t("moveUp")} disabled={i === 0} onClick={() => board.movePage(page.id, i - 1)}>
                <ArrowUp />
              </IconButton>
              <IconButton size="icon-xs" label={t("moveDown")} disabled={i === pages.length - 1} onClick={() => board.movePage(page.id, i + 1)}>
                <ArrowDown />
              </IconButton>
              <IconButton
                size="icon-xs"
                label={t("duplicate")}
                onClick={() => actions.goToPage(board.duplicatePage(page.id, t("copyName", { name: page.name })))}
              >
                <Copy />
              </IconButton>
              <IconButton
                size="icon-xs"
                label={t("delete")}
                disabled={pages.length === 1}
                className="hover:text-destructive"
                onClick={() => {
                  const next = pages[i + 1] ?? pages[i - 1];
                  board.deletePage(page.id);
                  if (page.id === current) actions.goToPage(next.id);
                }}
              >
                <Trash2 />
              </IconButton>
            </div>
          </li>
        ))}
      </ol>
      <Button variant="outline" size="sm" onClick={add}>
        <Plus /> {t("add")}
      </Button>
    </section>
  );
}
