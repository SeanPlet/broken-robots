import type { ExperienceProps, GameNavLink } from "../registry.ts";
import { Hero } from "./sections/Hero.tsx";
import { NowMaking } from "./sections/NowMaking.tsx";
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

// Once Upon a Doodle's world on the web. Loaded only when one of its pages
// is opened; everything it needs (fonts, art, footage) comes with it.

/** Sections of the game's page the shared navigation links to. */
export const navLinks: GameNavLink[] = [
  { section: "story", label: "The story" },
  { section: "books", label: "Storybooks" },
  { section: "doodle", label: "Try a doodle" },
  { section: "gallery", label: "Gallery" },
  { section: "press", label: "Press" },
];

/**
 * The studio home page opens with the game's title screen and a short
 * introduction; the game's own page tells the whole story.
 */
export default function OnceUponADoodle({ variant }: ExperienceProps) {
  if (variant === "home")
    return (
      <>
        <Hero variant="home" />
        <NowMaking />
      </>
    );
  return (
    <>
      <Hero variant="game" />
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
