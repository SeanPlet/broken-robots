import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { prefersSavedData, useMotion } from "../../platform/motion.tsx";
import { useInView } from "../../platform/use-in-view.ts";
import undo from "./assets/icons/undo.webp";
import redo from "./assets/icons/redo.webp";
import clear from "./assets/icons/clear.webp";
import close from "./assets/icons/close.webp";
import left from "./assets/icons/left.webp";
import right from "./assets/icons/right.webp";
import play from "./assets/icons/play.webp";
import pause from "./assets/icons/pause.webp";
import done from "./assets/icons/done.webp";
import books from "./assets/icons/books.webp";
import stickers from "./assets/icons/stickers.webp";
import share from "./assets/icons/share.webp";
import folder from "./assets/icons/folder.webp";
import next from "./assets/icons/next.webp";
import previous from "./assets/icons/previous.webp";
import home from "./assets/icons/home.webp";

// Small pieces of the game's interface, shared by the sections.

const icons = {
  undo,
  redo,
  clear,
  close,
  left,
  right,
  play,
  pause,
  done,
  books,
  stickers,
  share,
  folder,
  next,
  previous,
  home,
};
export type IconName = keyof typeof icons;

/** One of the game's chalk icons, tinted with the text colour. */
export function Icon({
  name,
  className = "",
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <span
      className={`doodle-icon ${className}`}
      style={{ "--icon": `url(${icons[name]})` } as CSSProperties}
      aria-hidden="true"
    />
  );
}

export type Speaker = "dad" | "child";
const speakerName: Record<Speaker, string> = { dad: "Dad", child: "Child" };

// Each face is made at every size a screen draws it at (import-assets.mjs),
// so the browser takes the one that fits and never shrinks a big one, which
// blurs it. `sizes` is the picture inside the face's 3px ring (theme.css).
const faceFiles = import.meta.glob<string>(
  "./assets/characters/*-face-*.webp",
  {
    eager: true,
    import: "default",
  },
);
function faceSizes(speaker: Speaker) {
  return Object.entries(faceFiles)
    .flatMap(([file, url]) => {
      const width = file.match(new RegExp(`/${speaker}-face-(\\d+)\\.webp$`));
      return width ? [{ width: Number(width[1]), url }] : [];
    })
    .sort((a, b) => a.width - b.width);
}
const speakerFace = {
  dad: faceSizes("dad"),
  child: faceSizes("child"),
} satisfies Record<Speaker, { width: number; url: string }[]>;
const faceSizesAttribute =
  "(max-width: 40rem) calc(3rem - 6px), calc(4rem - 6px)";

/**
 * A line of dialogue in the game's speech bubble, named as the game names it,
 * with the speaker's face beside it on its side. The name says who speaks, so
 * the face is decoration.
 */
export function Bubble({
  speaker,
  side = "left",
  children,
  className = "",
  style,
}: {
  speaker: Speaker;
  side?: "left" | "right";
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <p className={`doodle-bubble ${className}`} data-side={side} style={style}>
      <img
        className="doodle-bubble-face"
        src={speakerFace[speaker][0].url}
        srcSet={speakerFace[speaker]
          .map(({ width, url }) => `${url} ${width}w`)
          .join(", ")}
        sizes={faceSizesAttribute}
        alt=""
        width="58"
        height="58"
        loading="lazy"
        decoding="async"
      />
      <span className="doodle-bubble-speaker">{speakerName[speaker]}</span>
      {children}
    </p>
  );
}

/**
 * Types a line out letter by letter, as the game does, once it is on screen.
 * The whole line is always in the page for search engines and assistive
 * technology; only a decorative copy is typed. With motion off it is still.
 */
export function Typed({
  text,
  delay = 0,
  playing,
}: {
  text: string;
  delay?: number;
  playing: boolean;
}) {
  return (
    <span className="doodle-typed" data-playing={playing}>
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true">
        {[...text].map((letter, index) => (
          <span
            key={index}
            style={{ "--t": `${delay + index * 28}ms` } as CSSProperties}
          >
            {letter}
          </span>
        ))}
      </span>
    </span>
  );
}

/**
 * Whether a section's entrance should play: false until the page is live in
 * a browser that allows motion, then true once the section is in view. Until
 * then everything shows in its final state (as it does without JavaScript).
 */
export function useEntrance<T extends Element>(
  rootMargin = "0px 0px -15% 0px",
) {
  const { still } = useMotion();
  const [ready, setReady] = useState(false);
  const [ref, inView] = useInView<T>({ rootMargin, once: true });
  useEffect(() => {
    setReady(!still);
  }, [still]);
  return { ref, ready, playing: ready && inView };
}

export interface VideoSource {
  src: string;
  type: string;
}

/**
 * Muted, looping game footage that plays only while it is on screen and
 * motion is allowed, and loads nothing until it is first needed.
 */
export function LoopVideo({
  sources,
  poster,
  label,
  className = "",
  width,
  height,
  eager = false,
}: {
  sources: VideoSource[];
  poster: string;
  label: string;
  className?: string;
  width: number;
  height: number;
  eager?: boolean;
}) {
  const { still } = useMotion();
  const video = useRef<HTMLVideoElement>(null);
  const [frame, inView] = useInView<HTMLDivElement>({
    rootMargin: "200px 0px",
  });
  const [wanted, setWanted] = useState(false);

  useEffect(() => {
    if (inView && !prefersSavedData()) setWanted(true);
  }, [inView]);

  useEffect(() => {
    const element = video.current;
    if (!element || !wanted) return;
    element.muted = true;
    if (inView && !still) element.play().catch(() => undefined);
    else element.pause();
  }, [wanted, inView, still]);

  return (
    <div ref={frame} className={`doodle-loop ${className}`}>
      <video
        ref={video}
        muted
        loop
        playsInline
        preload={eager || wanted ? "auto" : "none"}
        poster={poster}
        width={width}
        height={height}
        aria-label={label}
        disablePictureInPicture
      >
        {(eager || wanted) &&
          sources.map((source) => (
            <source key={source.src} src={source.src} type={source.type} />
          ))}
      </video>
    </div>
  );
}

export const av1 = 'video/webm; codecs="av01.0.08M.08"';
export const h264 = 'video/mp4; codecs="avc1.640028"';

/** A responsive picture from the encoder's width variants. */
export function Shot({
  small,
  large,
  smallWidth,
  largeWidth,
  ratio,
  alt,
  sizes,
  className,
  eager = false,
}: {
  small: string;
  large: string;
  smallWidth: number;
  largeWidth: number;
  ratio: number;
  alt: string;
  sizes: string;
  className?: string;
  eager?: boolean;
}) {
  return (
    <img
      className={className}
      src={large}
      srcSet={`${small} ${smallWidth}w, ${large} ${largeWidth}w`}
      sizes={sizes}
      width={largeWidth}
      height={Math.round(largeWidth / ratio)}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}
