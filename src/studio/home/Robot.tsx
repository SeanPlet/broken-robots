import { useState } from "react";
import { DiscordLink } from "../../components/DiscordLink.tsx";
import { Link } from "../../platform/router.tsx";
import dog from "../assets/art/dog-sit.webp";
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
// measured from the corner of the robot and dog together.
const corner = { x: 108, y: 138, width: 784, height: 720 };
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
    says: "Careful, that one is cracked. It still means stop. Mostly.",
  },
  {
    id: "amber",
    art: lampAmber,
    at: [352, 420, 130],
    says: "Amber means still being made. The games are just below, come and see.",
  },
  {
    id: "green",
    art: lampGreen,
    at: [384, 520, 126],
    says: "Not yet! Green is for the day you can play.",
  },
];

/** The robot from the logo, sitting at the kerb. Its lamps can be pressed. */
export function Robot() {
  const [pressed, setPressed] = useState<Lamp | null>(null);
  const says =
    lamps.find((lamp) => lamp.id === pressed)?.says ??
    "Hello! You can press my lights.";
  return (
    <section className="home-hero" aria-labelledby="home-title">
      <div className="home-hero-inner">
        <div className="home-robot" data-pressed={pressed ?? undefined}>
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
          <img
            className="home-robot-dog"
            style={place(578, 452, 314)}
            src={dog}
            alt="A golden retriever beside it, with a tennis ball in its mouth."
            width="314"
            height="394"
          />
          {lamps.map((lamp) => (
            <button
              key={lamp.id}
              type="button"
              className="home-robot-lamp"
              data-lamp={lamp.id}
              data-lit={!pressed || pressed === lamp.id || undefined}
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
            Playful games, made after hours by one developer in {studio.country}
            .
          </p>
          <div className="home-actions">
            <Link className="site-button site-button-primary" to="#games">
              See the games
            </Link>
            <DiscordLink className="site-button">Join the Discord</DiscordLink>
          </div>
        </div>
      </div>
      <div className="home-kerb" aria-hidden="true" />
    </section>
  );
}
