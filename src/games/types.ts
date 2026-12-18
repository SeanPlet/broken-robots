// The contract every game on the site fulfils. Shared by the browser, the
// build scripts and the unit tests, so it stays free of React and of asset
// imports (Node reads it directly). See docs/ARCHITECTURE.md.

/** Where a game is in its life. Drives wording, never invented store buttons. */
export type GameStatus =
  "in-development" | "coming-soon" | "demo-available" | "released";

/** Only public games are routed, listed in the sitemap or offered in the nav. */
export type GameVisibility = "public" | "hidden";

/** How the site moves into a game's world. Each id names a transition module. */
export type TransitionId = "storybook-page-turn" | "fade";

export type StoreKind = "wishlist" | "demo" | "buy" | "page";

/** A verified store or community link. Never add one that does not exist. */
export interface StoreLink {
  store: "steam" | "itch" | "other";
  kind: StoreKind;
  label: string;
  url: string;
}

export interface SocialImage {
  /** Path below the site root, served unhashed so share caches stay valid. */
  path: string;
  width: number;
  height: number;
  alt: string;
  type: "image/jpeg" | "image/png";
}

export interface GameSeo {
  /** The document title on the game's own page. */
  title: string;
  description: string;
  image: SocialImage;
  /** schema.org VideoGame fields. */
  genre: string[];
  gamePlatform: string[];
  playMode: string;
  applicationCategory: string;
  /** The languages it can be played in, as BCP 47 codes. */
  inLanguage: string[];
}

/** Colours a game lends the browser and the shared studio chrome. */
export interface GameThemeMeta {
  /** <meta name="theme-color"> while the game is shown. */
  themeColor: string;
  colorScheme: "light" | "dark";
  /** The transition played when the visitor travels into this game. */
  transition: TransitionId;
}

/** Everything the site knows about a game without loading its experience. */
export interface GameMeta {
  id: string;
  name: string;
  /** Route below the site base, with a trailing slash, e.g. "once-upon-a-doodle/". */
  route: string;
  status: GameStatus;
  /** Visible wording for the status, e.g. "In development". */
  statusLabel: string;
  visibility: GameVisibility;
  /** The game the studio home page introduces first. Exactly one public game. */
  featured: boolean;
  tagline: string;
  summary: string;
  platforms: string[];
  storeLinks: StoreLink[];
  /** Small artwork for a future game switcher, below the site root. */
  thumbnail: string;
  /** The game's logo for press and share use, below the site root. */
  logo: string;
  /** Favicon used while the game is shown, below the site root. */
  favicon: string;
  /** Hero footage and its fallback art, below the site root, for preloading. */
  hero: { poster: string; video: { src: string; type: string }[] };
  seo: GameSeo;
  theme: GameThemeMeta;
}
