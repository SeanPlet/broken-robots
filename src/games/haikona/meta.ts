import type { GameMeta } from "../types.ts";
import { languages } from "./data/languages.ts";

// Haikona!'s entry in the game registry. Facts here are checked against the
// game project (see docs/MEDIA.md and data/facts.ts).
export const haikona = {
  id: "haikona",
  name: "Haikona!",
  route: "haikona/",
  status: "in-development",
  statusLabel: "In development",
  // Behind the feature toggle. To put it on the live site, see "Releasing a
  // game" in docs/ARCHITECTURE.md.
  visibility: "unreleased",
  tagline: "The card game that won’t stay on the table.",
  summary:
    "Match cards with three friends, mess up everybody’s plans, and hold on tight when the table flips over into one of twelve minigames.",
  platforms: [
    { id: "steam", device: "Windows PC" },
    { id: "google-play", device: "Android phones and tablets" },
    { id: "huawei-appgallery", device: "Huawei phones and tablets" },
  ],
  // One for each store page. Until its link is here, a store's badge is off.
  storeLinks: [],
  privacy:
    "You can play against the computer without telling the game anything about yourself. In a party, your friends see the name and the picture you play with. The privacy policy on the game’s store page covers the rest.",
  thumbnail: "games/haikona/thumbnail.webp",
  card: {
    poster: "games/haikona/card-poster.webp",
    video: [
      {
        src: "games/haikona/card.webm",
        type: 'video/webm; codecs="av01.0.08M.08"',
      },
      {
        src: "games/haikona/card.mp4",
        type: 'video/mp4; codecs="avc1.640028"',
      },
    ],
    label:
      "Four animals play cards at a round table. Then it flips over, and they roll about on boulders and dodge giant bowling balls.",
    pitch:
      "Be the first to get rid of your cards. Swap hands, skip your friends, and win the minigames to throw away even more.",
    sign: "Play cards, cause chaos",
    action: "See the cards",
    logo: {
      src: "games/haikona/haikona-logo-560.webp",
      width: 560,
      height: 294,
    },
    cutout: { src: "games/haikona/cutout.webp", width: 272, height: 400 },
    colors: {
      surface: "#fff6e3",
      ink: "#2b1a12",
      accent: "#ffd23f",
      accentInk: "#2b1a12",
    },
  },
  crossing: { src: "games/haikona/crossing.webp", width: 192, height: 320 },
  logo: "games/haikona/haikona-logo.png",
  favicon: "games/haikona/favicon.png",
  fonts: ["titan-one-latin-400-normal", "fredoka-latin-wght-normal"],
  seo: {
    title: "Haikona! | The card game that won’t stay on the table.",
    description:
      "A party card game for four, with twelve minigames and ten animals to play as. Play with friends or against the computer. For PC, phones and tablets.",
    image: {
      path: "games/haikona/share.jpg",
      width: 1200,
      height: 630,
      alt: "The Haikona! logo over three cards, beside a duck, a frog, a pig and a penguin standing on a big round table.",
      type: "image/jpeg",
    },
    genre: ["Card Game", "Party", "Casual"],
    gamePlatform: ["Windows PC", "Android"],
    playMode: "MultiPlayer",
    applicationCategory: "Game",
    inLanguage: languages.map((language) => language.code),
  },
  theme: {
    themeColor: "#106e6c",
    colorScheme: "light",
    transition: "deal",
  },
} as const satisfies GameMeta;
