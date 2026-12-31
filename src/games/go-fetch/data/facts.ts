import game from "./game.json" with { type: "json" };

// What the site says about Go Fetch!, in one place. Numbers, names and
// effects come from the game's own files (game.json, written by
// scripts/media/go-fetch/encode.mjs); the rest was checked by hand against
// the game, as noted beside each fact.

export const facts = game;

export type DogId =
  | "golden-retriever"
  | "corgi"
  | "dachshund"
  | "cocker-spaniel"
  | "border-collie"
  | "husky";

export interface Dog {
  id: DogId;
  name: string;
  /** The first good fetch that brings this dog home, in metres. */
  metres: number;
  nature: string;
  about: string;
  treat: "cheese" | "chicken" | "apple" | "carrot";
  spot: string;
  suggestion: string;
}

/** Natures and favourites: scripts/core/fetch_friendship.gd, docs/DOGS.md. */
const natures: Record<DogId, Omit<Dog, "id" | "name" | "metres">> = {
  "golden-retriever": {
    nature: "Affectionate and cheerful",
    about:
      "Your first dog. Loves being patted and wags at pretty much everything.",
    treat: "cheese",
    spot: "Tummy",
    suggestion: "Sunny",
  },
  corgi: {
    nature: "Playful and cheeky",
    about:
      "A small dog with very big ears. Spins on the spot when they get excited.",
    treat: "chicken",
    spot: "Back",
    suggestion: "Crumpet",
  },
  dachshund: {
    nature: "Curious, with a mind of their own",
    about: "Will follow an interesting smell just about anywhere.",
    treat: "apple",
    spot: "Ears",
    suggestion: "Biltong",
  },
  "cocker-spaniel": {
    nature: "Gentle and expressive",
    about: "Tilts their head when you talk, as if they’re really listening.",
    treat: "carrot",
    spot: "Ears",
    suggestion: "Rusty",
  },
  "border-collie": {
    nature: "Alert and keen",
    about:
      "Never takes their eyes off the ball, and is always ready for the next throw.",
    treat: "apple",
    spot: "Head",
    suggestion: "Domino",
  },
  husky: {
    nature: "Dramatic and talkative",
    about:
      "Has something to say about everything. You’ll need a very long throw to unlock this one.",
    treat: "chicken",
    spot: "Back",
    suggestion: "Koda",
  },
};

export const dogs: readonly Dog[] = game.dogs.map((dog) => ({
  ...natures[dog.id as DogId],
  id: dog.id as DogId,
  name: dog.name,
  metres: dog.metres,
}));

export interface Place {
  id: string;
  name: string;
  from: number;
  to: number;
  about: string;
  /** What the footage shows. */
  label: string;
}

/** Areas and where they begin: data/tuning.json, "regions". */
export const places: readonly Place[] = [
  {
    id: "backyard",
    name: "Backyard",
    from: 0,
    to: 40,
    about: "Your first few throws land here, just outside your house.",
    label: "A golden retriever runs out of the backyard gate after the ball.",
  },
  {
    id: "dog-park",
    name: "Dog Park",
    from: 40,
    to: 150,
    about: "There are bars to jump over and hoops to run through.",
    label:
      "A golden retriever chases the ball through the dog park towards a striped bar.",
  },
  {
    id: "neighbourhood",
    name: "Neighbourhood",
    from: 150,
    to: 350,
    about:
      "Run past colourful houses and white fences. Go through a lime hoop for a free sprint.",
    label: "A golden retriever runs past pastel houses and picket fences.",
  },
  {
    id: "riverside",
    name: "Riverside",
    from: 350,
    to: 650,
    about: "Follow the river past willow trees, picnics and a wooden bridge.",
    label: "A cocker spaniel runs beside the river and its wooden bridge.",
  },
  {
    id: "woodland",
    name: "Woodland",
    from: 650,
    to: 1000,
    about:
      "A shady path through tall trees, with toadstools and bird houses along the way.",
    label: "A border collie runs through the shade of tall trees.",
  },
  {
    id: "countryside",
    name: "Countryside",
    from: 1000,
    to: 1500,
    about: "Open farmland with windmills, red barns, sunflowers and sheep.",
    label: "A border collie runs past a windmill, red barns and sheep.",
  },
  {
    id: "coast",
    name: "Coast",
    from: 1500,
    to: 2200,
    about:
      "Run along the boardwalk with the sea on one side and beach huts on the other.",
    label: "A husky runs along the boardwalk beside the sea and beach huts.",
  },
  {
    id: "festival",
    name: "Great Fetch Festival",
    from: 2200,
    to: 3000,
    about:
      "The big finish, with bunting, a Ferris wheel and a crowd of dogs cheering you on.",
    label: "A husky runs under festival bunting while other dogs cheer.",
  },
];

/** docs and scripts/core/fetch_text.gd; the translations are still being checked. */
export const languages = [
  "English",
  "German",
  "Spanish",
  "French",
  "Brazilian Portuguese",
  "Japanese",
  "Korean",
  "Simplified Chinese",
] as const;

/** As the game writes distances ("Fetch 1,000 metres"), kept on one line. */
export const metres = (value: number) =>
  `${value.toLocaleString("en-US")}\u00a0m`;
