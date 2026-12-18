import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "../ui.tsx";
import { lamp, RoomLife } from "../room-life.tsx";
import "./gallery.css";

/** Where this wall's lamp hangs, and the dust in its light. */
const room = lamp(0.05, 0.34);

const files = import.meta.glob<string>("../media/shots/*.webp", {
  eager: true,
  import: "default",
});
const shot = (name: string, width: 800 | 1600) =>
  files[`../media/shots/${name}-${width}.webp`];

/** Screenshots recorded in the game (see docs/MEDIA.md), in story order. */
export const shots = [
  {
    name: "title",
    alt: "The title screen: Dad and his child in bed with a storybook, the crayon logo, and the menu.",
  },
  {
    name: "choose",
    alt: "Choosing tonight's book from a row of storybooks, with The Knight and the Green Dragon picked.",
  },
  {
    name: "lantern",
    alt: "Drawing a yellow lantern on the right-hand page while the knight waits in the dark on the left.",
  },
  {
    name: "bridge",
    alt: "Drawing a wooden bridge between two marked riverbanks; the child asks what if it's made of spaghetti.",
  },
  {
    name: "bridge-story",
    alt: "The knight walking across the bridge exactly as it was drawn.",
  },
  {
    name: "dragon",
    alt: "Drawing a green dragon with orange spikes, while the child suggests it might be a very big pickle.",
  },
  {
    name: "shield-story",
    alt: "The dragon breathes fire, and the knight hides behind the shield that was drawn for him.",
  },
  {
    name: "cauldron",
    alt: "A Witch's First Potion: drawing a big black cauldron with green bubbles.",
  },
  {
    name: "cat",
    alt: "Drawing an orange cat to help the witch, with a hint to make it bigger than the box.",
  },
  {
    name: "storybooks",
    alt: "My storybooks: the bookcase of finished nights, with stars for the endings found.",
  },
  { name: "stickers", alt: "My sticker album, open at the Endings page." },
  {
    name: "share",
    alt: "Share your story: saving a finished night as a little storybook file.",
  },
] as const;

/**
 * Screenshots as pages pinned up in the bedroom. Each opens larger in a
 * dialog that the keyboard can page through.
 */
export function Gallery({ limit }: { limit?: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const list = limit ? shots.slice(0, limit) : shots;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open !== null && !element.open) {
      element.showModal();
      element.querySelector<HTMLButtonElement>("[data-close]")?.focus();
    }
    if (open === null && element.open) element.close();
  }, [open]);

  function page(step: number) {
    setOpen((index) =>
      index === null ? index : (index + step + list.length) % list.length,
    );
  }

  function keys(event: KeyboardEvent) {
    if (event.key === "ArrowRight") page(1);
    else if (event.key === "ArrowLeft") page(-1);
    else return;
    event.preventDefault();
  }

  const current = open === null ? null : list[open];
  return (
    <section
      id="gallery"
      className="doodle-section"
      data-surface="wall"
      style={room.style}
      aria-labelledby="gallery-heading"
    >
      <RoomLife life={room.life} />
      <div className="doodle-section-inner">
        <p className="doodle-eyebrow">Gallery</p>
        <h2 id="gallery-heading" className="doodle-heading">
          Pages from the game.
        </h2>
        <p className="doodle-lede">
          Every picture here was recorded in the game, at 1920 × 1080. The
          drawings are the game&rsquo;s own sample doodles.
        </p>
        <ul className="gallery">
          {list.map((item, index) => (
            <li key={item.name}>
              <button
                type="button"
                className="gallery-item doodle-page"
                onClick={(event) => {
                  opener.current = event.currentTarget;
                  setOpen(index);
                }}
              >
                <img
                  src={shot(item.name, 800)}
                  srcSet={`${shot(item.name, 800)} 800w, ${shot(item.name, 1600)} 1600w`}
                  sizes="(max-width: 40rem) 92vw, (max-width: 64rem) 46vw, 24rem"
                  width="800"
                  height="450"
                  alt={item.alt}
                  loading="lazy"
                  decoding="async"
                />
                <span className="visually-hidden">Open larger</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={dialog}
        className="gallery-dialog"
        aria-label="Screenshot"
        onClose={() => {
          setOpen(null);
          opener.current?.focus();
        }}
        onKeyDown={keys}
        onClick={(event) => {
          if (event.target === event.currentTarget) setOpen(null);
        }}
      >
        {current && open !== null && (
          <figure className="gallery-dialog-page doodle-page">
            <img
              src={shot(current.name, 1600)}
              width="1600"
              height="900"
              alt={current.alt}
            />
            <figcaption>
              <span>{current.alt}</span>
              <span className="gallery-dialog-count">
                {open + 1} of {list.length}
              </span>
            </figcaption>
          </figure>
        )}
        <div className="gallery-dialog-controls">
          <button
            type="button"
            className="doodle-button"
            onClick={() => page(-1)}
          >
            <Icon name="left" />
            <span className="visually-hidden">Previous picture</span>
          </button>
          <button
            type="button"
            className="doodle-button"
            onClick={() => page(1)}
          >
            <Icon name="right" />
            <span className="visually-hidden">Next picture</span>
          </button>
          <button
            type="button"
            className="doodle-button"
            data-kind="wood"
            onClick={() => setOpen(null)}
            data-close
          >
            <Icon name="close" />
            Close
          </button>
        </div>
      </dialog>
    </section>
  );
}
