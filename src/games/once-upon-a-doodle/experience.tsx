import type { ExperienceProps, GameNavLink } from "../registry.ts";
import { Hero } from "./sections/Hero.tsx";
import { BedtimeStory } from "./sections/BedtimeStory.tsx";
import { Bookshelf } from "./sections/Bookshelf.tsx";
import { HowItWorks } from "./sections/HowItWorks.tsx";
import { DrawingsMatter } from "./sections/DrawingsMatter.tsx";
import { TryADoodle } from "./sections/TryADoodle.tsx";
import { Endings } from "./sections/Endings.tsx";
import { Gallery } from "./sections/Gallery.tsx";
import { GetTheGame } from "./sections/GetTheGame.tsx";
import { Press } from "./sections/Press.tsx";
import "./theme.css";

export { ContactArt } from "./ContactArt.tsx";

// Once Upon a Doodle's world on the web. Loaded only when its page is
// opened; everything it needs (fonts, art, footage) comes with it.

/** Sections the shared navigation links to, on the same page. */
export const navLinks: GameNavLink[] = [
  { section: "story", label: "The story" },
  { section: "books", label: "Storybooks" },
  { section: "doodle", label: "Try a doodle" },
  { section: "gallery", label: "Gallery" },
  { section: "press", label: "Press" },
];

/**
 * The whole story on one page, top to bottom: the game's title screen, then
 * every section. On the studio home page the title says who presents it.
 */
export default function OnceUponADoodle({ variant }: ExperienceProps) {
  return (
    <>
      <Hero variant={variant} />
      <BedtimeStory />
      <Bookshelf />
      <HowItWorks />
      <DrawingsMatter />
      <TryADoodle />
      <Endings />
      <Gallery />
      <GetTheGame />
      <Press />
    </>
  );
}
