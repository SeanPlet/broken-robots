// Records Haikona! for the website, from the running prototype: a match, each
// minigame, the lobby, the shop, and the animals and cards by themselves.
//
//   node scripts/media/haikona/capture.mjs --game=<dodge_this folder> --work=<capture folder> [--only=match,mini-boulder,...]
//
// Everything is the game as it is. Nothing is drawn over it, and the game's
// folder is only read. Computer players are in all four seats.
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { openGame } from "./stage.mjs";

const args = Object.fromEntries(
  process.argv.slice(2).map((argument) => {
    const [key, ...value] = argument.replace(/^--/, "").split("=");
    return [key, value.join("=")];
  }),
);
if (!args.game || !args.work)
  throw new Error("Say where the game (--game) and the captures (--work) are.");
const gameDir = resolve(args.game);
const work = resolve(args.work);
const FPS = 30;

// [animal, name, hat, face, neck, card back]: who sits at the table. Every
// one of the ten animals is in the footage somewhere.
const casts = {
  first: [
    ["frog", "You", "", "", "", "classic"],
    ["duck", "Duck", "prop", "", "", "candy"],
    ["pig", "Pig", "", "", "bow", "pizza"],
    ["penguin", "Penguin", "", "specs", "scarf", "space"],
  ],
  second: [
    ["bunny", "You", "", "", "scarf", "candy"],
    ["ox", "Ox", "cowboy", "", "", "lava"],
    ["lion", "Lion", "", "shades", "", "classic"],
    ["raccoon", "Raccoon", "", "", "cape", "space"],
  ],
  third: [
    ["croc", "You", "party", "", "", "pizza"],
    ["elephant", "Elephant", "", "", "bow", "space"],
    ["penguin", "Penguin", "beanie", "", "", "lava"],
    ["bunny", "Bunny", "flower", "", "", "candy"],
  ],
  fourth: [
    ["lion", "You", "crown", "", "", "lava"],
    ["frog", "Frog", "", "stars", "", "classic"],
    ["raccoon", "Raccoon", "wizard", "", "", "space"],
    ["pig", "Pig", "", "tache", "", "pizza"],
  ],
};
const minis = {
  boulder: "first",
  tip: "second",
  sweep: "third",
  bowl: "fourth",
  belly: "first",
  dodge: "third",
  rain: "second",
  bump: "fourth",
  potato: "first",
  spots: "second",
  stars: "fourth",
  crumble: "third",
};

/** Takes from whole matches: [seed, from second, how many seconds, cast]. */
const matches = {
  // A turn goes round, and somebody is skipped.
  table: [11, 3, 9, "first"],
  // A +2 comes at you. You say no.
  block: [6, 31.5, 7.4, "first"],
  // A card starts a fight, and the table flips over.
  flip: [12, 3.8, 9, "fourth"],
  // Two hands change places.
  swap: [3, 10.7, 6, "second"],
};

const size = { width: 1280, height: 720 };

async function shoot(game, folder, seconds) {
  await mkdir(join(work, folder), { recursive: true });
  for (let frame = 0; frame < seconds * FPS; frame++) {
    await game.step();
    await writeFile(
      join(work, folder, `${String(frame).padStart(4, "0")}.jpg`),
      await game.page.screenshot({ type: "jpeg", quality: 94 }),
    );
  }
  console.log(`  ${folder}: ${seconds} s`);
}

const takes = {};

for (const [name, [seed, from, seconds, cast]] of Object.entries(matches))
  takes[name] = async () => {
    const game = await openGame(gameDir, {
      ...size,
      options: { bots: [0.8, 0.5, 0.5, 0.5] },
    });
    await game.page.evaluate(
      ([seed, from, cast]) => {
        window.seat(cast);
        window.DODGE.begin(seed);
        window.skip(from);
      },
      [seed, from, casts[cast]],
    );
    await shoot(game, name, seconds);
    await game.browser.close();
  };

for (const [id, cast] of Object.entries(minis))
  takes[`mini-${id}`] = async () => {
    const game = await openGame(gameDir, {
      ...size,
      options: { bots: [1, 0.35, 0.35, 0.35] },
    });
    // Plays it a few times without drawing, and keeps the six seconds in
    // which the most happens while you are still in it.
    const best = await game.page.evaluate(
      ([id, cast]) => {
        window.seat(cast);
        const big = ["fall", "goal", "boom", "launch", "land", "star", "pass"];
        const small = ["bump", "kick", "bonk", "jump", "dash", "clack"];
        const play = (seed) => {
          window.DODGE.begin(id === "dodge" ? seed * 2 + 1 : seed, id);
          window.follow();
        };
        window.playMini = play;
        let top = [-1, 1, 3];
        for (let seed = 1; seed <= 5; seed++) {
          play(seed);
          const { game } = window.DODGE;
          let start = 0;
          let out = 1e9;
          let t = 0;
          while (t < 50 && game.phase !== "after" && game.phase !== "over") {
            window.DODGE.frame(1 / 30);
            t += 1 / 30;
            window.at = t;
            if (game.phase === "mini") {
              start ||= t;
              if (game.body(0)?.out) out = Math.min(out, t);
            } else if (start) break;
          }
          for (
            let from = start + 0.5;
            from + 6 < Math.min(t, out);
            from += 0.5
          ) {
            let score = 0;
            for (const [when, type] of window.events)
              if (when > from + 0.5 && when < from + 5.5)
                score += big.includes(type)
                  ? 3
                  : small.includes(type)
                    ? 0.5
                    : 0;
            if (score > top[0]) top = [score, seed, from];
          }
        }
        return top;
      },
      [id, casts[cast]],
    );
    console.log(`  mini-${id}: score ${best[0]}, seed ${best[1]}`);
    await game.page.evaluate(([, seed, from]) => {
      window.playMini(seed);
      for (let t = 0; t < from; t += 1 / 30) window.DODGE.frame(1 / 30);
    }, best);
    await shoot(game, `mini-${id}`, 6);
    await game.browser.close();
  };

// The four on the menu, without the menu: the picture the page opens with.
takes.hero = async () => {
  const game = await openGame(gameDir, { width: 1920, height: 1080 });
  await game.page.evaluate((cast) => {
    // Hidden, not taken out: the stage makes room for the menu beside it.
    document.getElementById("ui").style.visibility = "hidden";
    for (const id of ["start", "chip", "purse", "gear", "mute"])
      document.getElementById(id).style.visibility = "hidden";
    // And a little more room than the game's own menu needs.
    document.getElementById("start").style.setProperty("--w", "40vw");
    window.DODGE.lobby.show("start");
    window.seat(cast);
    window.skip(4);
  }, casts.first);
  await shoot(game, "hero", 6);
  await game.browser.close();
};

// Where a match is set up, and the shop: one picture of each, standing still.
// A later one of the shop can catch the animal in a jump, with its hat off.
takes.screens = async () => {
  const game = await openGame(gameDir, size);
  await mkdir(join(work, "screens"), { recursive: true });
  for (const [index, open] of [
    `lobby.show("lobby"); skip(3)`,
    `lobby.openShop("lobby", "hat"); DODGE.lobby.tryOn("hat", "pirate"); skip(1)`,
  ].entries()) {
    await game.page.evaluate(`DODGE.${open}`);
    for (let frame = 0; frame < 20; frame++) await game.step();
    await writeFile(
      join(work, "screens", `${String(index).padStart(4, "0")}.jpg`),
      await game.page.screenshot({ type: "jpeg", quality: 94 }),
    );
  }
  await game.browser.close();
};

const wanted = args.only ? args.only.split(",") : Object.keys(takes);
for (const name of wanted) {
  if (!takes[name]) throw new Error(`No take called ${name}`);
  const started = Date.now();
  await takes[name]();
  console.log(`  ${name} took ${Math.round((Date.now() - started) / 1000)} s`);
}
