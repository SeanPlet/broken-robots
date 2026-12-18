import type { ComponentType } from "react";

/**
 * A full-screen transition between worlds. It is shown in two phases: it
 * first covers the page (the shell swaps the page and theme underneath once
 * `onCovered` is called), then reveals the new page and calls `onRevealed`.
 * With `reducedMotion` it must finish quickly and without large movement.
 */
export interface TransitionProps {
  phase: "cover" | "reveal";
  reducedMotion: boolean;
  onCovered: () => void;
  onRevealed: () => void;
}

export type TransitionComponent = ComponentType<TransitionProps>;
