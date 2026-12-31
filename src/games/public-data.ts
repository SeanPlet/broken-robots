import { studio } from "../studio/studio.ts";
import { publicGames } from "./catalog.ts";
import { platformNames } from "./platforms.ts";

/**
 * What is public about each game, as data: written to games.json with the
 * site, for the studio's own tools, press and directories to read. It holds
 * nothing that is not already on the pages.
 */
export function publicGameData(site: URL | undefined) {
  const absolute = (path: string) => (site ? new URL(path, site).href : path);
  return {
    studio: {
      name: studio.name,
      country: studio.country,
      email: studio.email,
      discord: studio.discord,
      url: absolute(""),
    },
    games: publicGames().map((game) => ({
      id: game.id,
      name: game.name,
      url: absolute(game.route),
      status: game.status,
      tagline: game.tagline,
      summary: game.summary,
      platforms: game.platforms.map((platform) => ({
        id: platform.id,
        name: platformNames[platform.id],
        stage: platform.stage,
        device: platform.device,
      })),
      storeLinks: game.storeLinks,
      genre: game.seo.genre,
      languages: game.seo.inLanguage,
      logo: absolute(game.logo),
      shareImage: absolute(game.seo.image.path),
      pressKit: game.pressKit ? absolute(game.pressKit) : null,
    })),
  };
}
