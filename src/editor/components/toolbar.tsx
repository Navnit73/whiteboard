"use client";

import {
  Crosshair,
  Eraser,
  Hand,
  Highlighter,
  Minus,
  MousePointer2,
  MoveUpRight,
  Pen,
  Shapes,
  StickyNote,
  Type,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useUI } from "../editor-context";
import type { ToolId } from "../store/ui-store";
import { IconButton } from "./icon-button";

export const TOOL_SHORTCUTS: Record<ToolId, string> = {
  select: "V",
  hand: "H",
  pen: "P",
  highlighter: "I",
  eraser: "E",
  text: "T",
  shape: "R",
  line: "L",
  arrow: "A",
  sticky: "N",
  laser: "K",
};

const GROUPS: { id: ToolId; icon: LucideIcon }[][] = [
  [
    { id: "select", icon: MousePointer2 },
    { id: "hand", icon: Hand },
  ],
  [
    { id: "pen", icon: Pen },
    { id: "highlighter", icon: Highlighter },
    { id: "eraser", icon: Eraser },
  ],
  [
    { id: "text", icon: Type },
    { id: "shape", icon: Shapes },
    { id: "line", icon: Minus },
    { id: "arrow", icon: MoveUpRight },
    { id: "sticky", icon: StickyNote },
  ],
  [{ id: "laser", icon: Crosshair }],
];

export function Toolbar({ onSelect }: { onSelect: (tool: ToolId) => void }) {
  const t = useTranslations("Editor.tools");
  const active = useUI((s) => s.tool);
  return (
    <nav
      aria-label={t("label")}
      className="flex flex-col gap-0.5 rounded-xl border bg-background p-1 shadow-sm"
    >
      {GROUPS.map((group, i) => (
        <div key={i} className="flex flex-col gap-0.5 border-b pb-0.5 last:border-0 last:pb-0">
          {group.map(({ id, icon: Icon }) => (
            <IconButton key={id} label={t(id)} shortcut={TOOL_SHORTCUTS[id]} active={active === id} onClick={() => onSelect(id)}>
              <Icon />
            </IconButton>
          ))}
        </div>
      ))}
    </nav>
  );
}
