import type { ComponentType } from "react";
import { gameCatalog } from "./catalog.ts";
import type { GameMeta } from "./types.ts";

// The game registry's browser half: each game's experience, loaded only when
// a visitor opens one of its pages. A game's module brings its own layout,
// components, styles, fonts and media, so games never load each other's
// assets. See docs/ARCHITECTURE.md for adding a game.

export interface ExperienceProps {
  /** "home" on the studio home page, "game" on the game's own page. */
  variant: "home" | "game";
}

/** A link the shared navigation shows while this game is on screen. */
export interface GameNavLink {
  /** The id of a section inside the experience. */
  section: string;
  label: string;
}

/** What a game's module provides to the site. */
export interface GameModule {
  /** The game's whole themed experience, from hero to press information. */
  default: ComponentType<ExperienceProps>;
  /** Sections the shared navigation links to, in order. */
  navLinks: GameNavLink[];
  /** Optional artwork the shared contact section shows in the game's style. */
  ContactArt?: ComponentType;
}

const experiences: Record<string, () => Promise<GameModule>> = {
  "once-upon-a-doodle": () => import("./once-upon-a-doodle/experience.tsx"),
};

for (const game of gameCatalog)
  if (game.visibility === "public" && !experiences[game.id])
    throw new Error(`The public game ${game.id} has no experience module.`);

const modules = new Map<string, Promise<GameModule>>();

/** Loads (once) and returns a game's module. */
export function loadGameModule(game: GameMeta) {
  let module = modules.get(game.id);
  if (!module) {
    module = experiences[game.id]();
    module.catch(() => modules.delete(game.id));
    modules.set(game.id, module);
  }
  return module;
}
