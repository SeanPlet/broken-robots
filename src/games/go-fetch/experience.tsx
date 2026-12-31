import type { PageNavLink } from "../../app/page-module.ts";
import { Hero } from "./sections/Hero.tsx";
import { HowToPlay } from "./sections/HowToPlay.tsx";
import { Dogs } from "./sections/Dogs.tsx";
import { BestFriend } from "./sections/BestFriend.tsx";
import { Road } from "./sections/Road.tsx";
import { Upgrades } from "./sections/Upgrades.tsx";
import { Looks } from "./sections/Looks.tsx";
import { Achievements } from "./sections/Achievements.tsx";
import { Gallery } from "./sections/Gallery.tsx";
import { GetTheGame } from "./sections/GetTheGame.tsx";
import { Press } from "./sections/Press.tsx";
import "./theme.css";

export { ContactArt } from "./ContactArt.tsx";

// Go Fetch!'s world on the web. Loaded only when its page is opened;
// everything it needs (fonts, art, footage) comes with it.

/** Sections the shared navigation links to, on the same page. */
export const navLinks: PageNavLink[] = [
  { section: "dogs", label: "The dogs" },
  { section: "road", label: "The road" },
  { section: "upgrades", label: "Upgrades" },
  { section: "gallery", label: "Gallery" },
  { section: "get", label: "Get the game" },
];

export default function GoFetch() {
  return (
    <>
      <Hero />
      <HowToPlay />
      <Dogs />
      <BestFriend />
      <Road />
      <Upgrades />
      <Looks />
      <Achievements />
      <Gallery />
      <GetTheGame />
      <Press />
    </>
  );
}
