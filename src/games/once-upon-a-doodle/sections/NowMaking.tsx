import { href, Link } from "../../../platform/router.tsx";
import { onceUponADoodle as game } from "../meta.ts";
import { totals } from "../data/facts.ts";
import lantern1600 from "../media/shots/lantern-1600.webp";
import lantern800 from "../media/shots/lantern-800.webp";
import banana880 from "../media/compare/banana-story-880.webp";
import banana440 from "../media/compare/banana-story-440.webp";
import books1600 from "../media/shots/storybooks-1600.webp";
import books800 from "../media/shots/storybooks-800.webp";
import { Icon } from "../ui.tsx";
import "./now-making.css";

const cards = [
  {
    title: "Dad reads. You draw the pictures.",
    text: "Every page of the bedtime story is waiting for a picture, and you hold the crayons.",
    src: lantern1600,
    srcSet: `${lantern800} 800w, ${lantern1600} 1600w`,
    width: 1600,
    height: 900,
    alt: "Drawing a lantern on the right-hand page of the storybook while the knight waits in the dark.",
  },
  {
    title: "The book uses exactly what you drew.",
    text: "Asked for a sword, drew a banana? The knight takes the banana, and Dad has to read it that way.",
    src: banana880,
    srcSet: `${banana440} 440w, ${banana880} 880w`,
    width: 880,
    height: 671,
    alt: "The knight at the forge, proudly holding a big yellow banana instead of a sword.",
  },
  {
    title: `${totals.endings} endings to find.`,
    text: "Draw it differently next time and the story goes somewhere new. Every finished night stays on the shelf.",
    src: books1600,
    srcSet: `${books800} 800w, ${books1600} 1600w`,
    width: 1600,
    height: 900,
    alt: "The My storybooks bookcase, full of finished nights with stars for the endings found.",
  },
];

/** The studio home page's introduction to the game it is making now. */
export function NowMaking() {
  return (
    <section
      id="now"
      className="doodle-section"
      data-surface="wall"
      aria-labelledby="now-heading"
    >
      <div className="doodle-section-inner">
        <p className="doodle-eyebrow">Now in development</p>
        <h2 id="now-heading" className="doodle-heading">
          A bedtime story you{" "}
          <span className="doodle-underline">draw yourself</span>.
        </h2>
        <ul className="now-cards">
          {cards.map((card, index) => (
            <li key={card.title} className="now-card">
              <img
                className="doodle-page"
                src={card.src}
                srcSet={card.srcSet}
                sizes="(max-width: 56rem) 92vw, 24rem"
                width={card.width}
                height={card.height}
                alt={card.alt}
                loading={index ? "lazy" : "eager"}
                decoding="async"
              />
              <h3>{card.title}</h3>
              <p>{card.text}</p>
            </li>
          ))}
        </ul>
        <div className="now-more">
          <Link
            className="doodle-button"
            data-kind="leaf"
            to={href(game.route)}
          >
            <Icon name="books" />
            Open the storybook
          </Link>
          <p className="doodle-note">
            The storybooks, how a night works, a sketchpad to try, the gallery
            and the press kit.
          </p>
        </div>
      </div>
    </section>
  );
}
