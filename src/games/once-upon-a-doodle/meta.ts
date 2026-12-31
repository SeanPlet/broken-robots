import type { GameMeta } from "../types.ts";
import locale from "./data/languages.json" with { type: "json" };

// Once Upon a Doodle's entry in the game registry. Facts here are checked
// against the game project (see docs/MEDIA.md and data/facts.ts).
export const onceUponADoodle = {
  id: "once-upon-a-doodle",
  name: "Once Upon a Doodle",
  route: "once-upon-a-doodle/",
  // On launch day: "released" and "Out now". The wording on its page follows.
  status: "in-development",
  statusLabel: "In development",
  visibility: "public",
  tagline: "Every drawing tells a different story.",
  summary:
    "A dad reads his child a bedtime story, but the pictures are missing. Draw them yourself, and the book uses exactly what you drew.",
  platforms: [
    { id: "steam", device: "Windows PC" },
    { id: "google-play", device: "Android tablets" },
    { id: "huawei-appgallery", device: "Huawei tablets" },
  ],
  // One for each store page. Until its link is here, a store's badge is off.
  storeLinks: [],
  privacy:
    "The game needs no account and makes no connection of its own. Drawings and storybooks stay on your own computer or tablet, and nothing is shared unless you save a file and send it to somebody yourself.",
  thumbnail: "games/once-upon-a-doodle/thumbnail.webp",
  card: {
    poster: "games/once-upon-a-doodle/card-poster.webp",
    video: [
      {
        src: "games/once-upon-a-doodle/card.webm",
        type: 'video/webm; codecs="av01.0.08M.08"',
      },
      {
        src: "games/once-upon-a-doodle/card.mp4",
        type: 'video/mp4; codecs="avc1.640028"',
      },
    ],
    label:
      "A green dragon is drawn in the storybook. It appears in the cave and breathes fire at the knight.",
    pitch:
      "A dad is reading a bedtime story, but the pictures are missing. You draw them, and the book uses exactly what you drew, even if it’s a banana.",
    sign: "Draw a bedtime story",
    action: "Open the storybook",
    logo: {
      src: "games/once-upon-a-doodle/once-upon-a-doodle-logo-560.webp",
      width: 560,
      height: 217,
    },
    cutout: {
      src: "games/once-upon-a-doodle/cutout.webp",
      width: 260,
      height: 200,
    },
    colors: {
      surface: "#1b2035",
      ink: "#fff4dc",
      accent: "#d6a14d",
      accentInk: "#352a25",
    },
  },
  logo: "games/once-upon-a-doodle/once-upon-a-doodle-logo.png",
  favicon: "games/once-upon-a-doodle/favicon.png",
  fonts: ["fraunces-latin-full-normal", "nunito-latin-wght-normal"],
  pressKit: "press/once-upon-a-doodle-press-kit.zip",
  seo: {
    title: "Once Upon a Doodle | A bedtime story you draw yourself",
    description:
      "A dad reads a bedtime story, but the pictures are missing. Draw them yourself and the book uses exactly what you drew. A cozy storytelling game for PC and tablets.",
    image: {
      path: "games/once-upon-a-doodle/share.jpg",
      width: 1200,
      height: 630,
      alt: "Once Upon a Doodle: Dad and his child reading a storybook in bed under a patchwork quilt, with the game's crayon logo.",
      type: "image/jpeg",
    },
    genre: ["Casual", "Drawing", "Storytelling", "Cozy"],
    gamePlatform: ["Windows PC", "Android"],
    playMode: "SinglePlayer",
    applicationCategory: "Game",
    inLanguage: locale.languages.map((language) => language.code),
  },
  theme: {
    themeColor: "#1b2035",
    colorScheme: "dark",
    transition: "storybook-page-turn",
  },
} as const satisfies GameMeta;
