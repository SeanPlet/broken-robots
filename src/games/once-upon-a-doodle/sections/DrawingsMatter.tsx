import { useRef, useState, type KeyboardEvent } from "react";
import {
  swordPrompt,
  swordReactions,
  type SwordChoice,
} from "../data/facts.ts";
import { Bubble } from "../ui.tsx";
import "./drawings-matter.css";

const pictures = import.meta.glob<string>("../media/compare/*.webp", {
  eager: true,
  import: "default",
});
const picture = (name: string) => pictures[`../media/compare/${name}.webp`];

const choices = Object.keys(swordReactions) as SwordChoice[];

/**
 * The same page, three different drawings, three different stories. Each
 * result was recorded in the game from a drawing made on its canvas; Dad's
 * and the child's lines are the game's own.
 */
export function DrawingsMatter() {
  const [choice, setChoice] = useState<SwordChoice>("sword");
  const radios = useRef<(HTMLButtonElement | null)[]>([]);
  const reaction = swordReactions[choice];

  function keys(event: KeyboardEvent, index: number) {
    const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      event.key
    ];
    if (!move) return;
    event.preventDefault();
    const next = (index + move + choices.length) % choices.length;
    setChoice(choices[next]);
    radios.current[next]?.focus();
  }

  return (
    <section
      id="drawings"
      className="doodle-section"
      data-surface="night"
      aria-labelledby="drawings-heading"
    >
      <div className="doodle-section-inner">
        <p className="doodle-eyebrow">Drawings change the adventure</p>
        <h2 id="drawings-heading" className="doodle-heading">
          Draw something else, and the story{" "}
          <span className="doodle-underline">notices</span>.
        </h2>
        <p className="doodle-lede">
          The knight&rsquo;s very first page asks for a sword. Here is what
          happened on three different nights, when three different things were
          drawn.
        </p>

        <div className="compare">
          <div className="compare-ask">
            <p className="compare-prompt">
              <span className="doodle-underline">{swordPrompt}</span>
            </p>
            <div
              className="compare-choices"
              role="radiogroup"
              aria-label="What was drawn"
            >
              {choices.map((name, index) => (
                <button
                  key={name}
                  ref={(element) => {
                    radios.current[index] = element;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={choice === name}
                  tabIndex={choice === name ? 0 : -1}
                  className="compare-choice"
                  onClick={() => setChoice(name)}
                  onKeyDown={(event) => keys(event, index)}
                >
                  <img
                    src={picture(`${name}-drawing-430`)}
                    width="430"
                    height="325"
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                  <span>{swordReactions[name].drew}</span>
                </button>
              ))}
            </div>
            <figure className="compare-before">
              <img
                className="doodle-page"
                src={picture("before-440")}
                width="440"
                height="335"
                alt="The knight at the blacksmith's forge, with a dashed question mark where his sword should be."
                loading="lazy"
                decoding="async"
              />
              <figcaption className="doodle-note">
                The page before drawing
              </figcaption>
            </figure>
          </div>

          <figure className="compare-result" aria-live="polite">
            <img
              key={choice}
              className="doodle-page compare-result-page"
              src={picture(`${choice}-story-880`)}
              srcSet={`${picture(`${choice}-story-440`)} 440w, ${picture(`${choice}-story-880`)} 880w`}
              sizes="(max-width: 56rem) 92vw, 36rem"
              width="880"
              height="671"
              alt={`The knight at the forge, holding ${reaction.drew.toLowerCase()} exactly as it was drawn.`}
              loading="lazy"
              decoding="async"
            />
            <figcaption className="compare-lines">
              <Bubble speaker="dad">{reaction.dad}</Bubble>
              <Bubble speaker="child" side="right">
                {reaction.child}
              </Bubble>
            </figcaption>
          </figure>
        </div>
        <p className="doodle-note compare-source">
          <span className="doodle-capture-note">Recorded in the game</span>{" "}
          Three nights, three drawings for the same page. The drawings are the
          game&rsquo;s own samples, drawn on its canvas.
        </p>
      </div>
    </section>
  );
}
