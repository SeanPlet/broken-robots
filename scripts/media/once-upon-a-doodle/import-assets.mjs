// Brings Once Upon a Doodle's own artwork and facts into the website, so the
// site is built from the game itself rather than from imitations of it.
//
//   node scripts/media/once-upon-a-doodle/import-assets.mjs [--game=<project>]
//
// The game project is only read. Everything copied is the game's shipped,
// public-facing art (its UI, book covers, stickers, logo and icon); nothing
// from its documents, tools or builds. Output goes to
// src/games/once-upon-a-doodle/assets (bundled, fingerprinted) and to
// public/games/once-upon-a-doodle (stable names for share cards and press).
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(fileURLToPath(new URL("../../..", import.meta.url)));
const args = Object.fromEntries(
  process.argv.slice(2).map((argument) => {
    const [key, ...value] = argument.replace(/^--/, "").split("=");
    return [key, value.length ? value.join("=") : true];
  }),
);
const game = resolve(
  args.game ?? join(homedir(), "Documents", "once-upon-a-doodle"),
);
const content = join(game, "content");
const art = join(content, "assets");
const out = join(root, "src", "games", "once-upon-a-doodle", "assets");
const data = join(root, "src", "games", "once-upon-a-doodle", "data");
const publicDir = join(root, "public", "games", "once-upon-a-doodle");

if (!existsSync(join(game, "project.godot")))
  throw new Error(`No Godot project at ${game}`);

const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));
const sources = [];

async function webp(
  source,
  target,
  { width, quality = 88, lossless = false } = {},
) {
  const file = join(out, target);
  await mkdir(dirname(file), { recursive: true });
  let image = sharp(join(art, source));
  if (width) image = image.resize({ width, withoutEnlargement: true });
  await image
    .webp({ quality, alphaQuality: 100, lossless, effort: 6 })
    .toFile(file);
  sources.push([
    `content/assets/${source}`,
    `src/games/once-upon-a-doodle/assets/${target}`,
  ]);
}

await rm(out, { recursive: true, force: true });

// The game's painted 9-slice UI: buttons, panels, the speech bubble, tools.
for (const name of [
  "button_leaf",
  "button_paper",
  "button_wood",
  "panel_paper",
  "panel_wood",
  "panel_night",
  "bubble",
  "tail",
  "tool",
  "tool_on",
  "swatch",
  "swatch_ring",
  "focus",
  "pencil",
  "eraser",
  "shelf",
  "bookcase",
  "ending_page",
  "ending_seal",
  "ending_star",
  "ending_star_hidden",
  "step_done",
  "step_now",
  "step_todo",
])
  await webp(`ui/${name}.png`, `ui/${name.replaceAll("_", "-")}.webp`);
// The pencil mascot's sprite sheet (8 × 2 frames of 160 px) stays lossless:
// its frames are stepped through, and blur between them would show.
await webp("ui/mascot.png", "ui/mascot.webp", { lossless: true });
for (const name of ["moon", "bunny", "logo"])
  await webp(`ui/${name}.webp`, `ui/${name}.webp`, { quality: 90 });
await webp("ui/logo.webp", "ui/logo-600.webp", { width: 600, quality: 90 });
await webp("bedroom/title_wall.webp", "bedroom/title-wall.webp", {
  quality: 86,
});
await webp("bedroom/library_room.webp", "bedroom/library-room.webp", {
  width: 1920,
  quality: 76,
});
await webp("book/open.webp", "book/open.webp", { quality: 86 });
await webp("book/leaf.webp", "book/leaf.webp", { quality: 86 });

// The game's chalk icons (white, tinted in CSS like the game tints them).
for (const name of [
  "undo",
  "redo",
  "clear",
  "close",
  "left",
  "right",
  "play",
  "pause",
  "done",
  "books",
  "stickers",
  "share",
  "folder",
  "next",
  "previous",
  "home",
])
  await webp(`ui/icon_${name}.png`, `icons/${name}.webp`, {
    width: 96,
    quality: 90,
  });

// Stickers from the game's sticker album (its own art, not Steam's).
const stickers = [
  "first_drawing",
  "first_book",
  "colour_variety",
  "unexpected_reaction",
  "reaction_variety",
  "first_new_ending",
  "master_knight",
  "first_export",
];
for (const slug of stickers)
  await webp(
    `achievements/${slug}.png`,
    `stickers/${slug.replaceAll("_", "-")}.webp`,
    { width: 192, quality: 88 },
  );

// Book covers exactly as the game builds them: the cover template with the
// book's picture in its frame (book_cover.gd). The title is set in HTML on
// top, in the same face and place, so it stays real, crisp text.
const achievements = await readJson(
  join(content, "achievements", "achievements.json"),
);
const order = achievements.launch_collection.books.map((book) => book.book);
await mkdir(join(out, "book"), { recursive: true });
for (const id of order) {
  const picture = await sharp(join(art, "book", `picture_${id}.webp`))
    .resize(388, 428)
    .toBuffer();
  const cover = await sharp(join(art, "book", `cover_${id}.webp`))
    .composite([{ input: picture, left: 130, top: 302 }])
    .toBuffer();
  for (const width of [620, 310])
    await sharp(cover)
      .resize({ width })
      .webp({ quality: 84, effort: 6 })
      .toFile(join(out, "book", `cover-${id}-${width}.webp`));
  sources.push([
    `content/assets/book/cover_${id}.webp + picture_${id}.webp`,
    `src/games/once-upon-a-doodle/assets/book/cover-${id}-{620,310}.webp`,
  ]);
}

// --------------------------------------------------------------- facts
// Everything the site states about the books is read from the game's own
// story files, so the numbers cannot drift from the game.
const books = [];
for (const id of order) {
  const story = await readJson(join(content, "books", id, "story.json"));
  const steps = new Set(story.pages.map((page) => page.step));
  const stars = new Set(
    story.endings.map((ending) => ending.star ?? ending.id),
  );
  const collection = achievements.launch_collection.books.find(
    (book) => book.book === id,
  );
  if (collection.stars.length !== stars.size)
    throw new Error(
      `${id}: ${stars.size} endings in the story, ${collection.stars.length} in the launch collection`,
    );
  books.push({
    id,
    title: story.title,
    premise: story.premise,
    drawings: steps.size,
    endings: stars.size,
    // The first page's possible pictures: a night starts with one of these.
    firstPrompts: story.pages
      .filter((page) => page.step === 1)
      .map((page) => page.prompt),
    opening: story.opening.map((line) => ({
      speaker: line.speaker,
      text: line.text,
    })),
  });
}
const stickerNames = Object.fromEntries(
  achievements.achievements
    .filter((entry) =>
      stickers.includes(entry.id.replace(/^ACH_/, "").toLowerCase()),
    )
    .map((entry) => [
      entry.id.replace(/^ACH_/, "").toLowerCase().replaceAll("_", "-"),
      { name: entry.name, description: entry.description },
    ]),
);
const facts = {
  comment:
    "Generated by scripts/media/once-upon-a-doodle/import-assets.mjs from the game's content. Do not edit by hand.",
  books,
  totals: {
    books: books.length,
    drawings: books.reduce((sum, book) => sum + book.drawings, 0),
    endings: books.reduce((sum, book) => sum + book.endings, 0),
    stickers: achievements.achievements.filter(
      (entry) => entry.active !== false,
    ).length,
  },
  stickers: stickerNames,
};
await mkdir(data, { recursive: true });
await writeFile(
  join(data, "books.json"),
  JSON.stringify(facts, null, 2) + "\n",
);

// ------------------------------------------------- stable public files
await mkdir(publicDir, { recursive: true });
await sharp(join(art, "ui", "logo.webp"))
  .png({ compressionLevel: 9 })
  .toFile(join(publicDir, "once-upon-a-doodle-logo.png"));
await sharp(join(art, "icon", "icon_256.png"))
  .resize(96)
  .png({ compressionLevel: 9 })
  .toFile(join(publicDir, "favicon.png"));
await sharp(join(art, "icon", "icon_256.png"))
  .png({ compressionLevel: 9 })
  .toFile(join(publicDir, "icon-256.png"));
sources.push([
  "content/assets/ui/logo.webp",
  "public/games/once-upon-a-doodle/once-upon-a-doodle-logo.png",
]);
sources.push([
  "content/assets/icon/icon_256.png",
  "public/games/once-upon-a-doodle/{favicon,icon-256}.png",
]);

console.log(
  `Imported ${sources.length} assets and ${books.length} books (${facts.totals.endings} endings).`,
);
await writeFile(
  join(data, "sources.json"),
  JSON.stringify(sources, null, 2) + "\n",
);
