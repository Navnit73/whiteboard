"use client";

import { ArrowLeft, Redo2, Undo2 } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import type { EditorActions } from "../actions";
import { useBoard } from "../editor-context";
import { IconButton } from "./icon-button";

export function TopBar({ title, actions, status }: { title: string; actions: EditorActions; status?: React.ReactNode }) {
  const t = useTranslations("Editor");
  const canUndo = useBoard((b) => b.canUndo());
  const canRedo = useBoard((b) => b.canRedo());
  return (
    <header className="flex items-center gap-1 rounded-xl border bg-background p-1 shadow-sm">
      <Link href="/dashboard" aria-label={t("back")} title={t("back")} className={buttonVariants({ variant: "ghost", size: "icon" })}>
        <ArrowLeft />
      </Link>
      <h1 className="px-1 text-sm font-medium">{title}</h1>
      {status}
      <div className="mx-1 h-5 w-px bg-border" />
      <IconButton label={t("undo")} shortcut="Ctrl+Z" disabled={!canUndo} onClick={actions.undo}>
        <Undo2 />
      </IconButton>
      <IconButton label={t("redo")} shortcut="Ctrl+Shift+Z" disabled={!canRedo} onClick={actions.redo}>
        <Redo2 />
      </IconButton>
    </header>
  );
}
