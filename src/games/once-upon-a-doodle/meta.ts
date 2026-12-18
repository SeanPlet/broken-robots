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
  featured: true,
  tagline: "Every drawing tells a different story.",
  summary:
    "A dad reads his child a bedtime story, but the pictures are missing. Draw them yourself, and the book uses exactly what you drew.",
  platforms: ["Windows PC"],
  // The game has no Steam App ID yet, so there is no store page to link to.
  storeLinks: [],
  thumbnail: "games/once-upon-a-doodle/thumbnail.webp",
  logo: "games/once-upon-a-doodle/once-upon-a-doodle-logo.png",
  favicon: "games/once-upon-a-doodle/favicon.png",
  hero: {
    poster: "games/once-upon-a-doodle/hero-room-poster.webp",
    video: [
      {
        src: "games/once-upon-a-doodle/hero-room.webm",
        type: 'video/webm; codecs="av01.0.08M.08"',
      },
      {
        src: "games/once-upon-a-doodle/hero-room-hevc.mp4",
        type: 'video/mp4; codecs="hvc1.1.6.L120.90"',
      },
      {
        src: "games/once-upon-a-doodle/hero-room.mp4",
        type: 'video/mp4; codecs="avc1.640028"',
      },
    ],
  },
  seo: {
    title: "Once Upon a Doodle | A bedtime story you draw yourself",
    description:
      "A dad reads a bedtime story, but the pictures are missing. Draw them yourself and the book uses exactly what you drew. A cozy storytelling game for PC.",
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
