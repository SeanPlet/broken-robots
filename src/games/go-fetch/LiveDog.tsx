import { useEffect, useRef, useState, type CSSProperties } from "react";
import { prefersSavedData, useMotion } from "../../platform/motion.tsx";
import { useInView } from "../../platform/use-in-view.ts";
import type { DogId } from "./data/facts.ts";
import manifests from "./data/live-dogs.json";
import heart from "./assets/icons/icon-heart.webp";
import "./live-dog.css";

// A dog from the game who looks at you. The game posed every dog on nothing,
// moving only its head, or only its tail, or only its eyes (see
// scripts/media/go-fetch/encode.mjs), so the page can put any look, wag and
// smile together, the way the game does on its home screen.

const pictures = import.meta.glob<string>("./media/dogs/*.webp", {
  eager: true,
  import: "default",
});
const picture = (name: string) => pictures[`./media/dogs/${name}.webp`];

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}
interface Manifest {
  picture: number[];
  /** Where the sitting dog is in the 1920 × 1080 picture. */
  whole: Box;
  /** The line an ear and the tail share, where their boxes overlap. */
  split: number | null;
  cols: number;
  rows: number;
  base: number[];
  head: { box: Box; spots: number[][] };
  tail: { box: Box; spots: number[][] };
  eyes: { box: Box; spot: number[] }[];
}

export const manifestOf = (id: DogId) =>
  (manifests as unknown as Record<DogId, Manifest>)[id];

/** Where a dog sits in the yard's 16:9 picture, in per cent. */
export function placeInYard(id: DogId): CSSProperties {
  const { whole, picture: size } = manifestOf(id);
  return {
    left: `${(whole.left / size[0]) * 100}%`,
    top: `${(whole.top / size[1]) * 100}%`,
    width: `${(whole.width / size[0]) * 100}%`,
  };
}

const sheets = new Map<DogId, Promise<HTMLImageElement>>();
function loadSheet(id: DogId) {
  let sheet = sheets.get(id);
  if (!sheet) {
    const image = new Image();
    image.src = picture(`${id}-sheet`);
    sheet = image.decode().then(() => image);
    sheet.catch(() => sheets.delete(id));
    sheets.set(id, sheet);
  }
  return sheet;
}

/** Something on the page the dog should watch instead of the pointer. */
export type Watch = { current: { x: number; y: number } | null };

/**
 * The dog. It watches the pointer (or `watch`), looks about when nothing is
 * happening, wags, and closes its eyes when it is stroked. It is a button:
 * anybody can stroke it, with a keyboard too. Paused or reduced motion leaves
 * the picture of the dog, who still enjoys being stroked.
 */
export function LiveDog({
  id,
  name,
  className = "",
  style,
  sizes,
  watch,
  eager = false,
  onStroke,
}: {
  id: DogId;
  /** What it is called, for the button. */
  name: string;
  className?: string;
  style?: CSSProperties;
  sizes: string;
  watch?: Watch;
  eager?: boolean;
  onStroke?: () => void;
}) {
  const { still } = useMotion();
  const manifest = manifestOf(id);
  const [frame, inView] = useInView<HTMLButtonElement>({
    rootMargin: "120px 0px",
  });
  const canvas = useRef<HTMLCanvasElement>(null);
  const happyUntil = useRef(0);
  const [live, setLive] = useState(false);
  const [hearts, setHearts] = useState<{ key: number; x: number }[]>([]);

  useEffect(() => {
    if (!inView || still || prefersSavedData()) return;
    const surface = canvas.current;
    const context = surface?.getContext("2d");
    const button = frame.current;
    if (!surface || !context || !button) return;
    let request = 0;
    let stopped = false;

    // Where it looks: -1 is the viewer's left, or up; 1 is right, or down.
    const look = { x: 0.1, y: 0 };
    const goal = { x: 0.1, y: 0 };
    let pointer: { x: number; y: number; at: number } | null = null;
    let nextGlance = 0;
    let nextBlink = 1500;
    let blinkUntil = 0;
    let wag = 0;
    let drawn = "";
    let last = 0;

    function move(event: PointerEvent) {
      pointer = { x: event.clientX, y: event.clientY, at: performance.now() };
    }

    loadSheet(id)
      .then((sheet) => {
        if (stopped) return;
        const { whole, head, tail, eyes, cols, rows, base, split } = manifest;
        const scale = base[2] / whole.width;
        surface.width = base[2];
        surface.height = base[3];

        /** Draws the part of a tile that lies between two lines and sides. */
        const tile = (
          spot: number[],
          box: Box,
          part?: {
            top?: number;
            bottom?: number;
            left?: number;
            right?: number;
          },
        ) => {
          const left = Math.max(box.left, part?.left ?? 0);
          const top = Math.max(box.top, part?.top ?? 0);
          const right = Math.min(box.left + box.width, part?.right ?? 1e4);
          const bottom = Math.min(box.top + box.height, part?.bottom ?? 1e4);
          if (right <= left || bottom <= top) return;
          const fx = spot[2] / box.width;
          const fy = spot[3] / box.height;
          const x = (left - whole.left) * scale;
          const y = (top - whole.top) * scale;
          const width = (right - left) * scale;
          const height = (bottom - top) * scale;
          context.clearRect(x, y, width, height);
          context.drawImage(
            sheet,
            spot[0] + (left - box.left) * fx,
            spot[1] + (top - box.top) * fy,
            (right - left) * fx,
            (bottom - top) * fy,
            x,
            y,
            width,
            height,
          );
        };

        const draw = (now: number) => {
          request = requestAnimationFrame(draw);
          const seconds = Math.min(0.05, (now - last) / 1000 || 0);
          last = now;
          const box = button.getBoundingClientRect();
          const face = {
            x:
              box.left +
              ((head.box.left + head.box.width / 2 - whole.left) /
                whole.width) *
                box.width,
            y:
              box.top +
              ((head.box.top + head.box.height * 0.55 - whole.top) /
                whole.height) *
                box.height,
          };
          const target =
            watch?.current ??
            (pointer && now - pointer.at < 4000 ? pointer : null);
          if (target) {
            const reach = Math.max(260, window.innerWidth * 0.32);
            goal.x = Math.max(-1, Math.min(1, (target.x - face.x) / reach));
            goal.y = Math.max(
              -1,
              Math.min(1, (target.y - face.y) / (reach * 0.8)),
            );
            nextGlance = now + 1500;
          } else if (now > nextGlance) {
            // Nothing going on: look about, mostly back at you.
            const about = Math.random() < 0.45;
            goal.x = about ? Math.random() * 1.6 - 0.8 : 0.08;
            goal.y = about ? Math.random() * 0.9 - 0.45 : 0;
            nextGlance = now + 1300 + Math.random() * 2600;
          }
          const ease = 1 - Math.exp(-seconds * 7);
          look.x += (goal.x - look.x) * ease;
          look.y += (goal.y - look.y) * ease;

          const happy = now < happyUntil.current;
          if (now > nextBlink) {
            blinkUntil = now + 120;
            nextBlink = now + 2200 + Math.random() * 3800;
          }
          const excited = happy || watch?.current;
          wag = (wag + seconds * (excited ? 2.6 : 1.15)) % 1;

          // The first column looks to the viewer's right.
          const col = Math.round(((1 - look.x) / 2) * (cols - 1));
          const row = Math.round(((look.y + 1) / 2) * (rows - 1));
          const facing = row * cols + col;
          const step = Math.floor(wag * tail.spots.length);
          const shut = happy || now < blinkUntil;
          const state = `${facing}:${step}:${shut}`;
          if (state === drawn) return;
          if (!drawn) {
            tile(base, whole);
            setLive(true);
          }
          drawn = state;
          if (split === null) {
            tile(head.spots[facing], head.box);
            tile(tail.spots[step], tail.box);
          } else {
            const edge = head.box.left + head.box.width;
            tile(head.spots[facing], head.box, { bottom: split });
            tile(head.spots[facing], head.box, {
              top: split,
              right: tail.box.left,
            });
            tile(tail.spots[step], tail.box, { top: split });
            tile(tail.spots[step], tail.box, { bottom: split, left: edge });
          }
          if (shut) tile(eyes[facing].spot, eyes[facing].box);
        };
        request = requestAnimationFrame(draw);
      })
      // The picture of the dog stays where it is.
      .catch(() => undefined);

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    return () => {
      stopped = true;
      cancelAnimationFrame(request);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
    };
  }, [id, inView, still, manifest, watch, frame]);

  // Another dog has sat down: its own picture shows until it is ready.
  useEffect(() => setLive(false), [id, still]);

  function stroke() {
    happyUntil.current = performance.now() + 1500;
    const key = performance.now();
    setHearts((list) => [
      ...list.slice(-8),
      { key, x: Math.random() * 40 - 20 },
      { key: key + 0.1, x: Math.random() * 60 - 30 },
    ]);
    onStroke?.();
  }

  const { whole } = manifest;
  return (
    <button
      ref={frame}
      type="button"
      className={`live-dog ${className}`}
      style={{ aspectRatio: `${whole.width} / ${whole.height}`, ...style }}
      aria-label={`Stroke ${name}`}
      onClick={stroke}
    >
      <img
        src={picture(`${id}-640`)}
        srcSet={`${picture(`${id}-320`)} ${Math.round((320 * whole.width) / whole.height)}w, ${picture(`${id}-640`)} ${Math.round((640 * whole.width) / whole.height)}w`}
        sizes={sizes}
        width={whole.width}
        height={whole.height}
        alt=""
        data-hidden={live || undefined}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
        draggable={false}
      />
      <canvas ref={canvas} data-live={live || undefined} aria-hidden="true" />
      <span className="live-dog-hearts" aria-hidden="true">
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
