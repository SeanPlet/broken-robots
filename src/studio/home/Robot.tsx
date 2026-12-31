import { useEffect, useState } from "react";
import { publicGames } from "../../games/catalog.ts";
import { useMotion } from "../../platform/motion.tsx";
import { href, Link } from "../../platform/router.tsx";
import lampAmber from "../assets/art/lamp-yellow.webp";
import lampGreen from "../assets/art/lamp-green.webp";
import lampRed from "../assets/art/lamp-red.webp";
import marks from "../assets/art/marks.webp";
import robot from "../assets/art/robot.webp";
import wordBroken from "../assets/art/word-broken.webp";
import wordRobot from "../assets/art/word-robot.webp";
import { studio } from "../studio.ts";

type Lamp = "red" | "amber" | "green";

// Where the pieces sit in the studio's own title picture, in its pixels,
// measured from the corner of the robot.
const corner = { x: 108, y: 138, width: 510, height: 720 };
const place = (x: number, y: number, width: number) => ({
  left: `${((x - corner.x) / corner.width) * 100}%`,
  top: `${((y - corner.y) / corner.height) * 100}%`,
  width: `${(width / corner.width) * 100}%`,
});

const lamps: {
  id: Lamp;
  art: string;
  at: [number, number, number];
  says: string;
}[] = [
  {
    id: "red",
    art: lampRed,
    at: [312, 326, 134],
    says: "Careful, that one’s cracked.",
  },
  {
    id: "amber",
    art: lampAmber,
    at: [352, 420, 130],
    says: "Nearly! Try the green one.",
  },
  {
    id: "green",
    art: lampGreen,
    at: [384, 520, 126],
    says: "Green means go! Pick a game.",
  },
];

/** The order a traffic light goes in, and how long each lamp is on. */
const turns: [Lamp, number][] = [
  ["green", 4500],
  ["amber", 1600],
  ["red", 4500],
];

/**
 * The robot from the logo, sitting at the kerb. It is a traffic light, so its
 * lamps take turns until somebody presses one. The signs beside it lead to
 * the games, all the same size.
 */
export function Robot() {
  const { still } = useMotion();
  const [pressed, setPressed] = useState<Lamp | null>(null);
  const [turn, setTurn] = useState<number | null>(null);

  useEffect(() => {
    if (still || pressed) return setTurn(null);
    const next = turn === null ? 0 : (turn + 1) % turns.length;
    const timer = window.setTimeout(
      () => setTurn(next),
      turn === null ? 1200 : turns[turn][1],
    );
    return () => window.clearTimeout(timer);
  }, [still, pressed, turn]);

  // Before its first turn, and with motion off, all three are on.
  const lit = pressed ?? (turn === null ? null : turns[turn][0]);
  const says =
    lamps.find((lamp) => lamp.id === pressed)?.says ??
    "Hi! Try pressing my lights.";
  return (
    <section className="home-hero" aria-labelledby="home-title">
      <div className="home-hero-inner">
        <div className="home-robot" data-lamp={lit ?? undefined}>
          <img
            className="home-robot-body"
            style={place(108, 148, 510)}
            src={robot}
            alt="A battered traffic light with arms, legs and an aerial, sitting on the kerb."
            width="510"
            height="710"
            fetchPriority="high"
          />
          <img
            className="home-robot-marks"
            style={place(493, 138, 125)}
            src={marks}
            alt=""
            width="125"
            height="100"
          />
          {lamps.map((lamp) => (
            <button
              key={lamp.id}
              type="button"
              className="home-robot-lamp"
              data-lamp={lamp.id}
              data-lit={!lit || lit === lamp.id || undefined}
              style={place(...lamp.at)}
              aria-label={`Press the ${lamp.id} light`}
              onClick={() => setPressed(lamp.id)}
            >
              <img src={lamp.art} alt="" width="130" height="120" />
            </button>
          ))}
          <p className="home-robot-says" role="status" key={says}>
            {says}
          </p>
        </div>

        <div className="home-hero-words">
          <h1 id="home-title">
            <img
              className="home-word-broken"
              src={wordBroken}
              alt=""
              width="980"
              height="234"
              fetchPriority="high"
            />
            <img
              className="home-word-robot"
              src={wordRobot}
              alt=""
              width="914"
              height="239"
              fetchPriority="high"
            />
            <span className="visually-hidden">{studio.name}</span>
          </h1>
          <p className="home-hero-line">
            Playful games made after hours by one developer in {studio.country}.
          </p>
          <Signs />
        </div>
      </div>
      <div className="home-kerb" aria-hidden="true" />
    </section>
  );
}

/** A road sign to each game, in its own colours. */
function Signs() {
  return (
    <ul className="home-signs">
      {publicGames().map((game) => (
        <li key={game.id}>
          <Link
            className="home-sign"
            to={href(game.route)}
            style={{
              background: game.card.colors.surface,
              color: game.card.colors.ink,
            }}
          >
            <img
              src={import.meta.env.BASE_URL + game.card.logo.src}
              alt={game.name}
              width={game.card.logo.width}
              height={game.card.logo.height}
            />
            <span>{game.card.sign}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The robot again, looking over the edge beside the contact details. */
export function RobotPeeking() {
  return (
    <div className="home-contact-art" aria-hidden="true">
      <div className="home-robot">
        <img
          style={place(108, 148, 510)}
          src={robot}
          alt=""
          width="510"
          height="710"
          loading="lazy"
        />
        {lamps.map((lamp) => (
          <img
            key={lamp.id}
            style={place(...lamp.at)}
            src={lamp.art}
            alt=""
            width="130"
            height="120"
            loading="lazy"
          />
        ))}
      </div>
    </div>
  );
}
