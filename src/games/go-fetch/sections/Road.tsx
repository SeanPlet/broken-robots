import { useEffect, useRef, useState, type CSSProperties } from "react";
import { LoopVideo } from "../../../components/LoopVideo.tsx";
import { useMotion } from "../../../platform/motion.tsx";
import { facts, metres, places } from "../data/facts.ts";
import { Icon, loop } from "../kit.tsx";
import "./road.css";

/**
 * The road from home to the festival, walked by scrolling: one long view that
 * changes with the place, the game's own distance bar, and a sign for each of
 * the eight places. The signs are an ordinary list, so nothing depends on the
 * scrolling. With motion off it is a list with a picture for each place.
 */
export function Road() {
  const { still } = useMotion();
  const section = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [at, setAt] = useState(0);
  const [distance, setDistance] = useState(0);

  useEffect(() => {
    if (still) return;
    let request = 0;
    function update() {
      request = 0;
      const signs = list.current?.children;
      if (!signs?.length) return;
      // The place whose stretch of the road holds the middle of the screen,
      // and how far through it that is.
      const middle = window.innerHeight * 0.55;
      let index = 0;
      let through = 0;
      for (let i = 0; i < signs.length; i++) {
        const box = signs[i].getBoundingClientRect();
        if (box.top > middle && i > 0) break;
        index = i;
        through = Math.max(0, Math.min(1, (middle - box.top) / box.height));
      }
      const place = places[index];
      setAt(index);
      setDistance(
        Math.round((place.from + (place.to - place.from) * through) / 5) * 5,
      );
    }
    const schedule = () => {
      if (!request) request = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(request);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [still]);

  // Equal steps between the places, as on the game's own bar.
  const place = places[at];
  const along =
    ((at + (distance - place.from) / (place.to - place.from)) / places.length) *
    100;

  return (
    <section
      id="road"
      className="gf-road"
      data-still={still || undefined}
      aria-labelledby="road-heading"
    >
      <header className="gf-road-opening">
        <h2 id="road-heading">An adventure with every throw.</h2>
        <p>
          It is one road, and it always starts at your gate. How much of it you
          see depends on how far you can throw.
        </p>
      </header>

      <div className="gf-road-way" ref={section}>
        <div className="gf-road-view" aria-hidden="true">
          {places.map((entry, index) => {
            const clip = loop(`road-${entry.id}`, 1280);
            // Only the view on screen and its neighbours are ever loaded.
            const near = Math.abs(index - at) <= 1;
            return (
              <div
                key={entry.id}
                className="gf-road-scene"
                data-on={index === at || undefined}
              >
                {near && (
                  <LoopVideo
                    sources={clip.sources}
                    poster={clip.poster}
                    width={clip.width}
                    height={clip.height}
                    label=""
                    playing={index === at}
                  />
                )}
              </div>
            );
          })}
          <div className="gf-road-hud">
            <p className="gf-road-distance gf-pill">
              <Icon name="icon-flag" size={28} />
              <span>{metres(distance)}</span>
            </p>
            <div
              className="gf-road-bar gf-pill"
              style={{ "--along": `${along}%` } as CSSProperties}
            >
              <div className="gf-road-track">
                {places.map((entry, index) => (
                  <i
                    key={entry.id}
                    data-reached={index <= at || undefined}
                    style={{ left: `${(index / places.length) * 100}%` }}
                  />
                ))}
                <Icon name="icon-paw-gold" size={30} />
              </div>
              <Icon name="icon-crown" size={28} />
            </div>
          </div>
        </div>

        <ol className="gf-road-signs" ref={list}>
          {places.map((entry, index) => (
            <li key={entry.id} data-on={index === at || undefined}>
              <div className="gf-road-sign gf-panel">
                <img
                  className="gf-road-still"
                  src={loop(`road-${entry.id}`, 1280).small}
                  width="640"
                  height="360"
                  alt={entry.label}
                  loading="lazy"
                  decoding="async"
                />
                <p className="gf-road-from">
                  {metres(entry.from)} to {metres(entry.to)}
                </p>
                <h3>{entry.name}</h3>
                <p>{entry.about}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="gf-road-end">
        <Icon name="menu-endless" size={72} />
        <div>
          <h3>And then the road keeps going.</h3>
          <p>
            Fetch from {metres(facts.goal)} and Endless Fetch opens: no finish
            line, only how far the two of you can get.
          </p>
        </div>
      </div>
    </section>
  );
}
