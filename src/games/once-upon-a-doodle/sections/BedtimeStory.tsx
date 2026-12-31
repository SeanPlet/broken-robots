import { useRef, useState, type CSSProperties } from "react";
import filmWebm from "../media/film/bedtime-story.webm";
import filmMp4 from "../media/film/bedtime-story.mp4";
import filmPoster from "../media/film/bedtime-story-poster.webp";
import { bedtimeLines, drawingsPerNight, nightLength } from "../data/facts.ts";
import { av1, h264 } from "../../../components/LoopVideo.tsx";
import { useEntrance } from "../../../platform/use-entrance.ts";
import { Bubble, Icon, Typed } from "../ui.tsx";
import { lamp, RoomLife } from "../room-life.tsx";
import "./bedtime-story.css";

/** Where this wall's lamp hangs, and the dust in its light. */
const room = lamp(0.05, 0.3);

/**
 * The premise, told by the game's own opening lines, then one whole night
 * recorded in the game, as large as the page allows. The film has no sound
 * and never plays by itself.
 */
export function BedtimeStory() {
  const { ref, ready, playing } = useEntrance<HTMLDivElement>();
  const film = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  let delay = 0;

  function start() {
    const video = film.current;
    if (!video) return;
    setStarted(true);
    video.controls = true;
    video.play().catch(() => undefined);
    video.focus();
  }

  return (
    <section
      id="story"
      className="doodle-section"
      data-surface="wall"
      style={room.style}
      aria-labelledby="story-heading"
    >
      <RoomLife life={room.life} />
      <div className="doodle-section-inner bedtime">
        <div className="bedtime-words">
          <p className="doodle-eyebrow">The bedtime story</p>
          <h2 id="story-heading" className="doodle-heading">
            Every picture in the book is{" "}
            <span className="doodle-underline">missing</span>.
          </h2>
          <p className="doodle-lede">
            It&rsquo;s bedtime. Dad has the book, the blanket is up to the chin,
            and the pictures are yours to draw. Whatever you draw goes into the
            story exactly as you drew it, and Dad has to read it that way.
          </p>
        </div>

        <div className="bedtime-talk">
          <div ref={ref} className="bedtime-lines" data-ready={ready}>
            {bedtimeLines.map((line, index) => {
              const start = delay;
              delay += 500 + line.text.length * 28;
              return (
                <Bubble
                  key={index}
                  speaker={line.speaker}
                  side={line.speaker === "dad" ? "left" : "right"}
                  className="bedtime-line"
                  style={{ animationDelay: `${start}ms` } as CSSProperties}
                >
                  <Typed
                    text={line.text}
                    delay={start + 250}
                    playing={playing}
                  />
                </Bubble>
              );
            })}
          </div>
          <p className="doodle-note bedtime-source">
            The first lines of the game, word for word.
          </p>
        </div>

        <figure className="bedtime-film">
          <div className="doodle-frame bedtime-film-frame">
            <video
              ref={film}
              preload="none"
              playsInline
              poster={filmPoster}
              width="1280"
              height="720"
              aria-label="One night of Once Upon a Doodle, recorded in the game, without sound"
            >
              <source src={filmWebm} type={av1} />
              <source src={filmMp4} type={h264} />
            </video>
            {/* The whole poster starts the film. The button inside it is only
                drawn, so its lift on hover never moves it from under the
                pointer. */}
            {!started && (
              <button
                type="button"
                className="bedtime-film-cover"
                onClick={start}
              >
                <span className="doodle-button" data-kind="leaf">
                  <Icon name="play" />
                  Watch one night
                </span>
              </button>
            )}
          </div>
          <figcaption>
            One night with <em>The Knight and the Green Dragon</em>:{" "}
            {drawingsPerNight} drawings, {nightLength} in the game, shortened to
            45 seconds. No sound. The drawings are the game&rsquo;s own sample
            doodles, drawn stroke by stroke on its canvas.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
