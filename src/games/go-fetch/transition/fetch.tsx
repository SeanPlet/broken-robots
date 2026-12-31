import { useEffect, type CSSProperties } from "react";
import type { TransitionProps } from "../../../platform/transitions/types.ts";
import ball from "../assets/icons/toy-tennis-ball.webp";
import gallop from "../assets/brand/gallop.webp";
import "./fetch.css";

const run = 760;
const quiet = 140;

/**
 * Into Go Fetch!: a ball bounces across the screen with the dog after it,
 * drawing a sunny lawn behind them; then the lawn follows them off the other
 * side. The quiet version is a short fade.
 */
export default function Fetch({
  phase,
  reducedMotion,
  onCovered,
  onRevealed,
}: TransitionProps) {
  const duration = reducedMotion ? quiet : run;
  useEffect(() => {
    const timer = window.setTimeout(
      phase === "cover" ? onCovered : onRevealed,
      duration,
    );
    return () => window.clearTimeout(timer);
  }, [phase, duration, onCovered, onRevealed]);

  return (
    <div
      className="transition-layer gf-fetch"
      data-phase={phase}
      data-quiet={reducedMotion || undefined}
      style={{ "--run": `${duration}ms` } as CSSProperties}
      aria-hidden="true"
    >
      <div className="gf-fetch-lawn" />
      {!reducedMotion && phase === "cover" && (
        <>
          <div className="gf-fetch-ball">
            <img src={ball} alt="" width="128" height="128" />
          </div>
          <div
            className="gf-fetch-dog"
            style={{ backgroundImage: `url(${gallop})` }}
          />
        </>
      )}
    </div>
  );
}
