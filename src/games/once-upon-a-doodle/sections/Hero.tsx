import { useEffect, useRef, useState } from "react";
import { PlatformBadges } from "../../../components/PlatformBadges.tsx";
import { Link } from "../../../platform/router.tsx";
import { prefersSavedData, useMotion } from "../../../platform/motion.tsx";
import { studio } from "../../../studio/studio.ts";
import { isOut } from "../../platforms.ts";
import { onceUponADoodle as game } from "../meta.ts";
import logo from "../assets/ui/logo.webp";
import logoSmall from "../assets/ui/logo-600.webp";
import { RoomLife, type Life } from "../room-life.tsx";
import { Icon } from "../ui.tsx";
import "./hero.css";

const base = import.meta.env.BASE_URL;

/** The bedroom, recorded in the game. The browser takes the first it can play. */
const film = [
  {
    src: "games/once-upon-a-doodle/hero-room.webm",
    type: 'video/webm; codecs="av01.0.08M.08"',
  },
  {
    src: "games/once-upon-a-doodle/hero-room-hevc.mp4",
    type: 'video/mp4; codecs="hvc1.1.6.L120.90"',
  },
  {
    src: "games/once-upon-a-doodle/hero-room.mp4",
    type: 'video/mp4; codecs="avc1.640028"',
  },
];

// The title room's own life (ui/components/bed_scene.gd), in the painting's
// pixels and placed on the footage as the footage is placed on the screen:
// dust in the lamp's light and in the storybook's glow, and sparks rising
// from the book's pages.
const life: Life = {
  painting: { width: 2048, height: 1152, x: 0.3, y: 0.5 },
  lights: [
    { at: [112, 520], reach: 460, motes: 12 },
    { at: [686, 870], reach: 320, motes: 9 },
  ],
  sparks: { at: [400, 770], width: 560, height: 70, high: true },
  dust: 24,
};

/**
 * The game's title screen, brought to the web: the bedroom at bedtime,
 * recorded in the game with its menu hidden, and the game's own logo and
 * buttons where the title screen puts them.
 */
export function Hero() {
  const { still } = useMotion();
  const video = useRef<HTMLVideoElement>(null);
  // The video replaces the poster once it has really started, and stays
  // (frozen on its frame) if motion is paused later.
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    element.muted = true;
    if (still || prefersSavedData()) {
      element.pause();
      return;
    }
    // Loading starts only now, after the page and its poster are in place.
    if (element.preload !== "auto") {
      element.preload = "auto";
      element.load();
    }
    element.play().catch(() => undefined);
  }, [still]);

  return (
    <section className="doodle-hero" aria-labelledby="doodle-title">
      <div className="doodle-hero-media" data-started={started}>
        <img
          className="doodle-hero-poster"
          src={base + "games/once-upon-a-doodle/hero-room-poster.webp"}
          srcSet={`${base}games/once-upon-a-doodle/hero-room-poster-960.webp 960w, ${base}games/once-upon-a-doodle/hero-room-poster.webp 1920w`}
          sizes="100vw"
          width="1920"
          height="1080"
          alt=""
          fetchPriority="high"
        />
        <video
          ref={video}
          className="doodle-hero-video"
          muted
          loop
          playsInline
          preload="none"
          width="1920"
          height="1080"
          aria-hidden="true"
          tabIndex={-1}
          disablePictureInPicture
          onPlaying={() => setStarted(true)}
        >
          {film.map((source) => (
            <source
              key={source.src}
              src={base + source.src}
              type={source.type}
            />
          ))}
        </video>
        <div className="doodle-hero-shade" />
        <RoomLife life={life} />
      </div>

      <div className="doodle-hero-content">
        <p className="doodle-hero-presents">{studio.name} presents</p>
        <h1 id="doodle-title" className="doodle-hero-title">
          <img
            src={logo}
            srcSet={`${logoSmall} 600w, ${logo} 1200w`}
            sizes="(max-width: 40rem) 80vw, 32rem"
            width="1200"
            height="466"
            alt={game.name}
            fetchPriority="high"
          />
        </h1>
        <p className="doodle-hero-tagline">{game.tagline}</p>
        <p className="doodle-hero-summary">{game.summary}</p>
        <h2 className="doodle-hero-where">
          {isOut(game) ? "Get it for" : "Coming to"} PC and tablets
        </h2>
        <PlatformBadges platforms={game.platforms} links={game.storeLinks} />
        <div className="doodle-hero-actions">
          <Link className="doodle-button" data-kind="leaf" to="#story">
            <Icon name="play" />
            Watch a bedtime story
          </Link>
          <Link className="doodle-button" to="#doodle">
            Try a doodle
          </Link>
        </div>
      </div>
    </section>
  );
}
