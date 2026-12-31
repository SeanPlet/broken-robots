import { MediaGallery } from "../../../components/MediaGallery.tsx";
import { av1, h264 } from "../../../components/LoopVideo.tsx";
import { Heading, Hill } from "../kit.tsx";
import filmPoster from "../media/film/gameplay-poster.webp";
import filmWebm from "../media/film/gameplay.webm";
import filmMp4 from "../media/film/gameplay.mp4";
import "./gallery.css";

const files = import.meta.glob<string>("../media/shots/*.webp", {
  eager: true,
  import: "default",
});
const shot = (name: string, width: 800 | 1600) =>
  files[`../media/shots/${name}-${width}.webp`];

/** Screenshots recorded in the game (see docs/MEDIA.md). */
const shots: [name: string, alt: string][] = [
  // The first four are the ones on the page.
  [
    "festival",
    "The Great Fetch Festival, with tents, bunting and cheering dogs.",
  ],
  [
    "countryside",
    "A lucky treat in the Countryside, with a windmill and sheep.",
  ],
  ["brush", "Brushing leaves out of the cocker spaniel’s coat."],
  [
    "home",
    "The home screen: the golden retriever in the yard, beside the Play button.",
  ],
  [
    "throw",
    "Timing a throw: the marker crosses the green on the way to 82 metres.",
  ],
  ["dog-park", "Jumping a striped bar in the Dog Park at 84 metres."],
  ["neighbourhood", "Running past pastel houses in the Neighbourhood."],
  ["riverside", "The cocker spaniel runs beside the river at 430 metres."],
  ["woodland", "The border collie in the shade of the Woodland."],
  ["coast", "The husky reaches the boardwalk on the Coast."],
  ["dogs", "Choosing between the six dogs."],
  [
    "care",
    "Time with the golden retriever: stroke, treats, bath, brush and tricks.",
  ],
  ["bath", "Bath time: pop all the bubbles."],
  ["upgrades", "The upgrade board and its four branches."],
  ["gear", "Fetch Gear: three toys and four throwers on a wooden shelf."],
  ["map", "The map of the road, from the backyard to the festival."],
  ["goals", "Three goals in each area."],
  ["hats", "Trying on a straw hat in the shop."],
  ["outfits", "Trying on the hero cape."],
  ["yard", "A paddling pool for the yard."],
];

const arrow = (path: string) => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
    <path
      d={path}
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export function Gallery() {
  return (
    <section
      id="gallery"
      className="gf-section gf-gallery"
      aria-labelledby="gallery-heading"
    >
      <Hill flip />
      <div className="gf-inner">
        <Heading id="gallery-heading" title="Straight from the game.">
          Nothing here is a mock-up. Every picture, and the film, was recorded
          in the game as it is today.
        </Heading>
        <MediaGallery
          label="Pictures from Go Fetch!"
          shown={5}
          sizes="(max-width: 40rem) 92vw, (max-width: 64rem) 46vw, 24rem"
          frameClassName="gf-frame"
          buttonClassName="gf-button"
          icons={{
            left: arrow("M15 5 8 12 15 19"),
            right: arrow("M9 5 16 12 9 19"),
            close: arrow("M6 6 18 18M18 6 6 18"),
          }}
          items={[
            {
              name: "film",
              alt: "Half a minute with the game: a first throw, new places, a bath, some hats, and the festival. No sound.",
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
              small: shot(name, 800),
              large: shot(name, 1600),
              smallWidth: 800,
              largeWidth: 1600,
              width: 1600,
              height: 900,
            })),
          ]}
        />
      </div>
    </section>
  );
}
