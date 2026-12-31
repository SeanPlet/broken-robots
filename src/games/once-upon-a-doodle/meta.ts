import type { GameMeta } from "../types.ts";
import locale from "./data/languages.json" with { type: "json" };

// Once Upon a Doodle's entry in the game registry. Facts here are checked
// against the game project (see docs/MEDIA.md and data/facts.ts).
export const onceUponADoodle = {
  id: "once-upon-a-doodle",
  name: "Once Upon a Doodle",
  route: "once-upon-a-doodle/",
  status: "in-development",
  statusLabel: "In development",
  visibility: "public",
  tagline: "Every drawing tells a different story.",
  summary:
    "A dad reads his child a bedtime story, but the pictures are missing. Draw them yourself, and the book uses exactly what you drew.",
  platforms: [
    {
      id: "steam",
      stage: "in-development",
      device: "Windows PC",
      note: "Where it comes out first. Draw with a mouse.",
    },
    {
      id: "google-play",
      stage: "exploring",
      device: "Android tablets",
      note: "Drawing with a finger or a pen has to feel right first.",
    },
    {
      id: "huawei-appgallery",
      stage: "exploring",
      device: "Huawei tablets",
      note: "The same question, on Huawei’s own tablets.",
    },
  ],
  // The game has no Steam App ID yet, so there is no store page to link to.
  storeLinks: [],
  privacy:
    "The version being made for Steam needs no account and makes no connection of its own. Drawings and storybooks stay on your computer, and nothing is shared unless you save a file and send it to somebody yourself.",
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
    action: "Open the storybook",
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
      "A dad reads a bedtime story, but the pictures are missing. Draw them yourself and the book uses exactly what you drew. A cozy storytelling game in development for Steam.",
    image: {
      path: "games/once-upon-a-doodle/share.jpg",
      width: 1200,
      height: 630,
      alt: "Once Upon a Doodle: Dad and his child reading a storybook in bed under a patchwork quilt, with the game's crayon logo.",
      type: "image/jpeg",
    },
    genre: ["Casual", "Drawing", "Storytelling", "Cozy"],
    gamePlatform: ["Windows PC"],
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
