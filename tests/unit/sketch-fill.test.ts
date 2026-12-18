import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  PAGE,
  pour,
  type Pour,
} from "../../src/games/once-upon-a-doodle/sketch/fill.ts";
import {
  paintStreaks,
  paintTile,
} from "../../src/games/once-upon-a-doodle/sketch/paint.ts";

// The sketchpad's paint bucket on drawings made here, pixel by pixel: the
// same situations the game's paint is built for.

const { width, height } = PAGE;
const blank = () => new Uint8ClampedArray(width * height * 4);

/** A ring of crayon around (cx, cy), with an optional gap on its right. */
function ring(
  layer: Uint8ClampedArray,
  { cx = 512, cy = 384, radius = 150, thickness = 8, gap = 0 } = {},
) {
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const distance = Math.hypot(x - cx, y - cy);
      if (Math.abs(distance - radius) > thickness / 2) continue;
      // The gap: a stretch of the ring `gap` pixels long, at three o'clock.
      if (gap && x > cx && Math.abs(y - cy) < gap / 2) continue;
      const at = (y * width + x) * 4;
      layer.set([43, 38, 34, 255], at);
    }
  return layer;
}

function disc(
  layer: Uint8ClampedArray,
  cx: number,
  cy: number,
  radius: number,
) {
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (Math.hypot(x - cx, y - cy) <= radius)
        layer.set([210, 59, 51, 255], (y * width + x) * 4);
  return layer;
}

/** Which page pixels the paint reaches. */
function covered(result: Pour | null) {
  const out = new Uint8Array(width * height);
  if (!result) return out;
  const r = result.rects;
  for (let index = 0; index < r.length; index += 4)
    for (
      let y = Math.max(r[index + 1], 0);
      y < Math.min(r[index + 1] + r[index + 3], height);
      y++
    )
      for (
        let x = Math.max(r[index], 0);
        x < Math.min(r[index] + r[index + 2], width);
        x++
      )
        out[y * width + x] = 1;
  return out;
}

const at = (mask: Uint8Array, x: number, y: number) => mask[y * width + x];

describe("the sketchpad's paint", () => {
  it("fills a closed shape and stays inside it", () => {
    const lines = ring(blank());
    const result = pour(lines, blank(), { x: 512, y: 384 });
    assert.equal(result?.kind, "area");
    const mask = covered(result);
    assert.equal(at(mask, 512, 384), 1);
    assert.equal(at(mask, 600, 384), 1);
    // Outside the ring stays paper.
    assert.equal(at(mask, 100, 100), 0);
    assert.equal(at(mask, 512 + 170, 384), 0);
  });

  it("runs a little under the lines, so no paper shows at the edge", () => {
    const mask = covered(pour(ring(blank()), blank(), { x: 512, y: 384 }));
    // The ring's inner edge is at radius 146: paint reaches under it.
    assert.equal(at(mask, 512 + 147, 384), 1);
  });

  it("fills the outside around a closed shape, but not its inside", () => {
    const mask = covered(pour(ring(blank()), blank(), { x: 60, y: 60 }));
    assert.equal(at(mask, 60, 60), 1);
    assert.equal(at(mask, 1000, 740), 1);
    assert.equal(at(mask, 512, 384), 0);
  });

  it("does not leak out of a small gap in a line drawn by hand", () => {
    const lines = ring(blank(), { gap: 10 });
    const mask = covered(pour(lines, blank(), { x: 512, y: 384 }));
    assert.equal(at(mask, 512, 384), 1);
    assert.equal(at(mask, 100, 100), 0);
    assert.equal(at(mask, 1000, 384), 0);
  });

  it("fills the shape when its line is clicked", () => {
    const mask = covered(
      pour(ring(blank()), blank(), { x: 512 + 150, y: 384 }),
    );
    assert.equal(at(mask, 512, 384), 1);
    assert.equal(at(mask, 60, 60), 0);
  });

  it("fills an empty page from edge to edge", () => {
    const mask = covered(pour(blank(), blank(), { x: 10, y: 10 }));
    assert.equal(at(mask, 0, 0), 1);
    assert.equal(at(mask, width - 1, height - 1), 1);
  });

  it("changes the colour of paint that is already there", () => {
    const lines = ring(blank());
    const paint = blank();
    // Paint inside the ring, as an earlier pour leaves it.
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        if (Math.hypot(x - 512, y - 384) < 148)
          paint.set([47, 102, 196, 230], (y * width + x) * 4);
    const result = pour(lines, paint, { x: 512, y: 384 });
    const mask = covered(result);
    assert.equal(result?.kind, "area");
    assert.equal(at(mask, 512, 384), 1);
    assert.equal(at(mask, 100, 100), 0);
  });

  it("gives solid crayon a new colour instead of running", () => {
    const lines = disc(blank(), 300, 300, 60);
    const result = pour(lines, blank(), { x: 300, y: 300 });
    assert.equal(result?.kind, "wax");
    const mask = covered(result);
    assert.equal(at(mask, 300, 300), 1);
    assert.equal(at(mask, 300 + 50, 300), 1);
    assert.equal(at(mask, 700, 600), 0);
  });
});

describe("the paint's streaks", () => {
  it("are thick wax with thinner streaks, the same every time", () => {
    const wax = paintStreaks();
    let low = 255;
    let high = 0;
    for (const value of wax) {
      low = Math.min(low, value);
      high = Math.max(high, value);
    }
    assert.ok(low >= Math.floor(255 * 0.66) - 1, `thinnest ${low}`);
    assert.equal(high, 255);
    assert.equal(paintStreaks(), wax);
  });

  it("lie in other places for every colour", () => {
    const red = paintTile("#d23b33");
    const blue = paintTile("#2f66c4");
    assert.deepEqual([...red.slice(0, 3)], [210, 59, 51]);
    let same = 0;
    for (let index = 3; index < red.length; index += 4)
      if (red[index] === blue[index]) same++;
    assert.ok(same < red.length / 4 / 2);
  });
});
