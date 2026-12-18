// The game's paint (core/drawing/doodle_brush.gd): crayon too, laid on evenly
// in slanted strokes. One square tile repeats across the page; it depends on
// nothing but the place and the colour, so painting the same spot twice
// changes nothing. Every colour has its streaks in other places, so that two
// areas side by side do not look like one.

export const TILE = 256;
/** Noise is drawn out this many times longer than it is tall. */
const LONG = 8;
/** How thin and how thick the wax gets. */
const THINNEST = 0.66;
const THICKEST = 1.0;

let streaks: Uint8Array | null = null;

/** The tile's wax, 0 to 255, one byte per pixel, the same on every visit. */
export function paintStreaks() {
  if (streaks) return streaks;
  const columns = TILE / LONG;
  const source = noise(columns, TILE, 412);
  const out = new Uint8Array(TILE * TILE);
  for (let y = 0; y < TILE; y++)
    for (let x = 0; x < TILE; x++) {
      const along = x / LONG;
      const from = Math.floor(along);
      // Slanted row by row; neither leaves a seam between tiles.
      const row = ((y + x) % TILE) * columns;
      const wax =
        source[row + from] +
        (source[row + ((from + 1) % columns)] - source[row + from]) *
          (along - from);
      out[y * TILE + x] = Math.round(
        255 * (THINNEST + (THICKEST - THINNEST) * smoothstep(0.1, 0.62, wax)),
      );
    }
  streaks = out;
  return out;
}

/** The tile in one colour, as RGBA pixels. */
export function paintTile(hex: string) {
  const wax = paintStreaks();
  const [red, green, blue] = [1, 3, 5].map((at) =>
    parseInt(hex.slice(at, at + 2), 16),
  );
  const shift = hash(hex) % wax.length;
  const out = new Uint8ClampedArray(wax.length * 4);
  for (let index = 0; index < wax.length; index++) {
    out[index * 4] = red;
    out[index * 4 + 1] = green;
    out[index * 4 + 2] = blue;
    out[index * 4 + 3] = wax[(index + shift) % wax.length];
  }
  return out;
}

/** Smooth noise that repeats across its own width and height, 0 to 1, a
    few octaves deep (the game uses FastNoiseLite's seamless images). */
function noise(width: number, height: number, seed: number) {
  const out = new Float32Array(width * height);
  // About 0.07 waves a pixel, as in the game, in whole cells so it repeats.
  let across = Math.max(1, Math.round(width * 0.07));
  let down = Math.max(1, Math.round(height * 0.07));
  let amplitude = 1;
  const next = random(seed);
  for (let octave = 0; octave < 3; octave++) {
    const lattice = Float32Array.from({ length: across * down }, next);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const fx = (x / width) * across;
        const fy = (y / height) * down;
        const ix = Math.floor(fx);
        const iy = Math.floor(fy);
        const tx = smoothstep(0, 1, fx - ix);
        const ty = smoothstep(0, 1, fy - iy);
        const at = (cx: number, cy: number) =>
          lattice[(cy % down) * across + (cx % across)];
        const top = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * tx;
        const bottom =
          at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * tx;
        out[y * width + x] += amplitude * (top + (bottom - top) * ty);
      }
    across *= 2;
    down *= 2;
    amplitude *= 0.55;
  }
  let low = Infinity;
  let high = -Infinity;
  for (const value of out) {
    low = Math.min(low, value);
    high = Math.max(high, value);
  }
  return out.map((value) => (value - low) / (high - low || 1));
}

function smoothstep(from: number, to: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

/** A small, repeatable random sequence. */
export function random(seed: number) {
  let state = seed >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

function hash(text: string) {
  let value = 2166136261;
  for (const letter of text) {
    value ^= letter.charCodeAt(0);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}
