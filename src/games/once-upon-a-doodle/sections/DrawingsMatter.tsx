import { useRef, useState, type KeyboardEvent } from "react";
import {
  swordIntro,
  swordPrompt,
  swordReactions,
  type SwordChoice,
} from "../data/facts.ts";
import { Bubble } from "../ui.tsx";
import { lamp, RoomLife } from "../room-life.tsx";
import "./drawings-matter.css";

/** Where this wall's lamp hangs, and the dust in its light. */
const room = lamp(0.95, 0.24);

const pictures = import.meta.glob<string>("../media/compare/*.webp", {
  eager: true,
  import: "default",
});
const picture = (name: string) => pictures[`../media/compare/${name}.webp`];

interface Choice {
  id: "before" | SwordChoice;
  /** What was drawn, as the choice is named. */
  label: string;
  thumbnail: string;
  page: { small: string; large: string };
  alt: string;
  dad: string;
  child: string;
}

// The page as Dad first reads it, then the three nights.
const choices: Choice[] = [
  {
    id: "before",
    label: "Nothing yet",
    thumbnail: picture("before-440"),
    page: { small: picture("before-440"), large: picture("before-880") },
    alt: "The knight at the blacksmith's forge, with a dashed question mark where his sword should be.",
    ...swordIntro,
  },
  ...(Object.keys(swordReactions) as SwordChoice[]).map((id) => ({
    id,
    label: swordReactions[id].drew,
    thumbnail: picture(`${id}-drawing-430`),
    page: {
      small: picture(`${id}-story-440`),
      large: picture(`${id}-story-880`),
    },
    alt: `The knight at the forge, holding ${swordReactions[id].drew.toLowerCase()} exactly as it was drawn.`,
    dad: swordReactions[id].dad,
    child: swordReactions[id].child,
  })),
];

/**
 * The same page before anything is drawn, then with three different
 * drawings: three different stories. Each page was recorded in the game from
 * a drawing made on its canvas; Dad's and the child's lines are the game's
 * own. All four pages and all their lines are laid over each other, so
 * choosing another only shows it: nothing reloads, jumps or changes size.
 */
export function DrawingsMatter() {
  const [chosen, setChosen] = useState<Choice["id"]>("before");
  // What the page now says, for screen readers, once something is chosen.
  const [said, setSaid] = useState("");
  const radios = useRef<(HTMLButtonElement | null)[]>([]);

  function choose(choice: Choice) {
    setChosen(choice.id);
    setSaid(`Dad: ${choice.dad} Child: ${choice.child}`);
  }

  function keys(event: KeyboardEvent, index: number) {
    const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      event.key
    ];
    if (!move) return;
    event.preventDefault();
    const next = (index + move + choices.length) % choices.length;
    choose(choices[next]);
    radios.current[next]?.focus();
  }

  return (
    <section
      id="drawings"
      className="doodle-section"
      data-surface="night"
      style={room.style}
      aria-labelledby="drawings-heading"
    >
      <RoomLife life={room.life} />
      <div className="doodle-section-inner">
        <p className="doodle-eyebrow">Drawings change the adventure</p>
        <h2 id="drawings-heading" className="doodle-heading">
          Draw something else, and the story{" "}
          <span className="doodle-underline">notices</span>.
        </h2>
        <p className="doodle-lede">
          The knight&rsquo;s very first page asks for a sword. Start with the
          page as Dad reads it, then see what happened on three different
          nights, when three different things were drawn.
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
              {choices.map((choice, index) => (
                <button
                  key={choice.id}
                  ref={(element) => {
                    radios.current[index] = element;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={chosen === choice.id}
                  tabIndex={chosen === choice.id ? 0 : -1}
                  className="compare-choice"
                  onClick={() => choose(choice)}
                  onKeyDown={(event) => keys(event, index)}
                >
                  <img
                    src={choice.thumbnail}
                    width="430"
                    height="325"
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                  <span>{choice.label}</span>
                </button>
              ))}
            </div>
            <p className="doodle-note compare-source">
              The drawings are the game&rsquo;s own samples, drawn on its
              canvas.
            </p>
          </div>

          <figure className="compare-result">
            <div className="compare-pages doodle-page">
              {choices.map((choice) => (
                <img
                  key={choice.id}
                  className="compare-page"
                  data-shown={chosen === choice.id}
                  src={choice.page.large}
                  srcSet={`${choice.page.small} 440w, ${choice.page.large} 880w`}
                  sizes="(max-width: 56rem) 92vw, 36rem"
                  width="876"
                  height="668"
                  alt={chosen === choice.id ? choice.alt : ""}
                  loading="lazy"
                  decoding="async"
                />
              ))}
            </div>
            <figcaption className="compare-lines">
              {choices.map((choice) => (
                <div
                  key={choice.id}
                  className="compare-said"
                  data-shown={chosen === choice.id}
                >
                  <Bubble speaker="dad">{choice.dad}</Bubble>
                  <Bubble speaker="child" side="right">
                    {choice.child}
                  </Bubble>
                </div>
              ))}
            </figcaption>
          </figure>
          <p className="visually-hidden" aria-live="polite">
            {said}
          </p>
        </div>
      </div>
    </section>
  );
}
