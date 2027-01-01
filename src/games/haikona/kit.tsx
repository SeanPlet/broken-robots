import type { ReactNode } from "react";

// Small pieces of the game's look, shared by the sections.

/** A section's heading and the sentence under it. */
export function Heading({
  id,
  title,
  children,
}: {
  id: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="hk-heading">
      <h2 id={id}>{title}</h2>
      {children && <p>{children}</p>}
    </header>
  );
}

/**
 * The rim of the big round table, over the end of the section before it: the
 * game's dark outline round this section's colour.
 */
export function Rim({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      className="hk-rim"
      viewBox="0 0 1440 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      data-flip={flip || undefined}
    >
      <path d="M-10 101V74Q560 -18 1450 46V101Z" />
      <path
        d="M-10 74Q560 -18 1450 46"
        fill="none"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

const cardFiles = import.meta.glob<string>("./media/cards/*.webp", {
  eager: true,
  import: "default",
});

/** One of the game's cards, by its picture's name. */
export function CardPicture({
  name,
  alt = "",
  className = "",
}: {
  name: string;
  alt?: string;
  className?: string;
}) {
  const src = cardFiles[`./media/cards/${name}.webp`];
  if (!src) throw new Error(`Haikona! has no card called ${name}`);
  return (
    <img
      className={`hk-card ${className}`}
      src={src}
      alt={alt}
      width="250"
      height="350"
      loading="lazy"
      decoding="async"
      draggable={false}
    />
  );
}

const animalFiles = import.meta.glob<string>("./media/animals/*.webp", {
  eager: true,
  import: "default",
});

/** Where that picture is. */
export const animalFile = (animal: string, outfit = 0) =>
  animalFiles[`./media/animals/${animal}-${outfit}.webp`]!;

/** An animal as it is (0) or in one of its outfits. */
export function AnimalPicture({
  animal,
  outfit = 0,
  className = "",
  alt = "",
  ready = false,
}: {
  animal: string;
  outfit?: number;
  className?: string;
  alt?: string;
  /** It is there already: draw it at once. */
  ready?: boolean;
}) {
  return (
    <img
      className={`hk-animal ${className}`}
      src={animalFile(animal, outfit)}
      alt={alt}
      width="480"
      height="651"
      loading="lazy"
      decoding={ready ? "sync" : "async"}
      draggable={false}
    />
  );
}

const loops = import.meta.glob<string>("./media/loops/*.{webm,mp4,webp}", {
  eager: true,
  import: "default",
});

/** A recorded loop by name, for LoopVideo. */
export function loop(name: string) {
  return {
    sources: [
      {
        src: loops[`./media/loops/${name}.webm`],
        type: 'video/webm; codecs="av01.0.08M.08"',
      },
      {
        src: loops[`./media/loops/${name}.mp4`],
        type: 'video/mp4; codecs="avc1.640028"',
      },
    ],
    poster: loops[`./media/loops/${name}.webp`],
    width: 960,
    height: 540,
  };
}
