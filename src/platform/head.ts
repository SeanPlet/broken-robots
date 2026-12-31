import {
  movedSections,
  publicGames,
  studioPages,
  type Page,
} from "../games/catalog.ts";
import type { GameMeta, SocialImage } from "../games/types.ts";
import { analytics, studio } from "../studio/studio.ts";

// What the <head> says for each page: used by the prerender step to write
// each route's HTML, and by the browser when the visitor moves between pages.
// Node-safe: no DOM, no React, no asset imports.

export interface PageHead {
  /** The browser tab's title, which search results show too. */
  title: string;
  /** The title on share cards (Open Graph, Twitter), which may say more. */
  shareTitle: string;
  description: string;
  /** Path below the site base, "" for the home page. */
  path: string;
  themeColor: string;
  colorScheme: "light" | "dark";
  favicon: string;
  image: SocialImage;
  /** Whether search engines should index the page. */
  index: boolean;
  /** The game whose theme the page wears, if any. */
  gameId: string | null;
}

const studioImage: SocialImage = {
  path: "studio/share.jpg",
  width: 1200,
  height: 630,
  alt: "The Broken Robot Studios robot, a battered traffic light with its lamps lit, beside the words Broken Robot.",
  type: "image/jpeg",
};

export function headFor(page: Page): PageHead {
  const theStudio = {
    themeColor: studio.themeColor,
    colorScheme: "light",
    favicon: studio.favicon,
    image: studioImage,
    index: true,
    gameId: null,
  } as const;
  switch (page.kind) {
    case "home":
      return {
        ...theStudio,
        // Only the studio's name in the tab. What it makes and where it is
        // are in the description, the share title, the structured data and
        // the page itself.
        title: studio.name,
        shareTitle: `${studio.name} | Playful games from ${studio.country}`,
        description: `${publicGames()
          .map((game) => game.name)
          .join(
            " and ",
          )} are playful, hand-made games by one developer in ${studio.country}.`,
        path: "",
      };
    case "privacy":
      return {
        ...theStudio,
        title: `Privacy | ${studio.name}`,
        shareTitle: `Privacy | ${studio.name}`,
        description: `What this website stores about you (almost nothing), and what each ${studio.name} game does with your information.`,
        path: studioPages.privacy,
      };
    case "not-found":
      return {
        ...theStudio,
        title: `Page not found | ${studio.name}`,
        shareTitle: `Page not found | ${studio.name}`,
        description: "This page seems to have wandered off.",
        path: "404.html",
        index: false,
      };
    case "game": {
      const game = page.game;
      return {
        title: game.seo.title,
        shareTitle: game.seo.title,
        description: game.seo.description,
        path: game.route,
        themeColor: game.theme.themeColor,
        colorScheme: game.theme.colorScheme,
        favicon: game.favicon,
        image: game.seo.image,
        index: true,
        gameId: game.id,
      };
    }
  }
}

/** schema.org data for a page, with absolute URLs when the site URL is known. */
export function structuredData(page: Page, site: URL | undefined) {
  const absolute = (path: string) => (site ? new URL(path, site).href : path);
  const studioId = absolute("#studio");
  const organization = {
    "@type": "Organization",
    "@id": studioId,
    name: studio.name,
    description: studio.description,
    url: absolute(""),
    logo: absolute(studio.logo),
    email: studio.email,
    address: { "@type": "PostalAddress", addressCountry: "ZA" },
    ...(studio.socials.length
      ? { sameAs: studio.socials.map((link) => link.url) }
      : {}),
  };
  const graph: object[] = [
    organization,
    {
      "@type": "WebSite",
      "@id": absolute("#website"),
      name: studio.name,
      url: absolute(""),
      publisher: { "@id": studioId },
    },
  ];
  if (page.kind === "home")
    for (const game of publicGames())
      graph.push(videoGame(game, absolute, studioId));
  if (page.kind === "game")
    graph.push(videoGame(page.game, absolute, studioId), {
      "@type": "BreadcrumbList",
      itemListElement: [
        { name: studio.name, item: absolute("") },
        { name: page.game.name, item: absolute(page.game.route) },
      ].map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        ...crumb,
      })),
    });
  return { "@context": "https://schema.org", "@graph": graph };
}

function videoGame(
  game: GameMeta,
  absolute: (path: string) => string,
  studioId: string,
) {
  // Only real places to buy the game; none until it has a store page.
  const offers = game.storeLinks
    .filter((link) => link.kind === "buy")
    .map((link) => ({ "@type": "Offer", url: link.url }));
  return {
    "@type": "VideoGame",
    "@id": absolute(`${game.route}#game`),
    name: game.name,
    url: absolute(game.route),
    description: game.summary,
    image: absolute(game.seo.image.path),
    genre: game.seo.genre,
    gamePlatform: game.seo.gamePlatform,
    playMode: game.seo.playMode,
    applicationCategory: game.seo.applicationCategory,
    inLanguage: game.seo.inLanguage,
    author: { "@id": studioId },
    publisher: { "@id": studioId },
    ...(offers.length ? { offers } : {}),
  };
}

const escape = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

/**
 * Sends old links to home page sections that have moved (`/#gallery`) to
 * where they live now, before anything paints. A #fragment never reaches a
 * server, so no server redirect can do this.
 */
function homeRedirect(base: string) {
  const data = (value: unknown) =>
    JSON.stringify(value).replaceAll("<", "\\u003c").replaceAll('"', "'");
  return `<script>if(${data(movedSections.sections)}.includes(location.hash.slice(1)))location.replace(${data(base + movedSections.route)}+location.hash)</script>`;
}

/**
 * The page's head tags as HTML. `base` is the path the site is served below;
 * `site` the absolute public URL, when known (canonical and share URLs need it).
 */
export function renderHead(page: Page, base: string, site: URL | undefined) {
  const head = headFor(page);
  const asset = (path: string) =>
    site ? new URL(path, site).href : base + path;
  const canonical = site && head.index ? new URL(head.path, site).href : null;
  const tags = [
    `<title>${escape(head.title)}</title>`,
    `<meta name="description" content="${escape(head.description)}" />`,
    `<meta name="theme-color" content="${head.themeColor}" />`,
    `<meta name="color-scheme" content="${head.colorScheme}" />`,
    `<link rel="icon" href="${escape(base + head.favicon)}" type="image/png" />`,
    head.index ? "" : `<meta name="robots" content="noindex" />`,
    canonical ? `<link rel="canonical" href="${escape(canonical)}" />` : "",
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escape(studio.name)}" />`,
    `<meta property="og:title" content="${escape(head.shareTitle)}" />`,
    `<meta property="og:description" content="${escape(head.description)}" />`,
    canonical
      ? `<meta property="og:url" content="${escape(canonical)}" />`
      : "",
    `<meta property="og:image" content="${escape(asset(head.image.path))}" />`,
    `<meta property="og:image:type" content="${head.image.type}" />`,
    `<meta property="og:image:width" content="${head.image.width}" />`,
    `<meta property="og:image:height" content="${head.image.height}" />`,
    `<meta property="og:image:alt" content="${escape(head.image.alt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escape(head.shareTitle)}" />`,
    `<meta name="twitter:description" content="${escape(head.description)}" />`,
    `<meta name="twitter:image" content="${escape(asset(head.image.path))}" />`,
    `<meta name="twitter:image:alt" content="${escape(head.image.alt)}" />`,
    page.kind === "home" ? homeRedirect(base) : "",
    // Only on the real site, never while developing or previewing.
    analytics && site
      ? `<script defer src="${escape(analytics.script)}"${Object.entries(
          analytics.attributes,
        )
          .map(([name, value]) => ` ${name}="${escape(value)}"`)
          .join("")}></script>`
      : "",
    head.index
      ? `<script type="application/ld+json">${JSON.stringify(
          structuredData(page, site),
        ).replaceAll("<", "\\u003c")}</script>`
      : "",
  ];
  return tags.filter(Boolean).join("\n    ");
}
