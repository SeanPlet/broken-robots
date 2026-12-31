// The contract every game on the site fulfils. Shared by the browser, the
// build scripts and the unit tests, so it stays free of React and of asset
// imports (Node reads it directly). See docs/ARCHITECTURE.md.

/** Where a game is in its life. Drives wording, never invented store buttons. */
export type GameStatus =
  "in-development" | "coming-soon" | "demo-available" | "released";

/** Only public games are routed, listed in the sitemap or offered in the nav. */
export type GameVisibility = "public" | "hidden";

/** How the site moves into a game's world. Each id names a transition module. */
export type TransitionId = "storybook-page-turn" | "fetch" | "fade";

export type PlatformId = "steam" | "google-play" | "huawei-appgallery";

/**
 * How far a release on one platform has come. It decides which lamp of the
 * site's little traffic light is lit: red for "exploring" and "planned",
 * amber for "in-development" and "coming-soon", green only for "out-now".
 */
export type PlatformStage =
  "exploring" | "planned" | "in-development" | "coming-soon" | "out-now";

/** One platform a game is meant for, and how sure that is today. */
export interface PlatformPlan {
  id: PlatformId;
  stage: PlatformStage;
  /** What it runs on there, e.g. "Windows PC" or "Android tablets". */
  device: string;
  /** Said beside the badge where there is room for it. */
  note?: string;
}

/** A moving picture and its still, below the site root. */
export interface Footage {
  poster: string;
  video: { src: string; type: string }[];
}

export type StoreKind = "wishlist" | "demo" | "buy" | "page";

/** A verified store or community link. Never add one that does not exist. */
export interface StoreLink {
  store: PlatformId | "itch" | "other";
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
  tagline: string;
  summary: string;
  /** Where it is meant to be released, the main platform first. */
  platforms: PlatformPlan[];
  storeLinks: StoreLink[];
  /** What the game does with a player's information, for the privacy page. */
  privacy: string;
  /** Small artwork for the game switcher, below the site root. */
  thumbnail: string;
  /** What the studio home page shows of the game: real play, in its world. */
  card: Footage & {
    /** What happens in the footage, for people who cannot see it. */
    label: string;
    /** One or two sentences, said to someone who has never heard of it. */
    pitch: string;
    /** What the link into the game's page says. */
    action: string;
    /** Somebody from the game, looking over the top of the card. */
    cutout: { src: string; width: number; height: number };
    colors: { surface: string; ink: string; accent: string; accentInk: string };
  };
  /** The game's logo for press and share use, below the site root. */
  logo: string;
  /** Favicon used while the game is shown, below the site root. */
  favicon: string;
  /**
   * The start of the file names of the fonts its first screen needs (as
   * Fontsource names them), so they load with the page.
   */
  fonts: string[];
  /** The press kit, below the site root, once there is one. */
  pressKit?: string;
  seo: GameSeo;
  theme: GameThemeMeta;
}
