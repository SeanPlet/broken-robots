import type { Page } from "../games/catalog.ts";
import { loadExperience } from "../games/registry.ts";
import type { PageModule } from "./page-module.ts";

// Which module fills each page. Every page's code, styles and media load only
// when somebody opens it.

/** Identifies a page: "home:", "game:go-fetch", "privacy:", ... */
export const pageKey = (page: Page) => `${page.kind}:${page.game?.id ?? ""}`;

const modules = new Map<string, Promise<PageModule>>();

function importPage(page: Page): Promise<PageModule> {
  switch (page.kind) {
    case "home":
      return import("../studio/home/home.tsx");
    case "game":
      return loadExperience(page.game);
    case "privacy":
      return import("../studio/privacy/privacy.tsx");
    case "not-found":
      return import("../studio/not-found/not-found.tsx");
  }
}

/** Loads (once) and returns a page's module. */
export function loadPageModule(page: Page) {
  const key = pageKey(page);
  let module = modules.get(key);
  if (!module) {
    module = importPage(page);
    // A failed download may be tried again.
    module.catch(() => modules.delete(key));
    modules.set(key, module);
  }
  return module;
}

/**
 * The source file of a page's module, as the build's manifest names it, so
 * the prerender step can preload what the page needs.
 */
export function pageSource(page: Page) {
  return page.kind === "game"
    ? `src/games/${page.game.id}/experience.tsx`
    : `src/studio/${page.kind}/${page.kind}.tsx`;
}
