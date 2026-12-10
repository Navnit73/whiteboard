"use client";

import type Konva from "konva";
import { useEffect, useRef } from "react";
import { Transformer } from "react-konva";
import { useBoard, useEditor, useUI } from "../editor-context";
import type { Element, ElementPatch } from "../model/elements";

const normalizeRotation = (r: number) => ((r % 360) + 360) % 360;

/** Resize/rotate handles for the selection. Scale is baked into element sizes on release. */
export function SelectionTransformer() {
  const { board, ui, stageRef } = useEditor();
  const ref = useRef<Konva.Transformer>(null);
  const selection = useUI((s) => s.selection);
  const editingId = useUI((s) => s.editingId);
  const pageId = useUI((s) => s.pageId);
  const elements = useBoard((b) => b.getElements(pageId));

  useEffect(() => {
    const stage = stageRef.current;
    const tr = ref.current;
    if (!stage || !tr) return;
    const nodes = selection
      .filter((id) => id !== editingId)
      .map((id) => stage.findOne(`#${id}`))
      .filter((n): n is Konva.Node => Boolean(n));
    tr.nodes(nodes);
    tr.getLayer()?.batchDraw();
  }, [selection, editingId, elements, stageRef]);

  const commit = () => {
    const tr = ref.current!;
    const byId = new Map(board.getElements(ui.get().pageId).map((el) => [el.id, el]));
    const updates = tr.nodes().flatMap((node) => {
      const el = byId.get(node.id());
      if (!el) return [];
      const sx = node.scaleX();
      const sy = node.scaleY();
      node.scale({ x: 1, y: 1 });
      return [{ id: el.id, patch: { x: node.x(), y: node.y(), rotation: normalizeRotation(node.rotation()), ...scalePatch(el, sx, sy) } }];
    });
    board.updateElements(ui.get().pageId, updates);
  };

  return (
    <Transformer
      ref={ref}
      flipEnabled={false}
      ignoreStroke
      padding={4}
      anchorSize={9}
      anchorCornerRadius={2}
      anchorStroke="#4f46e5"
      borderStroke="#4f46e5"
      rotationSnaps={[0, 45, 90, 135, 180, 225, 270, 315]}
      rotationSnapTolerance={4}
      boundBoxFunc={(oldBox, newBox) => (newBox.width < 8 || newBox.height < 8 ? oldBox : newBox)}
      onTransformEnd={commit}
    />
  );
}

/** Turns a Konva scale into real sizes so strokes and text don't stay stretched. */
function scalePatch(el: Element, sx: number, sy: number): ElementPatch {
  switch (el.type) {
    case "shape":
    case "sticky":
      return { width: el.width * sx, height: el.height * sy };
    case "text":
      return { width: Math.max(20, el.width * sx), fontSize: Math.min(800, Math.max(4, el.fontSize * sy)) };
    case "stroke":
      return { points: el.points.map((v, i) => (i % 3 === 0 ? v * sx : i % 3 === 1 ? v * sy : v)) };
    case "line": {
      const [x1, y1, x2, y2] = el.points;
      return { points: [x1 * sx, y1 * sy, x2 * sx, y2 * sy] as [number, number, number, number] };
    }
  }
}
