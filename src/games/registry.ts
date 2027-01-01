import type { PageModule } from "../app/page-module.ts";
import { showUnreleased } from "../platform/unreleased.ts";
import { publicGames } from "./catalog.ts";
import type { GameMeta } from "./types.ts";

// The game registry's browser half: each game's experience, loaded only when
// a visitor opens its page. A game's module brings its own layout,
// components, styles, fonts and media, so games never load each other's
// assets. See docs/ARCHITECTURE.md for adding a game.

const experiences: Record<string, () => Promise<PageModule>> = {
  "once-upon-a-doodle": () => import("./once-upon-a-doodle/experience.tsx"),
  "go-fetch": () => import("./go-fetch/experience.tsx"),
  // Behind the toggle, so the live build has no trace of them.
  ...(showUnreleased && {
    haikona: () => import("./haikona/experience.tsx"),
  }),
};

for (const game of publicGames())
  if (!experiences[game.id])
    throw new Error(`The public game ${game.id} has no experience module.`);

/** Loads a game's experience. */
export function loadExperience(game: GameMeta) {
  return experiences[game.id]();
}
