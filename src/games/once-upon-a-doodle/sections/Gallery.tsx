import { MediaGallery } from "../../../components/MediaGallery.tsx";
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

/** Screenshots as pages pinned up in the bedroom. */
export function Gallery() {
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
        <MediaGallery
          label="Screenshot"
          sizes="(max-width: 40rem) 92vw, (max-width: 64rem) 46vw, 24rem"
          frameClassName="doodle-page"
          buttonClassName="doodle-button"
          icons={{
            left: <Icon name="left" />,
            right: <Icon name="right" />,
            close: <Icon name="close" />,
          }}
          items={shots.map((item) => ({
            ...item,
            small: shot(item.name, 800),
            large: shot(item.name, 1600),
            smallWidth: 800,
            largeWidth: 1600,
            width: 1600,
            height: 900,
          }))}
        />
      </div>
    </section>
  );
}
