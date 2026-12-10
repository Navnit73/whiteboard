import type { Tool } from "./types";

export const LASER_FADE_MS = 1000;

/** Laser pointer: a fading trail that is never saved to the board. */
export const laserTool: Tool = {
  cursor: "none",
  onDown(ctx, p) {
    ctx.ui.set({ laser: [{ ...p.world, t: performance.now() }] });
  },
  onMove(ctx, p) {
    const now = performance.now();
    ctx.ui.set((s) => ({ laser: [...s.laser.filter((l) => now - l.t < LASER_FADE_MS), { ...p.world, t: now }] }));
  },
  onUp() {},
};
