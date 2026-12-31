import { useEffect, useRef } from "react";
import { DiscordLink } from "../../../components/DiscordLink.tsx";
import { StatusLight } from "../../../components/StatusLight.tsx";
import { useMotion } from "../../../platform/motion.tsx";
import { Link } from "../../../platform/router.tsx";
import { LiveDog, placeInYard, type Watch } from "../LiveDog.tsx";
import { goFetch as game } from "../meta.ts";
import ball from "../assets/icons/toy-tennis-ball.webp";
import logo from "../assets/brand/logo-960.webp";
import logoSmall from "../assets/brand/logo-480.webp";
import "./hero.css";

const base = import.meta.env.BASE_URL;
const yard = `${base}games/go-fetch/yard`;

/**
 * The game's home screen, brought to the web: the backyard and the dog who
 * is waiting in it. The dog watches the pointer, and the ball is for throwing.
 */
export function Hero() {
  const watch = useRef<Watch["current"]>(null);
  return (
    <section className="gf-hero" aria-labelledby="gf-title">
      <div className="gf-hero-window">
        <div className="gf-yard">
          <img
            className="gf-yard-picture"
            src={`${yard}.webp`}
            srcSet={`${yard}-960.webp 960w, ${yard}.webp 1920w, ${yard}-2560.webp 2560w`}
            sizes="max(100vw, 178vh)"
            width="1920"
            height="1080"
            alt=""
            fetchPriority="high"
          />
          <LiveDog
            id="golden-retriever"
            name="the golden retriever"
            style={placeInYard("golden-retriever")}
            sizes="(max-width: 48rem) 60vw, 32vw"
            watch={watch}
            eager
          />
          <Ball watch={watch} />
        </div>
      </div>

      <div className="gf-hero-words">
        <h1 id="gf-title">
          <img
            src={logo}
            srcSet={`${logoSmall} 480w, ${logo} 960w`}
            sizes="(max-width: 48rem) 70vw, 30rem"
            width="960"
            height="543"
            alt={game.name}
            fetchPriority="high"
          />
        </h1>
        <div className="gf-hero-panel gf-panel">
          <p className="gf-hero-tagline">{game.tagline}</p>
          <p>{game.summary}</p>
          <div className="gf-actions">
            <Link className="gf-button" data-kind="gold" to="#play">
              See how it plays
            </Link>
            <DiscordLink className="gf-button">Join the Discord</DiscordLink>
          </div>
          <StatusLight lamp="amber">
            {game.statusLabel} for Steam. Google Play and Huawei AppGallery are
            planned.
          </StatusLight>
        </div>
      </div>
    </section>
  );
}

/** A tennis ball to throw. It bounces about the yard and rolls back. */
function Ball({ watch }: { watch: { current: Watch["current"] } }) {
  const { still } = useMotion();
  const button = useRef<HTMLButtonElement>(null);
  const flight = useRef<{ vx: number; vy: number } | null>(null);

  useEffect(() => {
    const element = button.current;
    if (!element || still) return;
    let request = 0;
    let last = performance.now();
    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let turn = 0;
    let quiet = 0;
    let nextHop = last + 3500;

    const frame = (now: number) => {
      request = requestAnimationFrame(frame);
      const seconds = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (flight.current) {
        ({ vx, vy } = flight.current);
        flight.current = null;
        quiet = 0;
      }
      const resting = y >= 0 && Math.abs(vy) < 40;
      if (resting && Math.abs(vx) < 8 && Math.abs(x) < 3) {
        // At home. A small hop now and then says it is there to be thrown.
        if (watch.current) {
          quiet += seconds;
          if (quiet > 1) watch.current = null;
        }
        if (now > nextHop) {
          vy = -230;
          nextHop = now + 5200;
        } else return;
      }
      const size = element.offsetWidth;
      const world = element.parentElement!.getBoundingClientRect();
      vy += 1900 * seconds;
      x += vx * seconds;
      y += vy * seconds;
      if (y > 0) {
        y = 0;
        vy = Math.abs(vy) > 90 ? -vy * 0.62 : 0;
        vx *= 0.86;
      }
      if (y === 0 && vy === 0) {
        // On the ground it slows, then rolls home.
        vx *= 1 - Math.min(1, seconds * 1.6);
        if (Math.abs(vx) < 70) vx += (Math.sign(-x) * 150 - vx) * seconds * 3;
        if (Math.abs(x) < 6 && Math.abs(vx) < 160) x = vx = 0;
      }
      const home = element.offsetLeft;
      const left = Math.max(0, -world.left) - home;
      const right =
        Math.min(world.width, window.innerWidth - world.left) - home - size;
      if (x < left || x > right) {
        x = Math.max(left, Math.min(right, x));
        vx = -vx * 0.7;
      }
      turn += (vx * seconds) / (size * 0.5);
      element.style.transform = `translate(${x}px, ${y}px) rotate(${turn}rad)`;
      if (watch.current || Math.abs(vx) > 60 || y < -60)
        watch.current = {
          x: world.left + home + x + size / 2,
          y: world.top + element.offsetTop + y + size / 2,
        };
    };
    request = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(request);
      watch.current = null;
      element.style.transform = "";
    };
  }, [still, watch]);

  if (still) return null;
  return (
    <button
      ref={button}
      type="button"
      className="gf-ball"
      aria-label="Throw the ball"
      onClick={() => {
        const way = Math.random() < 0.5 ? -1 : 1;
        flight.current = {
          vx: way * (380 + Math.random() * 520),
          vy: -(820 + Math.random() * 380),
        };
      }}
    >
      <img src={ball} alt="" width="128" height="128" draggable={false} />
    </button>
  );
}
