import { useEffect, useRef, useState } from "react";
import type { PageNavLink } from "../../app/page-module.ts";
import { GameCard } from "../../components/GameCard.tsx";
import { Reveal } from "../../components/Reveal.tsx";
import { StatusLight } from "../../components/StatusLight.tsx";
import { publicGames } from "../../games/catalog.ts";
import dogRunning from "../assets/art/dog-run-a.webp";
import lampAmber from "../assets/art/lamp-yellow.webp";
import lampGreen from "../assets/art/lamp-green.webp";
import lampRed from "../assets/art/lamp-red.webp";
import paw from "../assets/art/paw-big.webp";
import { studio } from "../studio.ts";
import { Robot } from "./Robot.tsx";
import "./home.css";

export const navLinks: PageNavLink[] = [
  { section: "story", label: "The studio" },
  { section: "community", label: "Community" },
];

/** The studio's front door: who it is, its games, and its story. */
export default function Home() {
  return (
    <>
      <Robot />
      <Games />
      <Crossing />
      <Story />
    </>
  );
}

function Games() {
  return (
    <section id="games" className="home-games" aria-labelledby="games-heading">
      <div className="home-inner">
        <header className="home-games-heading">
          <h2 id="games-heading">Waiting at the lights</h2>
          <ul className="home-legend" aria-label="What the lights mean">
            <li>
              <StatusLight lamp="red">Planned or being explored</StatusLight>
            </li>
            <li>
              <StatusLight lamp="amber">Being made</StatusLight>
            </li>
            <li>
              <StatusLight lamp="green">Out now, go and play</StatusLight>
            </li>
          </ul>
        </header>
        <div className="home-cards">
          {publicGames().map((game, index) => (
            <Reveal key={game.id} delay={index * 120}>
              <GameCard game={game} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** The zebra crossing out of the games and into the story. */
function Crossing() {
  return (
    <div className="home-crossing" aria-hidden="true">
      <img
        className="home-crossing-dog"
        src={dogRunning}
        alt=""
        width="442"
        height="339"
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}

const beats = [
  {
    lamp: "red",
    art: lampRed,
    title: "By day, a full-time career.",
    text: "Broken Robot Studios is one developer in South Africa with a day job. While that light is red, the games wait.",
  },
  {
    lamp: "amber",
    art: lampAmber,
    title: "After hours, the studio opens.",
    text: "One person, and whatever hours are left. It is slower than a big team. It also means there is nobody to talk a silly idea out of a game, which is how a banana came to be a sword.",
  },
  {
    lamp: "green",
    art: lampGreen,
    title: "When a game is ready, it goes.",
    text: "Not before. There are no release dates here until a game has earned one, and nothing is for sale until you can really play it.",
  },
] as const;

/** The studio's story, told by a traffic light that changes as you read. */
function Story() {
  return (
    <section id="story" className="home-story" aria-labelledby="story-heading">
      <div className="home-inner home-story-inner">
        <header className="home-story-heading">
          <h2 id="story-heading">One developer, three lights</h2>
          <p>
            In {studio.country}, a traffic light is called a robot. That is the
            robot in the name, and yes, it is a little broken.
          </p>
        </header>
        <ol className="home-lights">
          {beats.map((beat) => (
            <Beat key={beat.lamp} {...beat} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function Beat({ lamp, art, title, text }: (typeof beats)[number]) {
  const row = useRef<HTMLLIElement>(null);
  const [lit, setLit] = useState(true);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setLit(entry.isIntersecting),
      // Lit while it crosses the middle of the screen.
      { rootMargin: "-38% 0px -38% 0px" },
    );
    observer.observe(row.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <li ref={row} data-lamp={lamp} data-lit={lit || undefined}>
      <span className="home-lamp" aria-hidden="true">
        <img src={art} alt="" width="130" height="120" loading="lazy" />
      </span>
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
    </li>
  );
}

/** A paw print or two beside the contact card. */
export function ContactArt() {
  return (
    <div className="home-contact-art" aria-hidden="true">
      <img src={paw} alt="" width="53" height="48" loading="lazy" />
      <img src={paw} alt="" width="53" height="48" loading="lazy" />
      <img src={paw} alt="" width="53" height="48" loading="lazy" />
    </div>
  );
}
