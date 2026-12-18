// Where paint runs when it is poured on the sketchpad: the game's paint
// bucket (core/drawing/doodle_fill.gd), brought to the web.
//
// Lines hold paint back like the rim of a basin, and so does paint that is
// already there. A small gap in a line drawn by hand does not let it out over
// the whole page. Poured on paint it changes the colour of that area, and on
// solid crayon, where there is nowhere to run, it changes the crayon's colour.
//
// Measured on half-size cells, as in the game. Nothing here touches the page:
// it reads the two layers' pixels and says which cells change, so it can be
// tested without a browser. The game also finds the gaps inside a scribble;
// the sketchpad fills the one gap that was clicked instead.

export const PAGE = { width: 1024, height: 768 } as const;
/** Page pixels to a cell. */
export const CELL = 2;
export const SIZE = { x: PAGE.width / CELL, y: PAGE.height / CELL };
/** One more cell at the end of each row always counts as a line, so that no
    search ever runs on into the next row. */
export const STRIDE = SIZE.x + 1;
const COARSE = { x: SIZE.x / 2, y: SIZE.y / 2 };
const COARSE_STRIDE = COARSE.x + 1;
const LINE = 255;
const FREE = 0;
/** Average wax in a cell before it holds paint back. */
const LINE_WAX = 0.3;
/** The same for the coarser grid that gaps are looked for on. */
const COARSE_WAX = 0.12;
/** How far a click may miss the free space it was meant for, in cells. */
const REACH = 5;
/** Gaps are closed by making the lines thicker, by this many coarse cells. */
const CLOSINGS = [2, 1];
/** How far to look for a place wide enough for that, in coarse cells. */
const SEARCH = 7;
/** Corners behind a narrow place still belong to the area, up to this size. */
const CORNER_CELLS = 750;
/** Crayon counts as solid from this much wax, and as the same colour up to
    this difference in any channel. */
const SOLID = 0.55;
const SAME_COLOUR = 34;
/** Solid crayon's soft edge reaches this many coarse cells further. */
const RIM = 2;
/** Paint runs this far underneath the lines, in page pixels. */
export const UNDER_LINES = 2;

/** A rectangle of page pixels: x, y, width, height. */
export type Rects = Int32Array;

export interface Pour {
  /** "area": paint fills these pixels, under the lines. "wax": the crayon in
      these pixels takes the new colour and keeps its shape. */
  kind: "area" | "wax";
  rects: Rects;
}

interface Found {
  mask: Uint8Array;
  count: number;
  /** First and last cell of every run, in pairs. */
  runs: number[];
}

/**
 * Where paint poured at `at` (page pixels) ends up, or null if nowhere.
 * `lines` and `paint` are the RGBA pixels of the crayon and paint layers.
 */
export function pour(
  lines: Uint8ClampedArray,
  paint: Uint8ClampedArray,
  at: { x: number; y: number },
): Pour | null {
  const lineAlpha = channel(lines, 3);
  const paintAlpha = channel(paint, 3);
  // The page as it looks: paint lies underneath the lines.
  const shown = new Float32Array(lineAlpha.length);
  for (let index = 0; index < shown.length; index++)
    shown[index] =
      lineAlpha[index] + paintAlpha[index] * (1 - lineAlpha[index] / 255);
  const bareHalf = shrink(lineAlpha, PAGE.width, PAGE.height);
  const pageHalf = shrink(shown, PAGE.width, PAGE.height);
  const bare = toCells(bareHalf, SIZE.x, SIZE.y, LINE_WAX);
  const page = toCells(pageHalf, SIZE.x, SIZE.y, LINE_WAX);

  const clicked = {
    x: clamp(Math.floor(at.x / CELL), 0, SIZE.x - 1),
    y: clamp(Math.floor(at.y / CELL), 0, SIZE.y - 1),
  };
  let start = nearestFree(bare, clicked);
  if (start < 0) return wax(lines, at);
  if (page[start] !== FREE) {
    // Somebody does not like the colour: the painted area under the click,
    // held back by the lines, takes the new one.
    const paintHalf = shrink(paintAlpha, PAGE.width, PAGE.height);
    const painted = new Uint8Array(bare.length).fill(LINE);
    for (let y = 0; y < SIZE.y; y++)
      for (let x = 0; x < SIZE.x; x++) {
        const cell = y * STRIDE + x;
        if (bare[cell] === FREE && paintHalf[y * SIZE.x + x] > LINE_WAX * 255)
          painted[cell] = FREE;
      }
    if (painted[start] !== FREE) return null;
    return area(flood(painted, start).mask);
  }

  let found = flood(page, start);
  let open = reachesEdge(found.mask);
  const clickedCell = clicked.y * STRIDE + clicked.x;
  if (open && start !== clickedCell) {
    // On a line between two areas, the one with lines all around it is meant.
    const other = nearestFree(page, clicked, found.mask);
    if (other >= 0) {
      const enclosed = flood(page, other);
      if (!reachesEdge(enclosed.mask)) {
        start = other;
        found = enclosed;
        open = false;
      }
    }
  }
  if (!open) return area(found.mask);
  return area(withoutLeaks(page, pageHalf, start, found));
}

// ------------------------------------------------------------ cells and runs

function channel(pixels: Uint8ClampedArray, offset: number) {
  const out = new Float32Array(pixels.length / 4);
  for (let index = 0; index < out.length; index++)
    out[index] = pixels[index * 4 + offset];
  return out;
}

/** Straight averages of two by two pixels. */
function shrink(values: Float32Array, width: number, height: number) {
  const half = width / 2;
  const out = new Float32Array(half * (height / 2));
  for (let y = 0; y < height / 2; y++)
    for (let x = 0; x < half; x++) {
      const top = y * 2 * width + x * 2;
      out[y * half + x] =
        (values[top] +
          values[top + 1] +
          values[top + width] +
          values[top + width + 1]) /
        4;
    }
  return out;
}

/** One byte per cell, a line where the average wax is above `wax`, with the
    extra line at the end of every row. */
function toCells(
  values: Float32Array,
  width: number,
  height: number,
  wax: number,
) {
  const out = new Uint8Array((width + 1) * height).fill(LINE);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      out[y * (width + 1) + x] =
        values[y * width + x] > wax * 255 ? LINE : FREE;
  return out;
}

/** Every free cell that can be reached from `start`, a row at a time. */
function flood(cells: Uint8Array, start: number): Found {
  const stride = cells.length === STRIDE * SIZE.y ? STRIDE : COARSE_STRIDE;
  const mask = new Uint8Array(cells.length);
  const runs: number[] = [];
  let count = 0;
  const stack: number[] = [start];
  while (stack.length) {
    const seed = stack.pop()!;
    if (mask[seed] || cells[seed] !== FREE) continue;
    let left = seed;
    while (left > 0 && cells[left - 1] === FREE && !mask[left - 1]) left--;
    let right = seed;
    while (cells[right + 1] === FREE && !mask[right + 1]) right++;
    mask.fill(1, left, right + 1);
    runs.push(left, right);
    count += right - left + 1;
    for (const step of [-stride, stride]) {
      if (left + step < 0 || right + step >= cells.length) continue;
      let open = false;
      for (let cell = left + step; cell <= right + step; cell++) {
        const free = cells[cell] === FREE && !mask[cell];
        if (free && !open) stack.push(cell);
        open = free;
      }
    }
  }
  return { mask, count, runs };
}

function reachesEdge(mask: Uint8Array) {
  for (let x = 0; x < SIZE.x; x++)
    if (mask[x] || mask[(SIZE.y - 1) * STRIDE + x]) return true;
  for (let y = 0; y < SIZE.y; y++)
    if (mask[y * STRIDE] || mask[y * STRIDE + SIZE.x - 1]) return true;
  return false;
}

/** Somebody who hits a line means the area next to it. */
function nearestFree(
  cells: Uint8Array,
  at: { x: number; y: number },
  apartFrom?: Uint8Array,
) {
  let best = -1;
  let bestDistance = REACH * REACH + 1;
  for (
    let y = Math.max(at.y - REACH, 0);
    y < Math.min(at.y + REACH + 1, SIZE.y);
    y++
  )
    for (
      let x = Math.max(at.x - REACH, 0);
      x < Math.min(at.x + REACH + 1, SIZE.x);
      x++
    ) {
      const cell = y * STRIDE + x;
      const distance = (x - at.x) ** 2 + (y - at.y) ** 2;
      if (
        distance < bestDistance &&
        cells[cell] === FREE &&
        !(apartFrom && apartFrom[cell])
      ) {
        best = cell;
        bestDistance = distance;
      }
    }
  return best;
}

// ------------------------------------------------------------ gaps in a line

/** The area around `start` when small gaps count as closed. Whatever lies
    behind one is left out, unless it is only a corner. */
function withoutLeaks(
  page: Uint8Array,
  pageHalf: Float32Array,
  start: number,
  everything: Found,
) {
  const quarter = shrink(pageHalf, SIZE.x, SIZE.y);
  for (const by of CLOSINGS) {
    const closed = grow(toCells(quarter, COARSE.x, COARSE.y, COARSE_WAX), by);
    const middle = widestNear(page, closed, start);
    if (middle < 0) continue;
    // Back out from the middle, up to the lines but not far through a gap.
    const within = new Uint8Array(page.length);
    markScaled(within, flood(closed, middle).mask, by * 2 + 2);
    const near = new Uint8Array(page.length).fill(LINE);
    for (let cell = 0; cell < page.length; cell++)
      if (page[cell] === FREE && within[cell]) near[cell] = FREE;
    const inside =
      Math.floor(middle / COARSE_STRIDE) * 2 * STRIDE +
      (middle % COARSE_STRIDE) * 2;
    const found = flood(near, near[start] === FREE ? start : inside);
    addCorners(found, page, everything);
    return found.mask;
  }
  return everything.mask;
}

/** Lines thicker by `by` coarse cells all round (BitMap.grow_mask). */
function grow(cells: Uint8Array, by: number) {
  const out = cells.slice();
  for (let y = 0; y < COARSE.y; y++)
    for (let x = 0; x < COARSE.x; x++) {
      if (cells[y * COARSE_STRIDE + x] !== LINE) continue;
      for (let dy = -by; dy <= by; dy++)
        for (let dx = -by; dx <= by; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (dx * dx + dy * dy > by * by) continue;
          if (nx < 0 || ny < 0 || nx >= COARSE.x || ny >= COARSE.y) continue;
          out[ny * COARSE_STRIDE + nx] = LINE;
        }
    }
  return out;
}

/** A coarse cell with room around it, in sight of `start`. */
function widestNear(cells: Uint8Array, closed: Uint8Array, start: number) {
  const at = { x: start % STRIDE, y: Math.floor(start / STRIDE) };
  const home = { x: Math.floor(at.x / 2), y: Math.floor(at.y / 2) };
  let best = -1;
  let bestDistance = SEARCH * SEARCH + 1;
  for (
    let y = Math.max(home.y - SEARCH, 0);
    y < Math.min(home.y + SEARCH + 1, COARSE.y);
    y++
  )
    for (
      let x = Math.max(home.x - SEARCH, 0);
      x < Math.min(home.x + SEARCH + 1, COARSE.x);
      x++
    ) {
      const distance = (home.x - x) ** 2 + (home.y - y) ** 2;
      if (
        distance < bestDistance &&
        closed[y * COARSE_STRIDE + x] === FREE &&
        sees(cells, at, { x: x * 2, y: y * 2 })
      ) {
        best = y * COARSE_STRIDE + x;
        bestDistance = distance;
      }
    }
  return best;
}

function sees(
  cells: Uint8Array,
  here: { x: number; y: number },
  there: { x: number; y: number },
) {
  const steps = Math.max(
    Math.abs(there.x - here.x),
    Math.abs(there.y - here.y),
  );
  for (let step = 0; step < steps; step++) {
    const t = (step + 1) / steps;
    const x = Math.round(here.x + (there.x - here.x) * t);
    const y = Math.round(here.y + (there.y - here.y) * t);
    if (cells[y * STRIDE + x] !== FREE) return false;
  }
  return true;
}

/** Marks coarse cells on the fine grid, twice as large and larger all round
    by `margin` cells, with slightly cut corners (a cross and a square make an
    octagon, close enough to a circle). */
function markScaled(fine: Uint8Array, coarse: Uint8Array, margin: number) {
  const steps = [
    [margin, Math.round(margin * 0.42)],
    [Math.round(margin * 0.42), margin],
    [Math.round(margin * 0.72), Math.round(margin * 0.72)],
  ];
  for (let y = 0; y < COARSE.y; y++) {
    let x = 0;
    while (x < COARSE.x) {
      if (!coarse[y * COARSE_STRIDE + x]) {
        x++;
        continue;
      }
      const first = x;
      while (x < COARSE.x && coarse[y * COARSE_STRIDE + x]) x++;
      for (const [sx, sy] of steps)
        fill(
          fine,
          first * 2 - sx,
          y * 2 - sy,
          (x - first) * 2 + sx * 2,
          2 + sy * 2,
        );
    }
  }
}

function fill(
  cells: Uint8Array,
  left: number,
  top: number,
  width: number,
  height: number,
) {
  const x0 = Math.max(left, 0);
  const x1 = Math.min(left + width, SIZE.x);
  for (let y = Math.max(top, 0); y < Math.min(top + height, SIZE.y); y++)
    cells.fill(1, y * STRIDE + x0, y * STRIDE + x1);
}

/** Adds the small places that remain of everything the paint could reach. */
function addCorners(found: Found, cells: Uint8Array, everything: Found) {
  const rest = cells.slice();
  for (let cell = 0; cell < rest.length; cell++)
    if (found.mask[cell]) rest[cell] = LINE;
  const seen = new Uint8Array(cells.length);
  for (let index = 0; index < everything.runs.length; index += 2)
    for (
      let cell = everything.runs[index];
      cell <= everything.runs[index + 1];
      cell++
    ) {
      if (rest[cell] !== FREE || seen[cell]) continue;
      const place = flood(rest, cell);
      for (let run = 0; run < place.runs.length; run += 2) {
        seen.fill(1, place.runs[run], place.runs[run + 1] + 1);
        if (place.count <= CORNER_CELLS)
          found.mask.fill(1, place.runs[run], place.runs[run + 1] + 1);
      }
    }
}

// -------------------------------------------------------- solid crayon

/** Everything of one colour that hangs together around a place, on cells of
    four by four pixels, and its soft edge. */
function wax(lines: Uint8ClampedArray, at: { x: number; y: number }): Pour {
  const size = { x: COARSE.x, y: COARSE.y };
  const cell = CELL * 2;
  // Averages of each cell's colour and wax.
  const colours = new Float32Array(size.x * size.y * 4);
  for (let y = 0; y < PAGE.height; y++)
    for (let x = 0; x < PAGE.width; x++) {
      const from = (y * PAGE.width + x) * 4;
      const to = (Math.floor(y / cell) * size.x + Math.floor(x / cell)) * 4;
      for (let part = 0; part < 4; part++)
        colours[to + part] += lines[from + part] / (cell * cell);
    }
  const start =
    clamp(Math.floor(at.y / cell), 0, size.y - 1) * size.x +
    clamp(Math.floor(at.x / cell), 0, size.x - 1);
  const home = [
    colours[start * 4],
    colours[start * 4 + 1],
    colours[start * 4 + 2],
  ];
  const least = SOLID * 255;
  const region = new Uint8Array(size.x * size.y);
  region[start] = 1;
  const stack = [start];
  while (stack.length) {
    const here = stack.pop()!;
    const x = here % size.x;
    const y = Math.floor(here / size.x);
    for (let by = Math.max(y - 1, 0); by < Math.min(y + 2, size.y); by++)
      for (let bx = Math.max(x - 1, 0); bx < Math.min(x + 2, size.x); bx++) {
        const next = by * size.x + bx;
        if (region[next]) continue;
        const byte = next * 4;
        if (
          colours[byte + 3] >= least &&
          Math.max(
            Math.abs(colours[byte] - home[0]),
            Math.abs(colours[byte + 1] - home[1]),
            Math.abs(colours[byte + 2] - home[2]),
          ) <= SAME_COLOUR
        ) {
          region[next] = 1;
          stack.push(next);
        }
      }
  }
  const rects: number[] = [];
  for (let y = 0; y < size.y; y++) {
    let x = 0;
    while (x < size.x) {
      if (!region[y * size.x + x]) {
        x++;
        continue;
      }
      const first = x;
      while (x < size.x && region[y * size.x + x]) x++;
      rects.push(
        (first - RIM) * cell,
        (y - RIM) * cell,
        (x - first + RIM * 2) * cell,
        (1 + RIM * 2) * cell,
      );
    }
  }
  return { kind: "wax", rects: Int32Array.from(rects) };
}

// --------------------------------------------------------------- results

/** The cells as rectangles of page pixels, reaching under the lines. */
function area(mask: Uint8Array): Pour | null {
  const rects: number[] = [];
  for (let y = 0; y < SIZE.y; y++) {
    let x = 0;
    while (x < SIZE.x) {
      if (!mask[y * STRIDE + x]) {
        x++;
        continue;
      }
      const first = x;
      while (x < SIZE.x && mask[y * STRIDE + x]) x++;
      rects.push(
        first * CELL - UNDER_LINES,
        y * CELL - UNDER_LINES,
        (x - first) * CELL + UNDER_LINES * 2,
        CELL + UNDER_LINES * 2,
      );
    }
  }
  return rects.length ? { kind: "area", rects: Int32Array.from(rects) } : null;
}

function clamp(value: number, low: number, high: number) {
  return Math.min(high, Math.max(low, value));
}
