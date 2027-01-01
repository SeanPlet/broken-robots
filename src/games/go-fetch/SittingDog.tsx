import { useState, type CSSProperties } from "react";
import { h264, av1, LoopVideo } from "../../components/LoopVideo.tsx";
import type { Picture } from "../../components/use-picture-swap.ts";
import type { DogId } from "./data/facts.ts";
import places from "./data/sitting-dogs.json";
import heart from "./assets/icons/icon-heart.webp";
import "./sitting-dog.css";

// A dog from the game, sitting in the yard: it breathes, wags, blinks and
// looks about in a loop recorded in the game (see scripts/media/go-fetch).
// The loop has the yard behind it, so it is only for that picture.

const files = import.meta.glob<string>("./media/dogs/*.{webp,webm,mp4}", {
  eager: true,
  import: "default",
});
const file = (name: string) => files[`./media/dogs/${name}`];

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** The yard's picture, which every box below is measured in. */
const yard = { width: 1920, height: 1080 };
/** The dog as it sits, and the part of the yard its loop shows. */
const placeOf = (id: DogId) =>
  (places as Record<DogId, { dog: Box; loop: Box }>)[id];

/** Where one box is inside another, for CSS. */
const within = (box: Box, outer: Box): CSSProperties => ({
  left: `${((box.left - outer.left) / outer.width) * 100}%`,
  top: `${((box.top - outer.top) / outer.height) * 100}%`,
  width: `${(box.width / outer.width) * 100}%`,
  height: `${(box.height / outer.height) * 100}%`,
});

/** Its picture, until the loop plays. */
export function dogPicture(id: DogId, sizes: string): Picture {
  const { dog } = placeOf(id);
  const wide = (height: number) =>
    `${Math.round((height * dog.width) / dog.height)}w`;
  return {
    src: file(`${id}-640.webp`)!,
    srcSet: `${file(`${id}-320.webp`)} ${wide(320)}, ${file(`${id}-640.webp`)} ${wide(640)}`,
    sizes,
  };
}

/**
 * The dog. It is a button: anybody can stroke it, with a keyboard too. Its
 * picture shows until the loop plays, and stays for reduced motion.
 */
export function SittingDog({
  id,
  name,
  className = "",
  sizes,
  eager = false,
  ready = false,
}: {
  id: DogId;
  /** What it is called, for the button. */
  name: string;
  className?: string;
  sizes: string;
  /** For the first screen: the picture loads with the page. */
  eager?: boolean;
  /** Its picture is there already: draw it at once. */
  ready?: boolean;
}) {
  const { dog, loop } = placeOf(id);
  const [playing, setPlaying] = useState(false);
  const [hearts, setHearts] = useState<{ key: number; x: number }[]>([]);

  function stroke() {
    const key = performance.now();
    setHearts((list) => [
      ...list.slice(-8),
      { key, x: Math.random() * 40 - 20 },
      { key: key + 0.1, x: Math.random() * 60 - 30 },
    ]);
  }

  return (
    <button
      type="button"
      className={`sitting-dog ${className}`}
      style={within(dog, { left: 0, top: 0, ...yard })}
      aria-label={`Stroke ${name}`}
      onClick={stroke}
    >
      <img
        {...dogPicture(id, sizes)}
        width={dog.width}
        height={dog.height}
        alt=""
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding={ready ? "sync" : "async"}
        draggable={false}
      />
      <span
        className="sitting-dog-loop"
        style={within(loop, dog)}
        data-playing={playing || undefined}
      >
        <LoopVideo
          sources={[
            { src: file(`${id}.webm`), type: av1 },
            { src: file(`${id}.mp4`), type: h264 },
          ]}
          width={loop.width}
          height={loop.height}
          onPlaying={() => setPlaying(true)}
        />
      </span>
      <span className="sitting-dog-hearts" aria-hidden="true">
        {hearts.map((item) => (
          <img
            key={item.key}
            src={heart}
            alt=""
            width="40"
            height="40"
            style={{ "--x": `${item.x}%` } as CSSProperties}
            onAnimationEnd={() =>
              setHearts((list) => list.filter((entry) => entry !== item))
            }
          />
        ))}
      </span>
    </button>
  );
}
