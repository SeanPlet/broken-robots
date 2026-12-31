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
import { dirname, join, relative, resolve } from "node:path";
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
    relative(root, file).replaceAll("\\", "/"),
  ]);
}

/**
 * A square of a painted wall that repeats without seams: the paint's grain is
 * kept, its light taken out (the page lays its own over it), and each edge is
 * blended with the middle of the square, which is what the next tile meets.
 */
async function wallTile(source, target, { left, top, size, stripe }) {
  const square = sharp(join(art, source))
    .extract({ left, top, width: size, height: size })
    .removeAlpha();
  const { data, info } = await square
    .clone()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const light = await square.clone().blur(48).raw().toBuffer();
  const channels = info.channels;
  const mean = [0, 0, 0];
  for (let index = 0; index < data.length; index++)
    mean[index % channels] += data[index] / (size * size);
  const grain = new Float32Array(data.length);
  for (let index = 0; index < data.length; index++)
    grain[index] = data[index] - light[index] + mean[index % channels];
  // Half a tile down, and across by whole stripes, so the stripes meet.
  const down = size / 2;
  const across = stripe ? Math.round(size / 2 / stripe) * stripe : size / 2;
  const smooth = (t) => t * t * (3 - 2 * t);
  const tile = Buffer.alloc(data.length);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const edge = Math.min(x, size - 1 - x, y, size - 1 - y);
      const middle = smooth(Math.min(1, edge / (size / 4)));
      const other = ((y + down) % size) * size + ((x + across) % size);
      for (let channel = 0; channel < channels; channel++) {
        const value =
          grain[(y * size + x) * channels + channel] * middle +
          grain[other * channels + channel] * (1 - middle);
        tile[(y * size + x) * channels + channel] = Math.max(
          0,
          Math.min(255, Math.round(value)),
        );
      }
    }
  const file = join(out, target);
  await mkdir(dirname(file), { recursive: true });
  await sharp(tile, { raw: info })
    .webp({ quality: 90, effort: 6 })
    .toFile(file);
  sources.push([
    `content/assets/${source} (${size} px square at ${left}, ${top}, made to repeat)`,
    `src/games/once-upon-a-doodle/assets/${target}`,
  ]);
  console.log(
    `Wall colour: rgb(${mean.map((value) => Math.round(value)).join(" ")})`,
  );
}

/**
 * A person's face for the speech bubbles, made the way the game makes the
 * person (ui/components/bedtime_person.gd): the shipped pieces of their rig
 * (body, head, eyes, mouth, brows) laid where the rig puts them, with the
 * game's "neutral" face and the eyes on the other one, then cut square round
 * the head. Nothing is drawn; the rig's source paintings are not used.
 *
 * The square is made once for each size a screen draws it at, straight from
 * the full-size crop: a browser shrinking one big picture three times over
 * blurs the crayon, where a picture made at the size it is drawn stays sharp.
 */
// The face's picture inside its 3px ring (theme.css): 58 px on wide screens
// at 1×, 1.5×, 2× and 3×, and 42 px on phones, 126 px at 3× (87 at 2×).
const faceWidths = [58, 87, 116, 126, 174];

async function face(who, name, { left, top, size }) {
  const folder = join(art, "characters", who);
  const rig = await readJson(join(folder, "rig.json"));
  const look = rig.faces.neutral;
  const parts = [
    "body",
    "head",
    `eyes_${look.eyes}_other`,
    `mouth_${look.mouth}`,
    "brow_near",
    "brow_far",
  ];
  let width = 0;
  let height = 0;
  for (const part of parts) {
    const {
      at,
      size: [w, h],
    } = rig.layers[part];
    width = Math.max(width, at[0] + w);
    height = Math.max(height, at[1] + h);
  }
  const person = await sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(
      parts.map((part) => ({
        input: join(folder, rig.layers[part].file),
        left: rig.layers[part].at[0],
        top: rig.layers[part].at[1],
      })),
    )
    .png()
    .toBuffer();
  const square = await sharp(person)
    .extract({ left, top, width: size, height: size })
    .png()
    .toBuffer();
  await mkdir(join(out, "characters"), { recursive: true });
  for (const width of faceWidths) {
    const target = `characters/${name}-face-${width}.webp`;
    await sharp(square)
      .resize(width, width, { kernel: "lanczos3" })
      .webp({ quality: 90, alphaQuality: 90, effort: 6 })
      .toFile(join(out, target));
    sources.push([
      `content/assets/characters/${who}/ (${parts.join(", ")}, as rig.json places them; ${size} px square at ${left}, ${top}, made ${width} px)`,
      `src/games/once-upon-a-doodle/assets/${target}`,
    ]);
  }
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
  "paint",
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
// The title room's striped wallpaper, right of the window, nine stripes
// wide (they repeat every 58 px of the painting).
await wallTile("bedroom/title_room.webp", "bedroom/wall-tile.webp", {
  left: 1400,
  top: 250,
  size: 522,
  stripe: 58,
});
await webp("book/open.webp", "book/open.webp", { quality: 86 });
await webp("book/leaf.webp", "book/leaf.webp", { quality: 86 });

// Dad's and the child's faces beside their speech bubbles. As the game draws
// them, Dad looks right and his son looks left, at each other: on the page
// Dad's bubbles are on the left and the child's on the right, so both faces
// look at their own words.
await face("dad", "dad", { left: 240, top: 0, size: 470 });
await face("son", "child", {
  left: 140,
  top: 60,
  size: 700,
});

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

// The languages the game can be read in, as its language picker offers them
// (app/services/language.gd, offered()): English, the source, then every
// language whose translation is complete (content/locale/status.json), in the
// picker's order. Each is shown as the picker shows it, by its crayon flag
// and its name written in that language. A language that is not one
// country's has a badge with one of its own letters instead: the badges and
// letters are copied from ui/components/language_flag.gd (BADGES).
const flagBadges = {
  zh_Hans: ["badge_red", "简"],
  zh_Hant: ["badge_red", "繁"],
  ar: ["badge_green", "ع"],
};
const rightToLeft = new Set(["ar"]);
const locale = await readJson(join(content, "locale", "languages.json"));
const translated = (await readJson(join(content, "locale", "status.json")))
  .languages;
const languages = locale.languages
  .filter(
    (language) =>
      language.id === "en" || translated[language.id]?.complete === true,
  )
  .map((language) => {
    const [flag, letter] = flagBadges[language.id] ?? [
      language.flag.toLowerCase(),
    ];
    return {
      id: language.id,
      name: language.name,
      english: language.english,
      code: language.web,
      flag,
      ...(letter ? { letter } : {}),
      ...(rightToLeft.has(language.web) ? { rtl: true } : {}),
    };
  });
for (const flag of new Set(languages.map((language) => language.flag)))
  await webp(`ui/flag_${flag}.png`, `../../../components/flags/${flag}.webp`, {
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
await writeFile(
  join(data, "languages.json"),
  JSON.stringify(
    {
      comment:
        "Generated by scripts/media/once-upon-a-doodle/import-assets.mjs from the game's content/locale: the languages its picker offers, in its order. Do not edit by hand.",
      languages,
    },
    null,
    2,
  ) + "\n",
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
  `Imported ${sources.length} assets, ${books.length} books (${facts.totals.endings} endings) and ${languages.length} languages.`,
);
await writeFile(
  join(data, "sources.json"),
  JSON.stringify(sources, null, 2) + "\n",
);
