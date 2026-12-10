"use client";

import dynamic from "next/dynamic";

// Konva needs a browser canvas, so the editor is only rendered on the client.
export const ScratchpadLoader = dynamic(() => import("@/editor/scratchpad"), {
  ssr: false,
  loading: () => <div className="fixed inset-0 bg-canvas" aria-busy="true" />,
});
