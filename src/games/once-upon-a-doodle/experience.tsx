import type { PageNavLink } from "../../app/page-module.ts";
import { Hero } from "./sections/Hero.tsx";
import { BedtimeStory } from "./sections/BedtimeStory.tsx";
import { Bookshelf } from "./sections/Bookshelf.tsx";
import { HowItWorks } from "./sections/HowItWorks.tsx";
import { DrawingsMatter } from "./sections/DrawingsMatter.tsx";
import { TryADoodle } from "./sections/TryADoodle.tsx";
import { Endings } from "./sections/Endings.tsx";
import { Gallery } from "./sections/Gallery.tsx";
import { GetTheGame } from "./sections/GetTheGame.tsx";
import { Questions } from "./sections/Questions.tsx";
import { Press } from "./sections/Press.tsx";
import "./theme.css";

export { ContactArt } from "./ContactArt.tsx";

// Once Upon a Doodle's world on the web. Loaded only when its page is
// opened; everything it needs (fonts, art, footage) comes with it.

/** Sections the shared navigation links to, on the same page. */
export const navLinks: PageNavLink[] = [
  { section: "story", label: "The story" },
  { section: "books", label: "Storybooks" },
  { section: "doodle", label: "Try a doodle" },
  { section: "gallery", label: "Gallery" },
  { section: "get", label: "Get the game" },
];

/**
 * The whole story on one page, top to bottom: the game's title screen, then
 * every section.
 */
export default function OnceUponADoodle() {
  return (
    <>
      <Hero />
      <BedtimeStory />
      <Bookshelf />
      <HowItWorks />
      <DrawingsMatter />
      <TryADoodle />
      <Endings />
      <Gallery />
      <GetTheGame />
      <Questions />
      <Press />
    </>
  );
}
