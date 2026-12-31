import { useId, useRef, useState, type KeyboardEvent } from "react";
import { LoopVideo } from "../../../components/LoopVideo.tsx";
import { Heading, Hill, Icon, loop } from "../kit.tsx";
import "./best-friend.css";

const care = [
  {
    clip: "stroke",
    icon: "icon-stroke",
    name: "Stroke",
    text: "Find the spot. Every dog has a favourite one, and they will let you know when you get it right.",
    label: "A husky closes its eyes while being stroked where the ring glows.",
  },
  {
    clip: "treat",
    icon: "icon-chicken",
    name: "Treats",
    text: "Cheese, chicken, apple or carrot. Let go when the ring turns green and it lands right on target.",
    label: "A corgi waits for a piece of cheese to be tossed.",
  },
  {
    clip: "bath",
    icon: "icon-bath",
    name: "Bath",
    text: "Pop all the bubbles. Some of them have hearts in. Nobody enjoys the towel part, so there isn’t one.",
    label: "A golden retriever sits in a wooden tub full of bubbles.",
  },
  {
    clip: "brush",
    icon: "icon-brush",
    name: "Brush",
    text: "Get the leaves out after a run through the woods. There are always more leaves than you think.",
    label: "Leaves are brushed out of a cocker spaniel’s coat.",
  },
] as const;

const tricks = [
  ["trick-paw", "Give paw"],
  ["trick-speak", "Speak"],
  ["trick-lie", "Lie down"],
  ["trick-twirl", "Spin"],
  ["trick-belly", "Roll over"],
] as const;

/** Looking after a dog: the four things to do together, as the game does them. */
export function BestFriend() {
  const [shown, setShown] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const item = care[shown];
  const clip = loop(item.clip);

  function keys(event: KeyboardEvent) {
    const step =
      event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (shown + step + care.length) % care.length;
    setShown(next);
    tabs.current[next]?.focus();
  }

  return (
    <section
      id="care"
      className="gf-section gf-friend"
      data-ground="rose"
      aria-labelledby="care-heading"
    >
      <Hill flip />
      <div className="gf-inner gf-friend-inner">
        <div className="gf-friend-words">
          <Heading id="care-heading" title="Your new best friend.">
            Between throws, just be with your dog. Friendship only ever grows
            here: nobody gets hungry, and nobody is sad while you are away.
          </Heading>
          <ul
            className="gf-hearts"
            aria-label="Five hearts to fill with each dog"
          >
            {[1, 2, 3, 4, 5].map((heart) => (
              <li key={heart}>
                <Icon name="icon-heart" size={36} />
              </li>
            ))}
          </ul>
          <p>
            Five hearts to fill with each dog, and a new trick to learn with
            every one.
          </p>
          <ul className="gf-tricks">
            {tricks.map(([icon, name]) => (
              <li key={icon}>
                <Icon name={icon} size={44} />
                {name}
              </li>
            ))}
          </ul>
        </div>

        <div className="gf-friend-screen">
          <div
            className="gf-frame"
            role="tabpanel"
            id={`${id}-panel`}
            aria-labelledby={`${id}-${item.clip}`}
          >
            <LoopVideo
              key={item.clip}
              sources={clip.sources}
              poster={clip.poster}
              width={clip.width}
              height={clip.height}
              label={item.label}
            />
            <p className="gf-friend-caption">{item.text}</p>
          </div>
          <div
            className="gf-care-bar"
            role="tablist"
            aria-label="Things to do together"
            onKeyDown={keys}
          >
            {care.map((entry, index) => (
              <button
                key={entry.clip}
                ref={(element) => {
                  tabs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`${id}-${entry.clip}`}
                aria-controls={`${id}-panel`}
                aria-selected={index === shown}
                tabIndex={index === shown ? 0 : -1}
                className="gf-care-button"
                onClick={() => setShown(index)}
              >
                <Icon name={entry.icon} size={44} />
                {entry.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
