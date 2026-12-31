// Builds Go Fetch!'s press kit: a zip of the logo, icon, key art, screenshots,
// the gameplay film and a fact sheet, all public material the website already
// shows.
//
//   node scripts/media/go-fetch/press-kit.mjs --work=<capture folder>
//
// Run encode.mjs first. The screenshots are the same captures the website's
// own were made from. Writes public/press/go-fetch-press-kit.zip and
// src/games/go-fetch/data/press-kit.json (its size and contents).
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { writeZip } from "../zip.mjs";

const root = resolve(fileURLToPath(new URL("../../..", import.meta.url)));
const work = process.argv
  .find((argument) => argument.startsWith("--work="))
  ?.slice(7);
if (!work) throw new Error("Say where the captures are (--work).");
const game = join(root, "src", "games", "go-fetch");
const gamePublic = join(root, "public", "games", "go-fetch");
const facts = JSON.parse(await readFile(join(game, "data", "game.json")));

const jpeg = (input) =>
  sharp(input).jpeg({ quality: 88, mozjpeg: true }).toBuffer();
const entries = [];
const add = (name, data) => entries.push({ name, data });

add("go-fetch-logo.png", await readFile(join(gamePublic, "go-fetch-logo.png")));
add("go-fetch-icon.png", await readFile(join(gamePublic, "favicon.png")));
add(
  "broken-robot-studios-logo.png",
  await readFile(
    join(root, "public", "studio", "broken-robot-studios-logo.png"),
  ),
);
add(
  "key-art/backyard-2560x1440.jpg",
  await jpeg(join(gamePublic, "yard-2560.webp")),
);
add(
  "key-art/golden-retriever-with-logo-1200x630.jpg",
  await readFile(join(gamePublic, "share.jpg")),
);

const screenshots = [
  ["01-home", "home.png"],
  ["02-a-throw", "throw/0024.jpg"],
  ["03-dog-park", "dog_park_play.png"],
  ["04-neighbourhood", "neighbourhood_play.png"],
  ["05-riverside", "riverside_play.png"],
  ["06-woodland", "woodland_play.png"],
  ["07-coast", "coast_play.png"],
  ["08-great-fetch-festival", "festival_play.png"],
  ["09-the-six-dogs", "dogs.png"],
  ["10-bath-time", "bath/0060.jpg"],
  ["11-upgrades", "upgrades.png"],
  ["12-trying-on-a-hat", "shop_hats.png"],
];
for (const [name, file] of screenshots)
  add(`screenshots/${name}.jpg`, await jpeg(join(work, file)));
add(
  "go-fetch-gameplay.mp4",
  await readFile(join(game, "media", "film", "gameplay.mp4")),
);

const metres = (value) => `${value.toLocaleString("en-US")} m`;
add(
  "fact-sheet.txt",
  Buffer.from(
    `GO FETCH!: FACT SHEET

Developer      Broken Robot Studios, an independent studio of one developer
               in South Africa
Status         In development. No release date or price announced.
Platforms      Steam (Windows PC) is in development. Google Play and Huawei
               AppGallery are planned.
Business       On Steam: no ads and nothing to buy inside the game. On phones
               and tablets the plan is to make it free to play, with optional
               video ads and cosmetic purchases. None of this is in the game
               yet.
Controls       Keyboard, mouse, controller or touch
Players        Single player
Online         No account and no internet connection needed to play
Website        https://brokenrobotstudio.co.za/go-fetch/
Community      https://discord.gg/Djedac2bMb
Press contact  hello@brokenrobotstudio.co.za

IN ONE LINE
Come for the fetch. Stay for your dog.

ABOUT
Throw the ball and run after it with your dog. Upgrade your throw to go
further each time, from your backyard all the way to the Great Fetch Festival.
Collect biscuits along the way and spend them on longer throws, a faster dog
and better gear. Between throws you can stroke, feed, bath and brush your dog.
Each dog has five hearts to fill, and learns a new trick with every heart.
They won't get hungry or sad if you stop playing for a while, and you never
lose any friendship.

IN THE GAME TODAY
- ${facts.dogs.length} dogs: golden retriever, corgi, dachshund, cocker spaniel, border collie
  and husky
- 8 places along one road of ${metres(facts.goal)}, then Endless Fetch up to ${metres(facts.endless)}
- ${facts.upgrades.length} upgrades in four branches, three toys and three launchers
- Four ways to look after a dog, and five tricks to learn
- ${Object.values(facts.looks).flat().length} looks for the dogs, the ball and the yard, bought only with tags
  earned by playing
- ${facts.achievements.length} achievements in the game's own list
- Relaxed Fetch (steers, jumps and uses Zoomies for you), larger text, reduced
  motion and controls you can change

PLANNED, NOT IN THE GAME YET
- Steam achievements and Steam Cloud saves
- The Google Play and Huawei AppGallery versions

IN THIS KIT
- Logo (PNG, transparent) and app icon
- Key art: the backyard from the home screen, and the golden retriever with
  the logo
- ${screenshots.length} screenshots and a film without sound, recorded in the game

Everything here may be used for coverage of Go Fetch!. Questions, interviews
or anything else: hello@brokenrobotstudio.co.za
`.replaceAll("\n", "\r\n"),
  ),
);

const zip = writeZip("go-fetch-press-kit", entries);
await mkdir(join(root, "public", "press"), { recursive: true });
await writeFile(join(root, "public", "press", "go-fetch-press-kit.zip"), zip);
await writeFile(
  join(game, "data", "press-kit.json"),
  JSON.stringify(
    {
      file: "press/go-fetch-press-kit.zip",
      bytes: zip.length,
      screenshots: screenshots.length,
      contents: entries.map((entry) => entry.name),
    },
    null,
    2,
  ) + "\n",
);
console.log(
  `Press kit: ${entries.length} files, ${(zip.length / 1048576).toFixed(1)} MB`,
);
