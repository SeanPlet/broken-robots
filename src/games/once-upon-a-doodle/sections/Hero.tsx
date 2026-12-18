import { useEffect, useRef, useState } from "react";
import { href, Link } from "../../../platform/router.tsx";
import { prefersSavedData, useMotion } from "../../../platform/motion.tsx";
import { studio } from "../../../studio/studio.ts";
import { onceUponADoodle as game } from "../meta.ts";
import logo from "../assets/ui/logo.webp";
import logoSmall from "../assets/ui/logo-600.webp";
import { Icon } from "../ui.tsx";
import "./hero.css";

const base = import.meta.env.BASE_URL;

/**
 * The game's title screen, brought to the web: the bedroom at bedtime,
 * recorded in the game with its menu hidden, and the game's own logo and
 * buttons where the title screen puts them.
 */
export function Hero({ variant }: { variant: "home" | "game" }) {
  const { still, paused, setPaused, reduced } = useMotion();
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
          {game.hero.video.map((source) => (
            <source
              key={source.src}
              src={base + source.src}
              type={source.type}
            />
          ))}
        </video>
        <div className="doodle-hero-shade" />
      </div>

      <div className="doodle-hero-content">
        {variant === "home" && (
          <p className="doodle-hero-presents">{studio.name} presents</p>
        )}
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
        <div className="doodle-hero-actions">
          {variant === "home" ? (
            <>
              <Link
                className="doodle-button"
                data-kind="leaf"
                to={href(game.route)}
              >
                <Icon name="books" />
                Open the storybook
              </Link>
              <Link className="doodle-button" to={href(game.route, "story")}>
                <Icon name="play" />
                Watch a bedtime story
              </Link>
            </>
          ) : (
            <>
              <a className="doodle-button" data-kind="leaf" href="#story">
                <Icon name="play" />
                Watch a bedtime story
              </a>
              <a className="doodle-button" href="#doodle">
                Try a doodle
              </a>
            </>
          )}
        </div>
        <p className="doodle-hero-status">
          <span className="doodle-hero-status-dot" aria-hidden="true" />
          {game.statusLabel} for {game.platforms.join(", ")}
        </p>
      </div>

      <div className="doodle-hero-footer">
        <p className="doodle-capture-note">Recorded in the game</p>
        {!reduced && (
          <button
            type="button"
            className="doodle-hero-pause"
            aria-pressed={paused}
            onClick={() => setPaused(!paused)}
          >
            <Icon name={paused ? "play" : "pause"} />
            <span>{paused ? "Play animations" : "Pause animations"}</span>
          </button>
        )}
      </div>
    </section>
  );
}
