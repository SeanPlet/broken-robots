import { useEffect, useRef, type CSSProperties } from "react";
import { useMotion } from "../../platform/motion.tsx";
import "./room-life.css";

// What keeps the page's walls from standing still, as the game keeps its
// rooms alive (ui/components/room_life.gd): dust drifting up through warm
// light, sparks rising from a storybook, and lights that glow, each in its
// own time. The game's timings and colours; on a page, where a room shares
// the screen with words, the dust is a little larger and brighter, and some
// of it drifts about the whole wall. A handful of soft sprites, drawn only
// while they are on screen. With motion paused or turned down the lights
// stay on but hold still, and nothing drifts or rises.

type Rgb = readonly [number, number, number];
type Place = readonly [number, number];

export interface Life {
  /** A painting the places are measured on, covering the box as CSS's
      "cover" does, placed at this position (0 to 1, like object-position).
      Without one, places are fractions of the box and sizes CSS pixels. */
  painting?: { width: number; height: number; x: number; y: number };
  /** Warm lights with dust drifting up through them. */
  lights?: { at: Place; reach: number; motes?: number }[];
  /** Lights that glow and fade slowly, each in its own time. */
  glows?: { at: Place; reach: number; colour: Rgb; strength: number }[];
  /** Where sparks rise, as from the pages of a storybook: as the game
      has them, or "high", rising further and a little more often, where
      the room fills a whole screen and its light is bright. */
  sparks?: { at: Place; width: number; height: number; high?: boolean };
  /** Specks of dust drifting up anywhere in the box, away from the lights. */
  dust?: number;
}

/** room_life.gd's colours. */
const MOTE: Rgb = [1, 0.88, 0.62];
const SPARK: Rgb = [1, 0.9, 0.55];
const SPARK_DOT: Rgb = [1, 0.92, 0.6];
const SPARK_SIZE = 1.4;
/** How far a "high" spark rises, in the painting's pixels. */
const HIGH_RISE = 120;
/** The game's motes are made for a whole screen of one room; on a page,
    where the room is smaller and shares the screen with words, they are a
    little larger and brighter. */
const MOTE_SIZE = 2.6;
const MOTE_STRENGTH = 0.75;
const DUST_STRENGTH = 0.6;

interface Mote {
  /** The light it floats in, or -1 for dust anywhere in the box. */
  light: number;
  age: number;
  life: number;
  rise: number;
  sway: number;
  size: number;
  from: { x: number; y: number };
}

interface Spark {
  age: number;
  life: number;
  turn: number;
  from: { x: number; y: number };
}

/** The decorative layer itself: a canvas filling its positioned parent. */
export function RoomLife({ life }: { life: Life }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  // A section's scene never changes; only the motion switch does.
  const scene = useRef(life);
  const { still } = useMotion();

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const room = new Room(element, scene.current);
    room.still = still;
    return () => room.stop();
  }, [still]);

  return <canvas ref={canvas} className="room-life" aria-hidden="true" />;
}

/**
 * Where a wall's warm lamp hangs, as fractions of the section: the section's
 * painted light (theme.css), the dust drifting up through it, and a little
 * more dust about the rest of the wall.
 */
export function lamp(x: number, y: number, reach = 340) {
  return {
    style: {
      "--light-x": `${x * 100}%`,
      "--light-y": `${y * 100}%`,
    } as CSSProperties,
    life: {
      lights: [{ at: [x, y] as const, reach, motes: 10 }],
      dust: 16,
    } satisfies Life,
  };
}

// -------------------------------------------------------------- the room

const rooms = new Set<Room>();
let frame = 0;
let last = 0;

function tick(now: number) {
  const delta = Math.min(0.1, (now - last) / 1000 || 0);
  last = now;
  for (const room of rooms) room.step(delta);
  frame = rooms.size ? requestAnimationFrame(tick) : 0;
}

function wake(room: Room) {
  rooms.add(room);
  if (!frame) {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
}

class Room {
  still = false;
  private context: CanvasRenderingContext2D | null;
  private width = 0;
  private height = 0;
  private shown = false;
  private time = Math.random() * 100;
  private motes: Mote[] = [];
  private sparks: Spark[] = [];
  private nextSpark = 1.5;
  private glowTimes: { phase: number; speed: number }[];
  private watchers: (IntersectionObserver | ResizeObserver)[] = [];
  private element: HTMLCanvasElement;
  private life: Life;

  constructor(element: HTMLCanvasElement, life: Life) {
    this.element = element;
    this.life = life;
    this.context = element.getContext("2d");
    this.glowTimes = (life.glows ?? []).map(() => ({
      phase: Math.random() * 50,
      speed: 0.8 + Math.random() * 0.4,
    }));
    (life.lights ?? []).forEach((light, index) => {
      for (let count = 0; count < (light.motes ?? 8); count++) {
        const mote = { light: index } as Mote;
        this.float(mote, Math.random());
        this.motes.push(mote);
      }
    });
    for (let count = 0; count < (life.dust ?? 0); count++) {
      const mote = { light: -1 } as Mote;
      this.float(mote, Math.random());
      this.motes.push(mote);
    }
    const sizes = new ResizeObserver(() => this.fit());
    sizes.observe(element);
    const sight = new IntersectionObserver(
      ([entry]) => {
        this.shown = entry.isIntersecting;
        this.fit();
      },
      { rootMargin: "120px 0px" },
    );
    sight.observe(element);
    this.watchers = [sizes, sight];
  }

  stop() {
    for (const watcher of this.watchers) watcher.disconnect();
    rooms.delete(this);
  }

  /** Sizes the canvas while it is on screen, and lets it go when it is not. */
  private fit() {
    const box = this.element.getBoundingClientRect();
    this.width = box.width;
    this.height = box.height;
    if (!this.shown) {
      this.element.width = 0;
      this.element.height = 0;
      rooms.delete(this);
      return;
    }
    // Soft lights need no more than this many pixels.
    let ratio = Math.min(window.devicePixelRatio || 1, 2);
    const most = 5_000_000;
    if (this.width * this.height * ratio * ratio > most)
      ratio = Math.sqrt(most / (this.width * this.height));
    this.element.width = Math.round(this.width * ratio);
    this.element.height = Math.round(this.height * ratio);
    this.context?.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (this.still) this.draw();
    else wake(this);
  }

  step(delta: number) {
    if (this.still || !this.shown) {
      rooms.delete(this);
      return;
    }
    this.time += delta;
    for (const mote of this.motes) {
      mote.age += delta;
      if (mote.age >= mote.life) this.float(mote, 0);
    }
    this.spark(delta);
    this.draw();
  }

  /** From the painting's pixels (or the box's fractions) to the box's. */
  private space() {
    const painting = this.life.painting;
    if (!painting) return { scale: 1, x: 0, y: 0, fractions: true };
    const scale = Math.max(
      this.width / painting.width,
      this.height / painting.height,
    );
    return {
      scale,
      x: (this.width - painting.width * scale) * painting.x,
      y: (this.height - painting.height * scale) * painting.y,
      fractions: false,
    };
  }

  private place(at: Place) {
    const space = this.space();
    return space.fractions
      ? { x: at[0] * this.width, y: at[1] * this.height, scale: 1 }
      : {
          x: space.x + at[0] * space.scale,
          y: space.y + at[1] * space.scale,
          scale: space.scale,
        };
  }

  private draw() {
    const context = this.context;
    if (!context || !this.element.width) return;
    context.clearRect(0, 0, this.width, this.height);
    context.globalCompositeOperation = "lighter";
    (this.life.glows ?? []).forEach((glow, index) => {
      const { phase, speed } = this.glowTimes[index];
      const x = (this.still ? 0 : this.time) * speed + phase;
      const level = 0.8 + 0.2 * Math.sin(x * 0.9);
      const at = this.place(glow.at);
      soft(
        context,
        glow.colour,
        at.x,
        at.y,
        glow.reach * at.scale,
        1,
        glow.strength * level,
      );
    });
    if (this.still) return;
    for (const mote of this.motes) {
      // Dust is placed by fractions of the box, and is fainter than the
      // dust in a light.
      const dust = mote.light < 0;
      const home = dust
        ? { x: 0, y: 0, scale: 1 }
        : this.place(this.life.lights![mote.light].at);
      const fromX = dust ? mote.from.x * this.width : mote.from.x;
      const fromY = dust ? mote.from.y * this.height : mote.from.y;
      const t = mote.age / mote.life;
      const x =
        home.x + (fromX + Math.sin(mote.age * mote.sway) * 10) * home.scale;
      const y = home.y + (fromY - mote.rise * mote.age) * home.scale;
      const radius = mote.size * home.scale * MOTE_SIZE;
      const strength = dust ? DUST_STRENGTH : MOTE_STRENGTH;
      soft(context, MOTE, x, y, radius, 1, Math.sin(Math.PI * t) * strength);
    }
    for (const spark of this.sparks) {
      const area = this.life.sparks!;
      const home = this.place(area.at);
      const t = spark.age / spark.life;
      const rise = area.high ? HIGH_RISE : 24;
      const sway = area.high ? 9 : 4;
      const x =
        home.x + (spark.from.x + Math.sin(spark.age * 2) * sway) * home.scale;
      const y = home.y + (spark.from.y - rise * t) * home.scale;
      const alpha = Math.sin(Math.PI * Math.min(1, t)) * 0.9;
      context.save();
      context.translate(x, y);
      context.rotate(spark.turn + spark.age * 0.8);
      // A cross of two thin rays and a dot in the middle.
      for (const turn of [0, Math.PI / 2]) {
        context.save();
        context.rotate(turn);
        soft(context, SPARK, 0, 0, 14 * home.scale * SPARK_SIZE, 0.09, alpha);
        context.restore();
      }
      soft(context, SPARK_DOT, 0, 0, 5.8 * home.scale * SPARK_SIZE, 1, alpha);
      context.restore();
    }
  }

  /** Starts a speck of dust somewhere low in the light; `done` is how much
      of its life it has already had, so they do not all start together. */
  private float(mote: Mote, done: number) {
    mote.life = 6 + Math.random() * 4;
    mote.age = mote.life * done;
    mote.rise = 9 + Math.random() * 7;
    mote.sway = 0.5 + Math.random() * 0.6;
    mote.size = 2.5 + Math.random() * 2.5;
    if (mote.light < 0) {
      mote.from = { x: Math.random(), y: 0.05 + Math.random() * 0.95 };
      return;
    }
    const reach = this.life.lights![mote.light].reach;
    mote.from = {
      x: (Math.random() - 0.5) * 0.9 * reach,
      y: Math.random() * 0.35 * reach,
    };
  }

  private spark(delta: number) {
    for (const spark of this.sparks) spark.age += delta;
    this.sparks = this.sparks.filter((spark) => spark.age < spark.life);
    const area = this.life.sparks;
    if (!area) return;
    this.nextSpark -= delta;
    const high = area.high ? 2 : 1;
    if (this.nextSpark > 0 || this.sparks.length >= 4 * high) return;
    this.nextSpark = (0.9 + Math.random() * 1.7) / high;
    this.sparks.push({
      age: 0,
      life: (1.2 + Math.random() * 0.8) * (area.high ? 1.8 : 1),
      turn: Math.random() * Math.PI,
      from: {
        x: Math.random() * area.width,
        y: Math.random() * area.height,
      },
    });
  }
}

// ------------------------------------------------------------ the sprite

const sprites = new Map<string, HTMLCanvasElement>();

/** room_life.gd's soft(): a round light that fades to nothing at its edge,
    in one colour. */
function sprite(colour: Rgb) {
  const key = colour.join();
  let found = sprites.get(key);
  if (!found) {
    found = document.createElement("canvas");
    found.width = found.height = 64;
    const context = found.getContext("2d")!;
    const [r, g, b] = colour.map((part) => Math.round(part * 255));
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, `rgb(${r} ${g} ${b} / 1)`);
    gradient.addColorStop(0.3, `rgb(${r} ${g} ${b} / 0.42)`);
    gradient.addColorStop(1, `rgb(${r} ${g} ${b} / 0)`);
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
    sprites.set(key, found);
  }
  return found;
}

/** Draws the soft light at (x, y), `radius` across, squashed to `tall` of
    its height (thin rays), at `alpha`. */
function soft(
  context: CanvasRenderingContext2D,
  colour: Rgb,
  x: number,
  y: number,
  radius: number,
  tall: number,
  alpha: number,
) {
  if (alpha <= 0.004 || radius <= 0) return;
  context.globalAlpha = Math.min(1, alpha);
  context.drawImage(
    sprite(colour),
    x - radius,
    y - radius * tall,
    radius * 2,
    radius * 2 * tall,
  );
  context.globalAlpha = 1;
}
