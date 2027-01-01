import { useEffect, type CSSProperties } from "react";
import type { TransitionProps } from "../../../platform/transitions/types.ts";
import back from "../media/cards/back-classic.webp";
import "./deal.css";

const run = 760;
const quiet = 140;
const columns = 5;
const rows = 3;

/**
 * Into Haikona!: cards are dealt over the whole screen, then fly off it again
 * the way they do before a minigame. The quiet version is a short fade.
 */
export default function Deal({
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
      className="transition-layer hk-deal"
      data-phase={phase}
      data-quiet={reducedMotion || undefined}
      style={{ "--run": `${duration}ms` } as CSSProperties}
      aria-hidden="true"
    >
      <div className="hk-deal-table" />
      {!reducedMotion &&
        Array.from({ length: columns * rows }, (_, index) => {
          const column = index % columns;
          const row = Math.floor(index / columns);
          // Dealt a little out of order, and none of them quite straight.
          const turn = ((index * 37) % 23) - 11;
          return (
            <img
              key={index}
              src={back}
              alt=""
              width="250"
              height="350"
              style={
                {
                  "--column": column,
                  "--row": row,
                  "--turn": `${turn}deg`,
                  "--order":
                    ((index * 7) % (columns * rows)) / (columns * rows),
                  "--away": column - (columns - 1) / 2 || 0.4,
                } as CSSProperties
              }
            />
          );
        })}
    </div>
  );
}
