"use client";

import { cn } from "cn";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowLeftToLine,
  ArrowRightToLine,
  Bold,
  BringToFront,
  Copy,
  Italic,
  SendToBack,
  Trash2,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import type { EditorActions } from "../actions";
import { useBoard, useUI } from "../editor-context";
import { FONT_KEYS, PALETTE, STICKY_COLORS } from "../model/elements";
import { commonStyle, type Style, type StyleKey } from "../tools/style";
import { IconButton } from "./icon-button";

const SHAPES = ["rect", "rounded", "ellipse", "triangle", "polygon"] as const;
const FONT_SIZES = [12, 16, 20, 24, 32, 40, 48, 64, 96];

/** Style controls for the selection, or for the current tool when nothing is selected. */
export function PropertiesPanel({ actions }: { actions: EditorActions }) {
  const t = useTranslations("Editor.props");
  const selection = useUI((s) => s.selection);
  const tool = useUI((s) => s.tool);
  const toolStyle = useUI((s) => s.toolStyles[s.tool]);
  const pageId = useUI((s) => s.pageId);
  const elements = useBoard((b) => b.getElements(pageId));
  const selected = useMemo(() => elements.filter((el) => selection.includes(el.id)), [elements, selection]);
  const style: Partial<Style> = selected.length ? commonStyle(selected) : (toolStyle ?? {});
  const has = (k: StyleKey) => k in style;
  const set = <K extends StyleKey>(key: K, value: Style[K]) => actions.setStyle({ [key]: value });

  if (!selected.length && !Object.keys(style).length) return null;
  if (!selected.length && tool === "select") return null;

  return (
    <aside aria-label={t("label")} className="grid w-56 gap-4 rounded-xl border bg-background p-3 text-sm shadow-sm">
      {has("color") && (
        <Field label={t("color")}>
          <Swatches value={style.color!} onChange={(v) => set("color", v)} label={t("color")} customLabel={t("customColor")} />
        </Field>
      )}
      {has("fill") && (
        <Field label={t("fill")}>
          <Swatches
            value={style.fill!}
            onChange={(v) => set("fill", v)}
            label={t("fill")}
            customLabel={t("customColor")}
            none={t("noFill")}
          />
        </Field>
      )}
      {has("stickyColor") && (
        <Field label={t("stickyColor")}>
          <div className="flex gap-1.5">
            {(Object.keys(STICKY_COLORS) as (keyof typeof STICKY_COLORS)[]).map((c) => (
              <ColorDot
                key={c}
                color={STICKY_COLORS[c]}
                label={t(`stickyColors.${c}`)}
                active={style.stickyColor === c}
                onClick={() => set("stickyColor", c)}
              />
            ))}
          </div>
        </Field>
      )}
      {has("shape") && (
        <Field label={t("shape")}>
          <NativeSelect
            aria-label={t("shape")}
            value={style.shape === "rect" && style.rounded ? "rounded" : style.shape}
            onChange={(e) => {
              const v = e.target.value as (typeof SHAPES)[number];
              actions.setStyle({ shape: v === "rounded" ? "rect" : v, rounded: v === "rounded" });
            }}
          >
            {SHAPES.map((s) => (
              <NativeSelectOption key={s} value={s}>
                {t(`shapes.${s}`)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
      )}
      {has("sides") && style.shape === "polygon" && (
        <Range label={t("sides")} min={3} max={12} step={1} value={style.sides!} onChange={(v) => set("sides", v)} />
      )}
      {has("width") && (
        <Range label={t("width")} min={1} max={tool === "highlighter" ? 60 : 40} step={1} value={style.width!} onChange={(v) => set("width", v)} />
      )}
      {has("fontSize") && (
        <Field label={t("fontSize")}>
          <NativeSelect aria-label={t("fontSize")} value={String(style.fontSize)} onChange={(e) => set("fontSize", Number(e.target.value))}>
            {[...new Set([...FONT_SIZES, style.fontSize!])].sort((a, b) => a - b).map((s) => (
              <NativeSelectOption key={s} value={s}>
                {Math.round(s)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
      )}
      {has("fontFamily") && (
        <Field label={t("font")}>
          <NativeSelect aria-label={t("font")} value={style.fontFamily} onChange={(e) => set("fontFamily", e.target.value as Style["fontFamily"])}>
            {FONT_KEYS.map((f) => (
              <NativeSelectOption key={f} value={f}>
                {t(`fonts.${f}`)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
      )}
      {(has("bold") || has("align")) && (
        <div className="flex flex-wrap gap-0.5">
          {has("bold") && (
            <IconButton label={t("bold")} active={style.bold} onClick={() => set("bold", !style.bold)}>
              <Bold />
            </IconButton>
          )}
          {has("italic") && (
            <IconButton label={t("italic")} active={style.italic} onClick={() => set("italic", !style.italic)}>
              <Italic />
            </IconButton>
          )}
          {has("align") &&
            (
              [
                ["left", AlignLeft],
                ["center", AlignCenter],
                ["right", AlignRight],
              ] as const
            ).map(([a, Icon]) => (
              <IconButton key={a} label={t(`align.${a}`)} active={style.align === a} onClick={() => set("align", a)}>
                <Icon />
              </IconButton>
            ))}
        </div>
      )}
      {(has("dash") || has("startArrow")) && (
        <div className="flex flex-wrap gap-0.5">
          {has("startArrow") && (
            <IconButton label={t("startArrow")} active={style.startArrow} onClick={() => set("startArrow", !style.startArrow)}>
              <ArrowLeftToLine />
            </IconButton>
          )}
          {has("endArrow") && (
            <IconButton label={t("endArrow")} active={style.endArrow} onClick={() => set("endArrow", !style.endArrow)}>
              <ArrowRightToLine />
            </IconButton>
          )}
          {has("dash") && (
            <IconButton label={t("dash")} active={style.dash} onClick={() => set("dash", !style.dash)}>
              <span aria-hidden className="text-xs font-semibold tracking-widest">- -</span>
            </IconButton>
          )}
        </div>
      )}
      {has("eraserMode") && (
        <Field label={t("eraserMode")}>
          <NativeSelect
            aria-label={t("eraserMode")}
            value={style.eraserMode}
            onChange={(e) => set("eraserMode", e.target.value as Style["eraserMode"])}
          >
            {(["object", "stroke"] as const).map((m) => (
              <NativeSelectOption key={m} value={m}>
                {t(`eraserModes.${m}`)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
      )}
      {has("eraserSize") && (
        <Range label={t("eraserSize")} min={4} max={80} step={2} value={style.eraserSize!} onChange={(v) => set("eraserSize", v)} />
      )}
      {has("opacity") && (
        <Range
          label={t("opacity")}
          min={10}
          max={100}
          step={5}
          value={Math.round(style.opacity! * 100)}
          format={(v) => `${v}%`}
          onChange={(v) => set("opacity", v / 100)}
        />
      )}
      {selected.length > 0 && (
        <div className="flex gap-0.5 border-t pt-3" role="group" aria-label={t("arrange")}>
          <IconButton label={t("bringToFront")} shortcut="Ctrl+]" onClick={actions.bringToFront}>
            <BringToFront />
          </IconButton>
          <IconButton label={t("sendToBack")} shortcut="Ctrl+[" onClick={actions.sendToBack}>
            <SendToBack />
          </IconButton>
          <IconButton label={t("duplicate")} shortcut="Ctrl+D" onClick={actions.duplicateSelection}>
            <Copy />
          </IconButton>
          <IconButton label={t("delete")} shortcut="Delete" onClick={actions.deleteSelection} className="ml-auto hover:text-destructive">
            <Trash2 />
          </IconButton>
        </div>
      )}
    </aside>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

function Range({
  label,
  value,
  onChange,
  format = String,
  ...props
}: { label: string; value: number; onChange: (v: number) => void; format?: (v: number) => string; min: number; max: number; step: number }) {
  return (
    <label className="grid gap-1.5">
      <span className="flex justify-between text-xs font-medium text-muted-foreground">
        {label}
        <span className="tabular-nums">{format(Math.round(value))}</span>
      </span>
      <input type="range" value={value} onChange={(e) => onChange(Number(e.target.value))} className="accent-primary" {...props} />
    </label>
  );
}

function ColorDot({ color, label, active, onClick }: { color: string; label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      title={label}
      onClick={onClick}
      className={cn(
        "size-6 rounded-full border border-black/10 outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring",
        active && "outline-2 outline-primary",
      )}
      style={{ background: color }}
    />
  );
}

function Swatches({
  value,
  onChange,
  label,
  customLabel,
  none,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  customLabel: string;
  none?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {none && (
        <button
          type="button"
          aria-label={none}
          aria-pressed={value === "transparent"}
          title={none}
          onClick={() => onChange("transparent")}
          className={cn(
            "size-6 rounded-full border bg-[linear-gradient(135deg,transparent_45%,var(--destructive)_45%,var(--destructive)_55%,transparent_55%)] outline-offset-2",
            value === "transparent" && "outline-2 outline-primary",
          )}
        />
      )}
      {PALETTE.map((c) => (
        <ColorDot key={c} color={c} label={`${label} ${c}`} active={value.toLowerCase() === c} onClick={() => onChange(c)} />
      ))}
      <input
        type="color"
        aria-label={customLabel}
        title={customLabel}
        value={value === "transparent" ? "#ffffff" : value}
        onChange={(e) => onChange(e.target.value)}
        className="size-6 cursor-pointer appearance-none rounded-full border border-black/10 bg-transparent p-0 [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0"
      />
    </div>
  );
}
