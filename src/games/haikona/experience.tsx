import type { PageNavLink } from "../../app/page-module.ts";
import { Hero } from "./sections/Hero.tsx";
import { Name } from "./sections/Name.tsx";
import { HowToPlay } from "./sections/HowToPlay.tsx";
import { Cards } from "./sections/Cards.tsx";
import { Minigames } from "./sections/Minigames.tsx";
import { Animals } from "./sections/Animals.tsx";
import { Friends } from "./sections/Friends.tsx";
import { Achievements } from "./sections/Achievements.tsx";
import { Gallery } from "./sections/Gallery.tsx";
import { GetTheGame } from "./sections/GetTheGame.tsx";
import "./theme.css";

export { ContactArt } from "./ContactArt.tsx";

// Haikona!'s world on the web. Loaded only when its page is opened;
// everything it needs (fonts, art, footage) comes with it.

/** Sections the shared navigation links to, on the same page. */
export const navLinks: PageNavLink[] = [
  { section: "cards", label: "The cards" },
  { section: "minigames", label: "Minigames" },
  { section: "animals", label: "The animals" },
  { section: "gallery", label: "Gallery" },
  { section: "get", label: "Get the game" },
];

export default function Haikona() {
  return (
    <>
      <Hero />
      <Name />
      <HowToPlay />
      <Cards />
      <Minigames />
      <Animals />
      <Friends />
      <Achievements />
      <Gallery />
      <GetTheGame />
    </>
  );
}
