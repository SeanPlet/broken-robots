import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { PageNavLink } from "../../app/page-module.ts";
import { GameCard } from "../../components/GameCard.tsx";
import { Reveal } from "../../components/Reveal.tsx";

import { publicGames } from "../../games/catalog.ts";
import dogRunning from "../../games/go-fetch/assets/brand/gallop.webp";
import pencilWalking from "../../games/once-upon-a-doodle/assets/ui/mascot.webp";

import lampAmber from "../assets/art/lamp-yellow.webp";
import lampGreen from "../assets/art/lamp-green.webp";
import lampRed from "../assets/art/lamp-red.webp";

import { studio } from "../studio.ts";
import { Robot, RobotPeeking } from "./Robot.tsx";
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
        <h2 id="games-heading">The games</h2>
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

/** The zebra crossing out of the games, with somebody from each on it. */
function Crossing() {
  return (
    <div className="home-crossing" aria-hidden="true">
      <span
        className="home-crossing-pencil"
        style={{ backgroundImage: `url(${pencilWalking})` }}
      />
      <span
        className="home-crossing-dog"
        style={{ backgroundImage: `url(${dogRunning})` }}
      />
      {publicGames().map(
        ({ id, crossing }) =>
          crossing && (
            <span
              key={id}
              className="home-crossing-walker"
              style={
                {
                  "--wide": crossing.width / crossing.height,
                  "--steps": crossing.steps,
                  backgroundImage: `url(${import.meta.env.BASE_URL + crossing.src})`,
                } as CSSProperties
              }
            />
          ),
      )}
    </div>
  );
}

const beats = [
  {
    lamp: "red",
    art: lampRed,
    title: "The day job comes first",
    text: "Broken Robot Studios is one developer in South Africa who also has a full-time career, so the games have to wait until work is done.",
  },
  {
    lamp: "amber",
    art: lampAmber,
    title: "The games get made after hours",
    text: "It takes longer than it would with a big team, but there’s plenty of room for silly ideas. That’s how a knight ended up with a banana for a sword.",
  },
  {
    lamp: "green",
    art: lampGreen,
    title: "They come out when they’re ready",
    text: "There’s no deadline to hit, so a game only comes out once it’s finished.",
  },
] as const;

/** The studio's story, told by a traffic light that changes as you read. */
function Story() {
  return (
    <section id="story" className="home-story" aria-labelledby="story-heading">
      <div className="home-inner home-story-inner">
        <header className="home-story-heading">
          <h2 id="story-heading">The story behind the studio</h2>
          <p>
            In {studio.country}, a traffic light is called a robot. That&rsquo;s
            where the name comes from, and why there&rsquo;s a broken one in the
            logo.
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

export { RobotPeeking as ContactArt };
