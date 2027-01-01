import achievementList from "./achievements.json" with { type: "json" };

// What the page says is in the game, checked against the game's own files
// (game.js, looks.js and art/achievements.json).

export interface Card {
  id: string;
  /** Its picture in media/cards. */
  picture: string;
  name: string;
  does: string;
}

/** One of each kind of card, in the order the page fans them out. */
export const cards: readonly Card[] = [
  {
    id: "number",
    picture: "card-num-blue-7",
    name: "Numbers",
    does: "Match the colour or the number. If you have two that are exactly the same, play them together.",
  },
  {
    id: "skip",
    picture: "card-skip-green",
    name: "Skip",
    does: "The next player misses their turn.",
  },
  {
    id: "reverse",
    picture: "card-reverse-yellow",
    name: "Reverse",
    does: "Play goes back the other way.",
  },
  {
    id: "plus2",
    picture: "card-plus2-red",
    name: "+2",
    does: "The next player picks up 2, unless they add a +2 of their own and pass it on.",
  },
  {
    id: "plus4",
    picture: "card-plus4-any",
    name: "+4",
    does: "Goes on anything, and you choose the next colour. Only another +4 can pass it on.",
  },
  {
    id: "no",
    picture: "card-no-any",
    name: "Haikona!",
    does: "Somebody wants you to pick up? No way. It stops a +2 or a +4, however high the pile is.",
  },
  {
    id: "wild",
    picture: "card-wild-any",
    name: "Any Colour",
    does: "Goes on anything, and you choose the next colour.",
  },
  {
    id: "swap",
    picture: "card-swap-blue",
    name: "Swap Hands",
    does: "Choose somebody and trade all your cards for theirs.",
  },
  {
    id: "storm",
    picture: "card-storm-green",
    name: "Pass Hands",
    does: "Everybody passes their whole hand to the next player.",
  },
  {
    id: "duel",
    picture: "card-duel-yellow",
    name: "Challenge",
    does: "Choose a rival and settle it in a minigame. Everyone else guesses who will win.",
  },
  {
    id: "party",
    picture: "card-party-red",
    name: "Everybody",
    does: "The table flips over and all four of you play a minigame.",
  },
];

/** The minigames, as the game names and explains them. */
export const minigames = [
  {
    id: "boulder",
    name: "Boulder Bash",
    how: "Roll your boulder and smash the others off the edge.",
  },
  {
    id: "tip",
    name: "Tippy Table",
    how: "The table tips towards the weight. Don’t slide off.",
  },
  {
    id: "sweep",
    name: "Big Sweep",
    how: "Jump the spinning bars. They get faster.",
  },
  {
    id: "bowl",
    name: "Bowled Over",
    how: "You are the bowling pins. Dodge the giant balls.",
  },
  {
    id: "belly",
    name: "Belly Ball",
    how: "Guard your goal and knock the giant ball into theirs.",
  },
  {
    id: "dodge",
    name: "Dodge This!",
    how: "One of you runs. Everyone else throws cards.",
  },
  {
    id: "rain",
    name: "Look Out!",
    how: "Cards fall from the sky. Keep off the red rings.",
  },
  {
    id: "bump",
    name: "Bumper Brawl",
    how: "Knock the others off the mat while it shrinks.",
  },
  {
    id: "potato",
    name: "Hot Potato",
    how: "Got the bomb? Run into somebody to pass it on.",
  },
  {
    id: "spots",
    name: "Safe Spot",
    how: "When the music stops, grab a spot. There is one too few.",
  },
  {
    id: "stars",
    name: "Star Grab",
    how: "Grab the most stars. Bump people to make them drop some.",
  },
  {
    id: "crumble",
    name: "Crumble",
    how: "The floor breaks where you stand, so keep moving.",
  },
] as const;

export type MinigameId = (typeof minigames)[number]["id"];

/** The ten animals: `back` is the colour behind each one in the game. */
export const animals = [
  { id: "frog", name: "Frog", back: "#21bab2" },
  { id: "duck", name: "Duck", back: "#1f78e0" },
  { id: "pig", name: "Pig", back: "#2fa83c" },
  { id: "penguin", name: "Penguin", back: "#ff7a59" },
  { id: "croc", name: "Croc", back: "#ffb52e" },
  { id: "ox", name: "Ox", back: "#6cc7ff" },
  { id: "lion", name: "Lion", back: "#e0457b" },
  { id: "raccoon", name: "Raccoon", back: "#3fc46b" },
  { id: "elephant", name: "Elephant", back: "#ffcf3f" },
  { id: "bunny", name: "Bunny", back: "#ff6f91" },
] as const;

export type AnimalId = (typeof animals)[number]["id"];

/** Pictures of each animal: as it is, then in three outfits. */
export const outfitsEach = 3;

/** How many of each thing there is to wear or play with. */
export const looks = {
  hats: 12,
  faces: 5,
  necks: 4,
  cardBacks: ["classic", "candy", "pizza", "lava", "space"],
  dances: 5,
} as const;

export const achievements: readonly {
  picture: string;
  name: string;
  text: string;
}[] = achievementList;
