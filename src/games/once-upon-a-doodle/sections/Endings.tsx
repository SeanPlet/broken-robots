import shotsBooks1600 from "../media/shots/storybooks-1600.webp";
import shotsBooks800 from "../media/shots/storybooks-800.webp";
import shotsStickers1600 from "../media/shots/stickers-1600.webp";
import shotsStickers800 from "../media/shots/stickers-800.webp";
import shotsShare1600 from "../media/shots/share-1600.webp";
import shotsShare800 from "../media/shots/share-800.webp";
import { facts, stickerNames, totals } from "../data/facts.ts";
import { Icon, Shot, type IconName } from "../ui.tsx";
import { lamp, RoomLife } from "../room-life.tsx";
import "./endings.css";

/** Where this wall's lamp hangs, and the dust in its light. */
const room = lamp(0.96, 0.3);

const stickerArt = import.meta.glob<string>("../assets/stickers/*.webp", {
  eager: true,
  import: "default",
});

const counts: {
  value: number;
  label: string;
  icon: IconName | "star" | "step";
}[] = [
  { value: totals.books, label: "storybooks", icon: "books" },
  { value: totals.drawings, label: "pictures to draw", icon: "step" },
  { value: totals.endings, label: "endings to find", icon: "star" },
  { value: totals.stickers, label: "stickers to collect", icon: "stickers" },
];

/**
 * Why a book is worth reading again: its endings, the stickers, and the
 * storybooks a family keeps. Counted from the game's files, never by hand.
 */
export function Endings() {
  return (
    <section
      id="endings"
      className="doodle-section"
      data-surface="night"
      style={room.style}
      aria-labelledby="endings-heading"
    >
      <RoomLife life={room.life} />
      <div className="doodle-section-inner">
        <p className="doodle-eyebrow">Endings and keepsakes</p>
        <h2 id="endings-heading" className="doodle-heading">
          Read it again, and it{" "}
          <span className="doodle-underline">ends differently</span>.
        </h2>
        <p className="doodle-lede">
          What you draw decides where the story goes. Every book hides several
          endings, and the shelf keeps a star for each one you find.
        </p>

        <ul className="endings-counts">
          {counts.map((count) => (
            <li
              key={count.label}
              className="endings-count doodle-panel"
              data-kind="night"
            >
              {count.icon === "star" || count.icon === "step" ? (
                <span
                  className={`endings-count-art endings-count-${count.icon}`}
                  aria-hidden="true"
                />
              ) : (
                <Icon name={count.icon} className="endings-count-icon" />
              )}
              <strong>{count.value}</strong>
              <span>{count.label}</span>
            </li>
          ))}
        </ul>

        <div className="endings-keepsakes">
          <figure>
            <Shot
              className="doodle-page"
              small={shotsBooks800}
              large={shotsBooks1600}
              smallWidth={800}
              largeWidth={1600}
              ratio={16 / 9}
              sizes="(max-width: 56rem) 92vw, 36rem"
              alt="My storybooks: a wooden bookcase of finished nights, each cover showing the player's own drawing, with the stars found in each book."
            />
            <figcaption>
              <strong>My storybooks.</strong> Every finished night stays on the
              shelf, with your drawing on its cover. Open one to watch the whole
              story again.
            </figcaption>
          </figure>
          <figure>
            <Shot
              className="doodle-page"
              small={shotsStickers800}
              large={shotsStickers1600}
              smallWidth={800}
              largeWidth={1600}
              ratio={16 / 9}
              sizes="(max-width: 56rem) 92vw, 36rem"
              alt="My sticker album, open at its Endings page, with earned stickers in colour and the rest still pencil outlines."
            />
            <figcaption>
              <strong>My sticker album.</strong> {totals.stickers} stickers for
              reading, drawing, finding endings and sharing, kept in the game
              itself: no account needed.
            </figcaption>
          </figure>
        </div>

        <ul className="endings-stickers" aria-label="Some of the stickers">
          {Object.entries(stickerNames).map(([slug, sticker]) => (
            <li key={slug}>
              <img
                src={stickerArt[`../assets/stickers/${slug}.webp`]}
                width="96"
                height="96"
                alt=""
                loading="lazy"
                decoding="async"
              />
              <strong>{sticker.name}</strong>
              <span>{sticker.description}</span>
            </li>
          ))}
        </ul>

        <div className="endings-share">
          <Shot
            className="doodle-page"
            small={shotsShare800}
            large={shotsShare1600}
            smallWidth={800}
            largeWidth={1600}
            ratio={16 / 9}
            sizes="(max-width: 56rem) 92vw, 32rem"
            alt="The Share your story screen, offering a wide picture, a tall picture, a storybook file or a single masterpiece."
          />
          <div>
            <h3>Share a night</h3>
            <p>
              Save a finished story as one wide picture of all six pages, a tall
              picture, a single masterpiece, or a little storybook file that
              plays page by page in any web browser, even offline.
            </p>
            <p className="endings-share-privacy">
              <Icon name="done" /> {facts.sharing}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
