import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { LoopVideo } from "../../../components/LoopVideo.tsx";
import { useMotion } from "../../../platform/motion.tsx";
import { useInView } from "../../../platform/use-in-view.ts";
import { metres, places } from "../data/facts.ts";
import { Heading, Hill, Icon, loop } from "../kit.tsx";
import "./road.css";

/** How long the road stays in each place on its own way to the festival. */
const stay = 4600;

/**
 * The road from home to the festival in one view, with the game's own
 * distance bar under it. It sets off by itself when it comes on screen and
 * stops at the festival; choosing a place on the bar takes over for good.
 */
export function Road() {
  const { still } = useMotion();
  const [view, inView] = useInView<HTMLDivElement>({ rootMargin: "-30% 0px" });
  const [at, setAt] = useState(0);
  const [alone, setAlone] = useState(true);
  const counter = useRef<HTMLSpanElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const moving = alone && inView && !still;

  // Written straight to the page: it changes with every frame. How far along
  // it is outlives a pause, so scrolling away and back carries on.
  const through = useRef(0);
  useEffect(() => {
    const place = places[at];
    function show() {
      const distance = place.from + (place.to - place.from) * through.current;
      if (counter.current)
        counter.current.textContent = metres(Math.round(distance / 5) * 5);
      // Equal steps between the places, as on the game's own bar.
      track.current?.style.setProperty(
        "--along",
        `${((at + through.current) / places.length) * 100}%`,
      );
    }
    show();
    if (!moving) return;
    let last = performance.now();
    let request = requestAnimationFrame(function frame(now) {
      through.current += Math.min(100, now - last) / stay;
      last = now;
      if (through.current >= 1 && at < places.length - 1) {
        through.current = 0;
        setAt(at + 1);
        return;
      }
      through.current = Math.min(1, through.current);
      show();
      if (through.current < 1) request = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(request);
  }, [at, moving]);

  function choose(index: number) {
    setAlone(false);
    through.current = 0;
    setAt(index);
  }

  function keys(event: KeyboardEvent) {
    const last = places.length - 1;
    const next = {
      ArrowRight: Math.min(last, at + 1),
      ArrowLeft: Math.max(0, at - 1),
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    choose(next);
    tabs.current[next]?.focus();
  }

  return (
    <section
      id="road"
      className="gf-road"
      data-ground="sky"
      aria-labelledby="road-heading"
    >
      <Hill />
      <div className="gf-inner">
        <Heading id="road-heading" title="An adventure with every throw">
          Every run starts in your backyard. Throw far enough and you&rsquo;ll
          see all eight areas, right up to the Great Fetch Festival. After that
          you can keep going in Endless Fetch.
        </Heading>
      </div>

      <div className="gf-road-view" ref={view}>
        {places.map((entry, index) => {
          const clip = loop(`road-${entry.id}`, 1280);
          // Only the view on screen and its neighbours are ever loaded.
          return (
            <div
              key={entry.id}
              className="gf-road-scene"
              data-on={index === at || undefined}
              aria-hidden={index !== at}
            >
              {Math.abs(index - at) <= 1 && (
                <LoopVideo
                  sources={clip.sources}
                  poster={clip.poster}
                  width={clip.width}
                  height={clip.height}
                  label={entry.label}
                  playing={index === at}
                />
              )}
            </div>
          );
        })}

        <div className="gf-road-front">
          {places.map((entry, index) => (
            <div
              key={entry.id}
              className="gf-road-sign gf-panel"
              role="tabpanel"
              id={`${id}-${entry.id}`}
              aria-labelledby={`${id}-${entry.id}-tab`}
              hidden={index !== at}
            >
              <h3>{entry.name}</h3>
              <p>{entry.about}</p>
            </div>
          ))}

          <div className="gf-road-hud gf-panel">
            <p className="gf-road-distance">
              <Icon name="icon-flag" size={28} />
              <span ref={counter}>{metres(0)}</span>
            </p>
            <div className="gf-road-track" ref={track}>
              <Icon name="icon-paw-gold" size={34} />
              <div
                className="gf-road-places"
                role="tablist"
                aria-label="Places along the road"
                onKeyDown={keys}
                onFocus={() => setAlone(false)}
              >
                {places.map((entry, index) => (
                  <button
                    key={entry.id}
                    ref={(element) => {
                      tabs.current[index] = element;
                    }}
                    type="button"
                    role="tab"
                    id={`${id}-${entry.id}-tab`}
                    aria-controls={`${id}-${entry.id}`}
                    aria-selected={index === at}
                    tabIndex={index === at ? 0 : -1}
                    data-reached={index <= at || undefined}
                    onClick={() => choose(index)}
                  >
                    <i />
                    <span>{entry.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
