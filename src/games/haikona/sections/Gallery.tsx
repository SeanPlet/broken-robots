import { MediaGallery } from "../../../components/MediaGallery.tsx";
import { av1, h264 } from "../../../components/LoopVideo.tsx";
import { Heading, Rim } from "../kit.tsx";
import filmPoster from "../media/film/gameplay-poster.webp";
import filmWebm from "../media/film/gameplay.webm";
import filmMp4 from "../media/film/gameplay.mp4";
import "./gallery.css";

const files = import.meta.glob<string>("../media/shots/*.webp", {
  eager: true,
  import: "default",
});
const shot = (name: string, width: 640 | 1280) =>
  files[`../media/shots/${name}-${width}.webp`];

/** Screenshots recorded in the game (see docs/MEDIA.md). */
const shots: [name: string, alt: string][] = [
  // The first four are the ones on the page.
  [
    "block",
    "The word Haikona! across the table: picking up 6 cards has just been stopped.",
  ],
  ["stars", "Star Grab: four animals race each other to the next star."],
  ["bowl", "Bowled Over: giant bowling balls roll at four animals."],
  ["lobby", "Choosing an animal before a match."],
  ["boulder", "Boulder Bash: rolling about on boulders, close to the edge."],
  ["skip", "A Skip card makes the duck miss its turn."],
  ["swap", "Swap Hands: two players trade all of their cards."],
  ["belly", "Belly Ball: four goals and giant beach balls."],
  ["sweep", "Big Sweep: jumping over striped bars that go round and round."],
  ["potato", "Hot Potato: the pig has the bomb, and everybody else runs."],
  ["tip", "Tippy Table: the whole table leans, and everyone slides."],
  ["bump", "Bumper Brawl: four animals in a pile on a shrinking mat."],
  ["spots", "Safe Spot: a scramble for the blue spots."],
  ["rain", "Look Out!: giant cards fall from the sky."],
  ["dodge", "Dodge This!: one runs while the others throw cards."],
  ["crumble", "Crumble: the floor falls away, one tile at a time."],
  ["shop", "Trying on a pirate hat in the shop."],
];

const arrow = (path: string) => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
    <path
      d={path}
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export function Gallery() {
  return (
    <section
      id="gallery"
      className="hk-section hk-gallery"
      aria-labelledby="gallery-heading"
    >
      <Rim flip />
      <div className="hk-inner">
        <Heading id="gallery-heading" title="Gameplay and screenshots">
          Everything here was recorded in the game.
        </Heading>
        <MediaGallery
          label="Pictures from Haikona!"
          shown={5}
          sizes="(max-width: 40rem) 92vw, (max-width: 64rem) 46vw, 24rem"
          frameClassName="hk-frame"
          buttonClassName="hk-button"
          icons={{
            left: arrow("M15 5 8 12 15 19"),
            right: arrow("M9 5 16 12 9 19"),
            close: arrow("M6 6 18 18M18 6 6 18"),
          }}
          items={[
            {
              name: "film",
              alt: "Half a minute with the game: a few cards, a Haikona!, and seven of the minigames. No sound.",
              small: filmPoster,
              large: filmPoster,
              smallWidth: 1280,
              largeWidth: 1280,
              width: 1280,
              height: 720,
              video: [
                { src: filmWebm, type: av1 },
                { src: filmMp4, type: h264 },
              ],
            },
            ...shots.map(([name, alt]) => ({
              name,
              alt,
              small: shot(name, 640),
              large: shot(name, 1280),
              smallWidth: 640,
              largeWidth: 1280,
              width: 1280,
              height: 720,
            })),
          ]}
        />
      </div>
    </section>
  );
}
