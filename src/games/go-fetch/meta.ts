import type { GameMeta } from "../types.ts";
import { languages } from "./data/languages.ts";

// Go Fetch!'s entry in the game registry. Facts here are checked against the
// game project (see docs/MEDIA.md and data/facts.ts).
export const goFetch = {
  id: "go-fetch",
  name: "Go Fetch!",
  route: "go-fetch/",
  // On launch day: "released" and "Out now". The wording on its page follows.
  status: "in-development",
  statusLabel: "In development",
  visibility: "public",
  tagline: "Come for the fetch. Stay for your dog.",
  summary:
    "Throw the ball and run after it with your dog. Upgrade your throw to go further each time, from your backyard all the way to the Great Fetch Festival.",
  platforms: [
    { id: "steam", device: "Windows PC" },
    { id: "google-play", device: "Android phones and tablets" },
    { id: "huawei-appgallery", device: "Huawei phones and tablets" },
  ],
  // One for each store page. Until its link is here, a store's badge is off.
  storeLinks: [],
  privacy:
    "On Steam the game needs no account and makes no connection of its own. Your dogs, their names and your progress are saved on your computer. On phones and tablets, the videos you can choose to watch and the things you can buy are covered by the privacy policy on the game's store page.",
  thumbnail: "games/go-fetch/thumbnail.webp",
  card: {
    poster: "games/go-fetch/card-poster.webp",
    video: [
      {
        src: "games/go-fetch/card.webm",
        type: 'video/webm; codecs="av01.0.08M.08"',
      },
      {
        src: "games/go-fetch/card.mp4",
        type: 'video/mp4; codecs="avc1.640028"',
      },
    ],
    label:
      "Dogs chasing a tennis ball down the road, past pastel houses, a riverside, a beach and a festival with bunting.",
    pitch:
      "Throw a ball and run after it with your dog. Collect biscuits along the way, then spend them on upgrades so you can go further next time.",
    sign: "Play fetch with your dog",
    action: "Meet the dogs",
    logo: {
      src: "games/go-fetch/go-fetch-logo-560.webp",
      width: 560,
      height: 317,
    },
    cutout: { src: "games/go-fetch/cutout.webp", width: 300, height: 480 },
    colors: {
      surface: "#fff3dc",
      ink: "#302c38",
      accent: "#ffc83d",
      accentInk: "#302c38",
    },
  },
  logo: "games/go-fetch/go-fetch-logo.png",
  favicon: "games/go-fetch/favicon.png",
  fonts: ["nunito-latin-wght-normal"],
  pressKit: "press/go-fetch-press-kit.zip",
  seo: {
    title: "Go Fetch! | Come for the fetch. Stay for your dog.",
    description:
      "A cosy game about playing fetch with your dog. Look after six different dogs and throw further every time. For PC, phones and tablets.",
    image: {
      path: "games/go-fetch/share.jpg",
      width: 1200,
      height: 630,
      alt: "The Go Fetch! logo beside a golden retriever sitting in a sunny backyard, tongue out, with a basket of tennis balls.",
      type: "image/jpeg",
    },
    genre: ["Casual", "Incremental", "Pet", "Cozy"],
    gamePlatform: ["Windows PC", "Android"],
    playMode: "SinglePlayer",
    applicationCategory: "Game",
    inLanguage: languages.map((language) => language.code),
  },
  theme: {
    themeColor: "#fff3dc",
    colorScheme: "light",
    transition: "fetch",
  },
} as const satisfies GameMeta;
