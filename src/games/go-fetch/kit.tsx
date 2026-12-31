import type { CSSProperties, ReactNode } from "react";

// Small pieces of the game's interface, shared by the sections.

const files = import.meta.glob<string>("./assets/icons/*.webp", {
  eager: true,
  import: "default",
});

/** One of the game's own icons, by its file name ("icon-biscuit"). */
export function Icon({
  name,
  size = 32,
  className = "",
  alt = "",
}: {
  name: string;
  size?: number;
  className?: string;
  alt?: string;
}) {
  const src = files[`./assets/icons/${name}.webp`];
  if (!src) throw new Error(`Go Fetch! has no icon called ${name}`);
  return (
    <img
      className={`gf-icon ${className}`}
      src={src}
      alt={alt}
      width={size}
      height={size}
      style={{ width: `${size / 16}rem` }}
      loading="lazy"
      decoding="async"
    />
  );
}

/** A section's heading and the sentence under it. */
export function Heading({
  id,
  title,
  children,
  className = "",
}: {
  id: string;
  title: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={`gf-heading ${className}`}>
      <h2 id={id}>{title}</h2>
      {children && <p>{children}</p>}
    </header>
  );
}

/** A rolling hill in a section's colour, over the end of the one before it. */
export function Hill({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      className="gf-hill"
      viewBox="0 0 1440 90"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={flip ? ({ transform: "scaleX(-1)" } as CSSProperties) : undefined}
    >
      <path d="M0 90V52C160 14 330 4 520 22C760 45 860 78 1080 62C1230 51 1350 24 1440 10V90Z" />
    </svg>
  );
}

const loops = import.meta.glob<string>("./media/loops/*.{webm,mp4,webp}", {
  eager: true,
  import: "default",
});

/** A recorded loop by name, for LoopVideo. */
export function loop(name: string, width: 960 | 1280 = 960) {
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
    poster: loops[`./media/loops/${name}-${width}.webp`],
    small: loops[`./media/loops/${name}-640.webp`],
    width,
    height: (width * 9) / 16,
  };
}
