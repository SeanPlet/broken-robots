import { showUnreleased } from "../platform/unreleased.ts";
import type { GameMeta } from "./types.ts";
import { goFetch } from "./go-fetch/meta.ts";
import { haikona } from "./haikona/meta.ts";
import { onceUponADoodle } from "./once-upon-a-doodle/meta.ts";

// The game registry's data half: every game the site knows about, public or
// not, in the order the home page shows them. The browser half
// (src/games/registry.ts) adds each game's lazily loaded experience. To add a
// game, see docs/ARCHITECTURE.md.
//
// An unreleased game is only in the list where the toggle is on, so the live
// site has nothing of it in any of its files. This repository is public
// though: anybody can read an unreleased game's source here.
export const gameCatalog: readonly GameMeta[] = showUnreleased
  ? [onceUponADoodle, goFetch, haikona]
  : [onceUponADoodle, goFetch];

/** The studio's own pages, apart from the home page. */
export const studioPages = {
  privacy: "privacy/",
} as const;

/** A page of the site, resolved from its path. */
export type Page =
  | { kind: "home"; game: null }
  | { kind: "game"; game: GameMeta }
  | { kind: "privacy"; game: null }
  | { kind: "not-found"; game: null };

/** Games a visitor may see, in catalogue order. */
export function publicGames(catalog: readonly GameMeta[] = gameCatalog) {
  return catalog.filter(
    (game) =>
      game.visibility === "public" ||
      (showUnreleased && game.visibility === "unreleased"),
  );
}

/** Every page the site prerenders (apart from the 404 page), home first. */
export function pagePaths(catalog: readonly GameMeta[] = gameCatalog) {
  return [
    "",
    ...publicGames(catalog).map((game) => game.route),
    ...Object.values(studioPages),
  ];
}

/**
 * The page for a path below the site base ("" is the home page). Hidden games
 * are not routed: their addresses are ordinary missing pages.
 */
export function resolvePage(
  relativePath: string,
  catalog: readonly GameMeta[] = gameCatalog,
): Page {
  const path = relativePath.replace(/^\/+/, "").replace(/(index\.html)?$/, "");
  if (path === "") return { kind: "home", game: null };
  const wanted = path.replace(/\/*$/, "/");
  if (wanted === studioPages.privacy) return { kind: "privacy", game: null };
  const game = publicGames(catalog).find((entry) => entry.route === wanted);
  return game ? { kind: "game", game } : { kind: "not-found", game: null };
}

/**
 * Sections of Once Upon a Doodle that used to be on the home page, when the
 * home page was the whole site. Old links to them (`/#gallery`) go on to the
 * game's own page. `#story` is left out: on the home page it is the studio's
 * story.
 */
export const movedSections = {
  route: onceUponADoodle.route,
  sections: [
    "books",
    "how",
    "drawings",
    "doodle",
    "endings",
    "gallery",
    "get",
    "press",
  ],
} as const;

/** Where an old home page section lives now, or null if it never moved. */
export function movedSection(hash: string) {
  const id = hash.replace(/^#/, "");
  return (movedSections.sections as readonly string[]).includes(id)
    ? `${movedSections.route}#${id}`
    : null;
}

/** Checks the catalogue for mistakes that would break routing or sharing. */
export function validateCatalog(catalog: readonly GameMeta[] = gameCatalog) {
  const problems: string[] = [];
  const seen = new Set<string>();
  const reserved = new Set<string>(Object.values(studioPages));
  for (const game of catalog) {
    for (const [kind, value] of [
      ["id", game.id],
      ["route", game.route],
    ] as const) {
      const key = `${kind}:${value}`;
      if (seen.has(key)) problems.push(`Duplicate ${kind} "${value}"`);
      seen.add(key);
    }
    if (!/^[a-z0-9]+(-[a-z0-9]+)*\/$/.test(game.route))
      problems.push(`${game.id}: route must be a lowercase slug ending in "/"`);
    if (reserved.has(game.route))
      problems.push(`${game.id}: "${game.route}" is one of the studio's pages`);
    if (game.seo.description.length > 170)
      problems.push(
        `${game.id}: SEO description is longer than 170 characters`,
      );
    if (!game.platforms.length)
      problems.push(`${game.id}: name at least one platform`);
    for (const link of game.storeLinks) {
      if (!/^https:\/\//.test(link.url))
        problems.push(`${game.id}: store link "${link.label}" must be https`);
      if (link.kind === "buy" && game.status !== "released")
        problems.push(`${game.id}: a game that is not out cannot be sold`);
    }
  }
  if (!publicGames(catalog).length)
    problems.push("The site needs at least one public game.");
  return problems;
}
