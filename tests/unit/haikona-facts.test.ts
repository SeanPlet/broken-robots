import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import {
  achievements,
  animals,
  cards,
  looks,
  minigames,
  outfitsEach,
} from "../../src/games/haikona/data/facts.ts";

// The page's numbers and pictures, kept in step with each other.

const media = join(import.meta.dirname, "../../src/games/haikona/media");
const has = (...path: string[]) =>
  assert.ok(existsSync(join(media, ...path)), path.join("/"));

describe("Haikona! facts", () => {
  it("has what the game has", () => {
    assert.deepEqual(
      {
        cards: cards.length,
        minigames: minigames.length,
        animals: animals.length,
        achievements: achievements.length,
      },
      { cards: 11, minigames: 12, animals: 10, achievements: 24 },
    );
  });

  it("has a picture of every card, animal, outfit and achievement", () => {
    for (const card of cards) has("cards", `${card.picture}.webp`);
    for (const back of looks.cardBacks) has("cards", `back-${back}.webp`);
    for (const { id } of animals)
      for (let outfit = 0; outfit <= outfitsEach; outfit++)
        has("animals", `${id}-${outfit}.webp`);
    for (const { picture } of achievements) has("badges", `${picture}.webp`);
  });

  it("has footage of every minigame", () => {
    for (const { id } of minigames)
      for (const type of ["webm", "mp4", "webp"])
        has("loops", `mini-${id}.${type}`);
  });
});
