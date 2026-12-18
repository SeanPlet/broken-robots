import { useEffect, type CSSProperties } from "react";
import type { TransitionProps } from "../../../platform/transitions/types.ts";
import leaf from "../assets/book/leaf.webp";
import mascot from "../assets/ui/mascot.webp";
import "./storybook-page-turn.css";

/**
 * Once Upon a Doodle's way into its world: a storybook page turns over the
 * screen, then lifts away to show the new page. The page is the game's own
 * paper, and the game's pencil mascot walks across it while anything still
 * loads. With reduced motion the page simply appears and disappears.
 */
export default function StorybookPageTurn({
  phase,
  reducedMotion,
  onCovered,
  onRevealed,
}: TransitionProps) {
  const duration = reducedMotion ? 160 : phase === "cover" ? 620 : 680;
  useEffect(() => {
    const timer = window.setTimeout(
      phase === "cover" ? onCovered : onRevealed,
      duration,
    );
    return () => window.clearTimeout(timer);
  }, [phase, duration, onCovered, onRevealed]);

  const style = {
    "--page-turn-duration": `${duration}ms`,
    "--page-turn-paper": `url(${leaf})`,
    "--page-turn-mascot": `url(${mascot})`,
  } as CSSProperties;

  const face = (
    <>
      <span className="page-turn-walk" />
      <span className="page-turn-words">Once upon a time&hellip;</span>
    </>
  );
  return (
    <div
      className="transition-layer page-turn"
      data-phase={phase}
      data-reduced={reducedMotion}
      style={style}
      aria-hidden="true"
    >
      <div className="page-turn-sheet">
        <div className="page-turn-face page-turn-front">{face}</div>
        <div className="page-turn-face page-turn-back">{face}</div>
        <div className="page-turn-shade" />
      </div>
    </div>
  );
}
