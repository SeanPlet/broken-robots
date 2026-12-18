import { gamePath, type Page } from "../games/catalog.ts";
import type { GameMeta, SocialImage } from "../games/types.ts";
import { studio } from "../studio/studio.ts";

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
  alt: "The Broken Robot Studios logo: a battered robot beside hand-lettered words.",
  type: "image/jpeg",
};

export function headFor(page: Page): PageHead {
  if (page.kind === "not-found")
    return {
      title: `Page not found | ${studio.name}`,
      shareTitle: `Page not found | ${studio.name}`,
      description: "This page seems to have wandered off.",
      path: "404.html",
      themeColor: "#1b2035",
      colorScheme: "dark",
      favicon: studio.favicon,
      image: studioImage,
      index: false,
      gameId: null,
    };
  const game = page.game;
  const shared = {
    themeColor: game.theme.themeColor,
    colorScheme: game.theme.colorScheme,
    image: game.seo.image,
    index: true,
    gameId: game.id,
  };
  if (page.kind === "home")
    return {
      ...shared,
      // Only the studio's name in the tab. The game, the country and what
      // the studio makes are in the description, the share title, the
      // structured data and the page itself.
      title: studio.name,
      shareTitle: `${studio.name} | ${game.name}`,
      description: `${studio.name} is an independent game studio in South Africa, now making ${game.name}. ${game.tagline}`,
      path: "",
      favicon: studio.favicon,
    };
  return {
    ...shared,
    title: game.seo.title,
    shareTitle: game.seo.title,
    description: game.seo.description,
    path: game.route,
    favicon: game.favicon,
  };
}

/** schema.org data for a page, with absolute URLs when the site URL is known. */
export function structuredData(page: Page, site: URL | undefined) {
  const absolute = (path: string) => (site ? new URL(path, site).href : path);
  const studioId = absolute("#studio");
  const organization = {
    "@type": "Organization",
    "@id": studioId,
    name: studio.name,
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
  if (page.game) graph.push(videoGame(page.game, absolute, studioId));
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
    "@id": absolute(`${gamePath(game)}#game`),
    name: game.name,
    url: absolute(gamePath(game)),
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
    head.index
      ? `<script type="application/ld+json">${JSON.stringify(
          structuredData(page, site),
        ).replaceAll("<", "\\u003c")}</script>`
      : "",
  ];
  return tags.filter(Boolean).join("\n    ");
}
