import { useEffect } from "react";
import type { TransitionProps } from "./types.ts";
import "./fade.css";

/** The studio's own transition: a quick dip through night blue. */
export default function Fade({
  phase,
  reducedMotion,
  onCovered,
  onRevealed,
}: TransitionProps) {
  const duration = reducedMotion ? 120 : 280;
  useEffect(() => {
    const timer = window.setTimeout(
      phase === "cover" ? onCovered : onRevealed,
      duration,
    );
    return () => window.clearTimeout(timer);
  }, [phase, duration, onCovered, onRevealed]);
  return (
    <div
      className="transition-fade"
      data-phase={phase}
      style={{ animationDuration: `${duration}ms` }}
      aria-hidden="true"
    />
  );
}
