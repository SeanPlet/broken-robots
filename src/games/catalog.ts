import type { GameMeta } from "./types.ts";
import { onceUponADoodle } from "./once-upon-a-doodle/meta.ts";

// The game registry's data half: every game the site knows about, public or
// not. The browser half (src/games/registry.ts) adds each game's lazily
// loaded experience. To add a game, see docs/ARCHITECTURE.md.
export const gameCatalog: readonly GameMeta[] = [onceUponADoodle];

/** A page of the site, resolved from its path. */
export type Page =
  | { kind: "home"; game: GameMeta }
  | { kind: "game"; game: GameMeta }
  | { kind: "not-found"; game: null };

/** Games a visitor may see, in catalogue order. */
export function publicGames(catalog: readonly GameMeta[] = gameCatalog) {
  return catalog.filter((game) => game.visibility === "public");
}

/** The public game the studio home page introduces. */
export function featuredGame(catalog: readonly GameMeta[] = gameCatalog) {
  const visible = publicGames(catalog);
  const featured = visible.filter((game) => game.featured);
  if (featured.length > 1)
    throw new Error(
      `Only one public game can be featured: ${featured.map((game) => game.id).join(", ")}`,
    );
  const game = featured[0] ?? visible[0];
  if (!game) throw new Error("The site needs at least one public game.");
  return game;
}

/**
 * Where a game lives on the site. The featured game is the home page itself:
 * the site is one page, top to bottom, so it has no page of its own. Any
 * other public game has a page at its route.
 */
export function gamePath(
  game: GameMeta,
  catalog: readonly GameMeta[] = gameCatalog,
) {
  return game.id === featuredGame(catalog).id ? "" : game.route;
}

/** Every page the site prerenders (apart from the 404 page), home first. */
export function pagePaths(catalog: readonly GameMeta[] = gameCatalog) {
  const games = publicGames(catalog)
    .map((game) => gamePath(game, catalog))
    .filter((path) => path !== "");
  return ["", ...games];
}

/**
 * The page for a path below the site base ("" is the home page). Hidden games
 * are not routed, and neither is the featured game's own route (the home page
 * is its page): their addresses are ordinary missing pages.
 */
export function resolvePage(
  relativePath: string,
  catalog: readonly GameMeta[] = gameCatalog,
): Page {
  const path = relativePath.replace(/^\/+/, "").replace(/(index\.html)?$/, "");
  if (path === "") return { kind: "home", game: featuredGame(catalog) };
  const wanted = path.replace(/\/*$/, "/");
  const game = publicGames(catalog).find(
    (entry) => entry.route === wanted && gamePath(entry, catalog) !== "",
  );
  return game ? { kind: "game", game } : { kind: "not-found", game: null };
}

/** Checks the catalogue for mistakes that would break routing or sharing. */
export function validateCatalog(catalog: readonly GameMeta[] = gameCatalog) {
  const problems: string[] = [];
  const seen = new Map<string, string>();
  for (const game of catalog) {
    for (const [kind, value] of [
      ["id", game.id],
      ["route", game.route],
    ] as const) {
      const key = `${kind}:${value}`;
      if (seen.has(key)) problems.push(`Duplicate ${kind} "${value}"`);
      seen.set(key, game.id);
    }
    if (!/^[a-z0-9]+(-[a-z0-9]+)*\/$/.test(game.route))
      problems.push(`${game.id}: route must be a lowercase slug ending in "/"`);
    if (game.seo.description.length > 170)
      problems.push(
        `${game.id}: SEO description is longer than 170 characters`,
      );
    for (const link of game.storeLinks)
      if (!/^https:\/\//.test(link.url))
        problems.push(`${game.id}: store link "${link.label}" must be https`);
    if (game.visibility === "hidden" && game.featured)
      problems.push(`${game.id}: a hidden game cannot be featured`);
  }
  try {
    featuredGame(catalog);
  } catch (error) {
    problems.push((error as Error).message);
  }
  return problems;
}
