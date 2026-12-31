// Builds Once Upon a Doodle's press kit: a zip of the logo, icon, key art,
// screenshots and a fact sheet, all public material the website already
// shows, at full quality.
//
//   node scripts/media/once-upon-a-doodle/press-kit.mjs --work=<capture folder>
//
// Run import-assets.mjs and encode.mjs first. Screenshots come from the same
// recordings as the website's (see encode.mjs); nothing else of the game's
// is included. Once the capture folder has been cleared away, the screenshots
// are taken from the kit already built, so the facts can still be updated. Writes public/press/once-upon-a-doodle-press-kit.zip and
// src/games/once-upon-a-doodle/data/press-kit.json (its size and contents).
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { writeZip } from "../zip.mjs";

const root = resolve(fileURLToPath(new URL("../../..", import.meta.url)));
const args = Object.fromEntries(
  process.argv.slice(2).map((argument) => {
    const [key, ...value] = argument.replace(/^--/, "").split("=");
    return [key, value.length ? value.join("=") : true];
  }),
);
const work = resolve(args.work ?? join(tmpdir(), "brs-doodle-capture"));
const stills = join(work, "out");
const checks = join(work, "check");
const gamePublic = join(root, "public", "games", "once-upon-a-doodle");
const facts = JSON.parse(
  await readFile(
    join(root, "src", "games", "once-upon-a-doodle", "data", "books.json"),
    "utf8",
  ),
);

const { languages } = JSON.parse(
  await readFile(
    join(root, "src", "games", "once-upon-a-doodle", "data", "languages.json"),
    "utf8",
  ),
);
const kitFile = join(
  root,
  "public",
  "press",
  "once-upon-a-doodle-press-kit.zip",
);

/** The files in a kit this script wrote: stored entries, one after another. */
function readKit(zip) {
  const files = new Map();
  let at = 0;
  while (zip.readUInt32LE(at) === 0x04034b50) {
    const size = zip.readUInt32LE(at + 18);
    const nameLength = zip.readUInt16LE(at + 26);
    const start = at + 30 + nameLength + zip.readUInt16LE(at + 28);
    const name = zip.toString("utf8", at + 30, at + 30 + nameLength);
    files.set(
      name.slice(name.indexOf("/") + 1),
      zip.subarray(start, start + size),
    );
    at = start + size;
  }
  return files;
}
const previous = existsSync(stills) ? null : readKit(await readFile(kitFile));
if (previous)
  console.log(`No captures in ${stills}: screenshots from the kit.`);

/**
 * Text wrapped to the fact sheet's width, its lines indented by `indent`.
 * It never breaks at a no-break space, which prints as a space.
 */
function wrap(text, indent, width = 76) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const line = lines[lines.length - 1];
    if (line && indent + line.length + 1 + word.length > width)
      lines.push(word);
    else lines[lines.length - 1] = line ? `${line} ${word}` : word;
  }
  return lines.join("\n" + " ".repeat(indent)).replaceAll("\u00a0", " ");
}

const jpeg = (input) =>
  sharp(input).jpeg({ quality: 88, mozjpeg: true }).toBuffer();
const entries = [];
const add = (name, data) => entries.push({ name, data });

add(
  "once-upon-a-doodle-logo.png",
  await readFile(join(gamePublic, "once-upon-a-doodle-logo.png")),
);
add(
  "once-upon-a-doodle-icon-256.png",
  await readFile(join(gamePublic, "icon-256.png")),
);
add(
  "broken-robot-studios-logo.png",
  await readFile(
    join(root, "public", "studio", "broken-robot-studios-logo.png"),
  ),
);
add(
  "key-art/bedroom-1920x1080.jpg",
  await jpeg(join(gamePublic, "hero-room-poster.webp")),
);
add(
  "key-art/bedroom-with-logo-1200x630.jpg",
  await readFile(join(gamePublic, "share.jpg")),
);

const screenshots = [
  ["01-title-screen", join(stills, "night-knight-title.png")],
  ["02-choosing-a-book", join(stills, "night-knight-select.png")],
  ["03-drawing-a-lantern", join(stills, "night-knight-page1-drawn.png")],
  ["04-drawing-a-bridge", join(stills, "night-knight-page2-drawn.png")],
  [
    "05-the-bridge-in-the-story",
    join(stills, "night-knight-page2-reaction.png"),
  ],
  ["06-drawing-a-dragon", join(stills, "night-knight-page4-drawn.png")],
  [
    "07-the-shield-in-the-story",
    join(stills, "night-knight-page5-reaction.png"),
  ],
  [
    "08-a-banana-instead-of-a-sword",
    join(stills, "compare-banana-reaction-late.png"),
  ],
  ["09-drawing-a-cauldron", join(stills, "night-witch-page2-drawn.png")],
  ["10-drawing-a-cat", join(stills, "night-witch-page4-drawn.png")],
  ["11-my-storybooks", join(checks, "library", "library_04_books.png")],
  ["12-sticker-album", join(checks, "album", "album_08_endings.png")],
];
for (const [name, file] of screenshots) {
  const entry = `screenshots/${name}.jpg`;
  if (previous && !previous.has(entry))
    throw new Error(`${entry} is not in the kit`);
  add(entry, previous ? previous.get(entry) : await jpeg(file));
}

const t = facts.totals;
add(
  "fact-sheet.txt",
  Buffer.from(
    `ONCE UPON A DOODLE: FACT SHEET

Developer      Broken Robot Studios, an independent studio of one developer
               in South Africa
Status         In development. No release date or price announced.
Platform       Steam, for Windows 10 and 11 (64-bit). Tablets (Google Play and
               Huawei AppGallery) are being explored, not promised.
Business       One price, paid once. No ads, subscriptions, energy timers or
               purchases inside the game.
Controls       Mouse and keyboard
Players        Single player
Languages      ${wrap(`${languages.length}: ${languages.map((language) => language.english.replaceAll(" ", "\u00a0")).join(", ")}`, 15)}
Online         No account, no internet connection, no ads
Website        https://brokenrobotstudio.co.za/once-upon-a-doodle/
Community      https://discord.gg/Djedac2bMb
Press contact  hello@brokenrobotstudio.co.za

IN ONE LINE
A dad reads his child a bedtime story, but the pictures are missing. Draw
them yourself, and the book uses exactly what you drew.

ABOUT
It's bedtime. Dad has the book, the blanket is up to the chin, and every
picture in the book is missing. So you draw them: the knight's sword, the
witch's cauldron, the monster under the bed. Whatever you draw goes into the
story exactly as you drew it, and Dad and the child talk about it while you
draw. Draw something the book didn't ask for, and the story notices. What
you draw decides how the night ends.

FEATURES
- ${t.books} storybooks with 6 drawings each: ${t.drawings} pictures to draw
- ${t.endings} endings to find
- Crayons in 16 colours, three sizes, paint, an eraser and as much undo as
  you like
- Recognises drawings on your own computer; nobody is ever told their
  drawing is wrong
- Every finished night stays on the shelf as a storybook to watch again, or
  to share as a picture or a little storybook file
- ${t.stickers} stickers to collect in the sticker album
- Playable in ${languages.length} languages
- Text size up to 150%, text speed, high contrast, reduced motion and full
  keyboard control

IN THIS KIT
- Logo (PNG, transparent) and app icon
- Key art: the title screen's bedroom, recorded in the game
- 12 screenshots, recorded in the game at 1920 x 1080. The drawings in them
  are the game's own sample doodles, drawn on its canvas.

Everything here may be used for coverage of Once Upon a Doodle. Questions,
interviews or anything else: hello@brokenrobotstudio.co.za
`.replaceAll("\n", "\r\n"),
  ),
);

const zip = writeZip("once-upon-a-doodle-press-kit", entries);

await mkdir(join(root, "public", "press"), { recursive: true });
await writeFile(
  join(root, "public", "press", "once-upon-a-doodle-press-kit.zip"),
  zip,
);
await writeFile(
  join(root, "src", "games", "once-upon-a-doodle", "data", "press-kit.json"),
  JSON.stringify(
    {
      file: "press/once-upon-a-doodle-press-kit.zip",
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
