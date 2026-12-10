"use client";

import type Konva from "konva";
import { useTranslations } from "next-intl";
import { type PointerEvent as ReactPointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { Layer, Stage } from "react-konva";
import { useBoard, useEditor, useUI } from "../editor-context";
import type { Point } from "../geometry/shapes";
import { GRID_SIZE } from "../store/ui-store";
import { TOOLS } from "../tools";
import type { PointerInfo, Tool, ToolContext } from "../tools/types";
import { screenToWorld, zoomAt } from "../viewport";
import { OverlayLayer } from "./overlay-layer";
import { ElementNode } from "./renderers/element-node";
import { SelectionTransformer } from "./selection-transformer";
import { TextEditor } from "./text-editor";

type Gesture =
  | { kind: "tool"; tool: Tool; pointerId: number }
  | { kind: "pan"; pointerId: number; last: Point }
  | { kind: "pinch"; startDist: number; startMid: Point; startVp: { x: number; y: number; scale: number } };

const DOUBLE_CLICK_MS = 350;

export function Canvas({ onSize }: { onSize: (size: { width: number; height: number }) => void }) {
  const t = useTranslations("Editor");
  const { board, ui, stageRef } = useEditor();
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [fontEpoch, setFontEpoch] = useState(0);

  const pageId = useUI((s) => s.pageId);
  const viewport = useUI((s) => s.viewport);
  const tool = useUI((s) => s.tool);
  const grid = useUI((s) => s.grid);
  const editingId = useUI((s) => s.editingId);
  const erasing = useUI((s) => s.erasing);
  const elements = useBoard((b) => b.getElements(pageId));
  const erasingSet = useMemo(() => new Set(erasing), [erasing]);

  const gesture = useRef<Gesture | null>(null);
  const pointers = useRef(new Map<number, Point>());
  const penSeen = useRef(false);
  const spaceHeld = useRef(false);
  const lastDown = useRef({ t: 0, x: 0, y: 0 });
  const [panning, setPanning] = useState(false);

  // Track container size.
  useEffect(() => {
    const el = containerRef.current!;
    const ro = new ResizeObserver(([entry]) => {
      const next = { width: entry.contentRect.width, height: entry.contentRect.height };
      setSize(next);
      onSize(next);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [onSize]);

  // Canvas text is measured with whatever font is loaded; re-render once web fonts are ready.
  useEffect(() => {
    void document.fonts.ready.then(() => setFontEpoch(1));
  }, []);

  // Space bar = temporary hand tool.
  useEffect(() => {
    const editable = (e: KeyboardEvent) => (e.target as HTMLElement).closest("input, textarea, select, [contenteditable]");
    const down = (e: KeyboardEvent) => {
      if (e.code === "Space" && !editable(e)) {
        spaceHeld.current = true;
        e.preventDefault();
      }
    };
    const up = (e: KeyboardEvent) => e.code === "Space" && (spaceHeld.current = false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  // Wheel: pan, or zoom with Ctrl/⌘ (trackpad pinch sends ctrlKey). Needs a non-passive listener.
  useEffect(() => {
    const el = containerRef.current!;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const vp = ui.get().viewport;
      if (e.ctrlKey || e.metaKey) {
        const rect = el.getBoundingClientRect();
        ui.set({ viewport: zoomAt(vp, { x: e.clientX - rect.left, y: e.clientY - rect.top }, vp.scale * Math.exp(-e.deltaY * 0.01)) });
      } else {
        ui.set({ viewport: { ...vp, x: vp.x - e.deltaX, y: vp.y - e.deltaY } });
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [ui]);

  const local = (e: { clientX: number; clientY: number }): Point => {
    const rect = containerRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const toolContext = (): ToolContext => ({ board, ui, stage: stageRef.current!, pageId: ui.get().pageId });

  const info = (e: PointerEvent, extra: Partial<PointerInfo> = {}): PointerInfo => ({
    world: screenToWorld(ui.get().viewport, local(e)),
    pressure: e.pressure,
    pointerType: e.pointerType,
    shift: e.shiftKey,
    hitId: null,
    double: false,
    ...extra,
  });

  /** What is under the pointer: an element id, the selection transformer, or nothing. */
  const hit = (screen: Point): { id: string | null; transformer: boolean } => {
    const node = stageRef.current?.getIntersection(screen);
    if (!node) return { id: null, transformer: false };
    if (node.findAncestor("Transformer", true)) return { id: null, transformer: true };
    return { id: node.findAncestor(".element", true)?.id() ?? null, transformer: false };
  };

  const startPinch = () => {
    const [a, b] = [...pointers.current.values()];
    gesture.current = {
      kind: "pinch",
      startDist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
      startMid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      startVp: ui.get().viewport,
    };
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const native = e.nativeEvent;
    // Commit whatever is being edited (text, page name) now, and stop the browser from moving focus to the
    // canvas afterwards, which would instantly close a text editor opened by this click.
    if (document.activeElement instanceof HTMLElement && document.activeElement !== e.currentTarget) document.activeElement.blur();
    e.preventDefault();
    const screen = local(native);
    if (native.pointerType === "pen") penSeen.current = true;
    pointers.current.set(native.pointerId, screen);

    // Two touches: cancel whatever the first finger started and pinch-zoom instead.
    if (native.pointerType === "touch" && pointers.current.size === 2) {
      if (gesture.current?.kind === "tool") gesture.current.tool.onCancel?.(toolContext());
      startPinch();
      return;
    }
    if (gesture.current) return;

    const panInstead =
      native.button === 1 || ui.get().tool === "hand" || spaceHeld.current || (native.pointerType === "touch" && penSeen.current);
    if (panInstead) {
      gesture.current = { kind: "pan", pointerId: native.pointerId, last: screen };
      setPanning(true);
      e.currentTarget.setPointerCapture(native.pointerId);
      return;
    }
    if (native.pointerType === "mouse" && native.button !== 0) return;

    const { id, transformer } = hit(screen);
    if (transformer) return; // resize/rotate handles are driven by Konva itself
    const now = performance.now();
    const double =
      now - lastDown.current.t < DOUBLE_CLICK_MS && Math.hypot(screen.x - lastDown.current.x, screen.y - lastDown.current.y) < 6;
    lastDown.current = { t: now, ...screen };

    const active = TOOLS[ui.get().tool];
    gesture.current = { kind: "tool", tool: active, pointerId: native.pointerId };
    e.currentTarget.setPointerCapture(native.pointerId);
    active.onDown(toolContext(), info(native, { hitId: id, double }));
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const native = e.nativeEvent;
    if (pointers.current.has(native.pointerId)) pointers.current.set(native.pointerId, local(native));
    const g = gesture.current;

    if (g?.kind === "pinch") {
      if (pointers.current.size < 2) return;
      const [a, b] = [...pointers.current.values()];
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const scale = g.startVp.scale * (Math.hypot(a.x - b.x, a.y - b.y) / g.startDist);
      const zoomed = zoomAt(g.startVp, g.startMid, scale);
      ui.set({ viewport: { ...zoomed, x: zoomed.x + mid.x - g.startMid.x, y: zoomed.y + mid.y - g.startMid.y } });
    } else if (g?.kind === "pan" && g.pointerId === native.pointerId) {
      const p = local(native);
      const vp = ui.get().viewport;
      ui.set({ viewport: { ...vp, x: vp.x + p.x - g.last.x, y: vp.y + p.y - g.last.y } });
      g.last = p;
    } else if (g?.kind === "tool" && g.pointerId === native.pointerId) {
      // Coalesced events give smoother pen strokes on high-frequency input devices.
      const events = native.getCoalescedEvents?.() ?? [];
      for (const ev of events.length ? events : [native]) g.tool.onMove(toolContext(), info(ev, { shift: native.shiftKey }));
    } else if (!g && ui.get().tool === "laser") {
      TOOLS.laser.onMove(toolContext(), info(native));
    }
  };

  const endPointer = (e: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const native = e.nativeEvent;
    pointers.current.delete(native.pointerId);
    const g = gesture.current;
    if (!g) return;
    if (g.kind === "pinch") {
      if (pointers.current.size < 2) gesture.current = null;
      return;
    }
    if (g.pointerId !== native.pointerId) return;
    if (g.kind === "tool") {
      if (cancelled) g.tool.onCancel?.(toolContext());
      else g.tool.onUp(toolContext(), info(native));
    }
    gesture.current = null;
    setPanning(false);
    if (e.currentTarget.hasPointerCapture(native.pointerId)) e.currentTarget.releasePointerCapture(native.pointerId);
  };

  const cursor = panning ? "grabbing" : TOOLS[tool].cursor;
  const gridPx = GRID_SIZE * viewport.scale;

  return (
    <div
      ref={containerRef}
      role="application"
      aria-label={t("canvasLabel")}
      tabIndex={0}
      data-testid="board-canvas"
      className="relative h-full w-full touch-none overflow-hidden bg-canvas outline-none select-none"
      style={{
        cursor,
        backgroundImage: grid && gridPx >= 8 ? "radial-gradient(circle, var(--canvas-dot) 1.2px, transparent 1.2px)" : undefined,
        backgroundSize: `${gridPx}px ${gridPx}px`,
        backgroundPosition: `${viewport.x}px ${viewport.y}px`,
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => endPointer(e, false)}
      onPointerCancel={(e) => endPointer(e, true)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {size.width > 0 && (
        <Stage
          ref={stageRef as React.RefObject<Konva.Stage>}
          width={size.width}
          height={size.height}
          x={viewport.x}
          y={viewport.y}
          scaleX={viewport.scale}
          scaleY={viewport.scale}
        >
          <Layer key={fontEpoch}>
            {elements.map((el) => (
              <ElementNode key={el.id} el={el} hidden={el.id === editingId} faded={erasingSet.has(el.id)} />
            ))}
          </Layer>
          <OverlayLayer />
          <Layer>
            <SelectionTransformer />
          </Layer>
        </Stage>
      )}
      <TextEditor />
    </div>
  );
}
