"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Editor } from "./components/editor";
import { BoardDoc } from "./store/board-doc";

/** An in-memory board for trying the tools; nothing is saved. */
export default function Scratchpad() {
  const t = useTranslations("Editor");
  const [board] = useState(() => BoardDoc.create(t("pages.defaultName", { n: 1 })));
  return (
    <Editor
      board={board}
      title={t("scratchpad")}
      status={
        <span title={t("notSavedHint")} className="rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
          {t("notSaved")}
        </span>
      }
    />
  );
}
