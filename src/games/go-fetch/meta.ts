import type { GameMeta } from "../types.ts";

// Go Fetch!'s entry in the game registry. Facts here are checked against the
// game project (see docs/MEDIA.md and data/facts.ts).
export const goFetch = {
  id: "go-fetch",
  name: "Go Fetch!",
  route: "go-fetch/",
  status: "in-development",
  statusLabel: "In development",
  visibility: "public",
  tagline: "Come for the fetch. Stay for your dog.",
  summary:
    "Throw the ball, then run after it with your dog. Every throw goes a little further, from your own backyard all the way to the Great Fetch Festival.",
  platforms: [
    {
      id: "steam",
      stage: "in-development",
      device: "Windows PC",
      note: "The complete game, with no ads at all.",
    },
    {
      id: "google-play",
      stage: "planned",
      device: "Android phones and tablets",
      note: "Planned as free to play.",
    },
    {
      id: "huawei-appgallery",
      stage: "planned",
      device: "Huawei phones and tablets",
      note: "Planned as free to play.",
    },
  ],
  // No store page exists yet, so there is nothing to link to.
  storeLinks: [],
  privacy:
    "The version being made for Steam needs no account and makes no connection of its own. Your dogs, their names and your progress are saved on your computer. The phone versions are only planned; if they show optional videos or sell anything, exactly what that involves will be written here before they come out.",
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
      "You throw, you both run. Collect biscuits on the way, spend them on longer throws, and see how far down the road the two of you can get.",
    action: "Meet the dogs",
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
      "Throw the ball, run after it with your dog, and go further every time. A cosy fetch game with six dogs to unlock and look after. In development for Steam.",
    image: {
      path: "games/go-fetch/share.jpg",
      width: 1200,
      height: 630,
      alt: "The Go Fetch! logo beside a golden retriever sitting in a sunny backyard, tongue out, with a basket of tennis balls.",
      type: "image/jpeg",
    },
    genre: ["Casual", "Incremental", "Pet", "Cozy"],
    // Where it is being made for today; phones are only planned.
    gamePlatform: ["Windows PC"],
    playMode: "SinglePlayer",
    applicationCategory: "Game",
    // Other languages join once people who speak them have checked them.
    inLanguage: ["en"],
  },
  theme: {
    themeColor: "#fff3dc",
    colorScheme: "light",
    transition: "fetch",
  },
} as const satisfies GameMeta;
