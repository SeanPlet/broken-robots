import type { PageModule } from "../app/page-module.ts";
import { gameCatalog } from "./catalog.ts";
import type { GameMeta } from "./types.ts";

// The game registry's browser half: each game's experience, loaded only when
// a visitor opens its page. A game's module brings its own layout,
// components, styles, fonts and media, so games never load each other's
// assets. See docs/ARCHITECTURE.md for adding a game.

const experiences: Record<string, () => Promise<PageModule>> = {
  "once-upon-a-doodle": () => import("./once-upon-a-doodle/experience.tsx"),
  "go-fetch": () => import("./go-fetch/experience.tsx"),
};

for (const game of gameCatalog)
  if (game.visibility === "public" && !experiences[game.id])
    throw new Error(`The public game ${game.id} has no experience module.`);

/** Loads a game's experience. */
export function loadExperience(game: GameMeta) {
  return experiences[game.id]();
}
