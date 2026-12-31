// Turns what website_capture.gd recorded into the website's Go Fetch media:
// the yard and the dog who sits in it, the loops, the gameplay film, the
// gallery, the icons and the share images.
//
//   node scripts/media/go-fetch/encode.mjs --work=<capture folder> --game=<go-fetch checkout>
//        [--only=facts,dogs,loops,film,stills,looks,run,icons,share]
//
// Every picture is a real frame of the game. Nothing is painted over or
// generated: this only cuts, crops, scales, crossfades and compresses.
//
// Needs ffmpeg with libsvtav1 and libx264 on the PATH.
import { spawn } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(fileURLToPath(new URL("../../..", import.meta.url)));
const args = Object.fromEntries(
  process.argv.slice(2).map((argument) => {
    const [key, ...value] = argument.replace(/^--/, "").split("=");
    return [key, value.join("=")];
  }),
);
if (!args.work || !args.game)
  throw new Error("Say where the captures (--work) and the game (--game) are.");
const work = resolve(args.work);
const gameDir = resolve(args.game);
const want = (part) => !args.only || args.only.split(",").includes(part);

const publicDir = join(root, "public", "games", "go-fetch");
const src = join(root, "src", "games", "go-fetch");
const media = join(src, "media");
const assets = join(src, "assets");
const data = join(src, "data");
for (const folder of [
  publicDir,
  data,
  ...["loops", "film", "shots", "dogs", "looks"].map((name) =>
    join(media, name),
  ),
  ...["icons", "brand"].map((name) => join(assets, name)),
])
  await mkdir(folder, { recursive: true });

const FPS = 30;
const BREEDS = [
  "golden_retriever",
  "corgi",
  "dachshund",
  "cocker_spaniel",
  "border_collie",
  "husky",
];
const slug = (id) => id.replaceAll("_", "-");
const frames = (folder) => readdirSync(join(work, folder)).length;

async function done(file) {
  const { size } = await stat(file);
  console.log(
    `  ${(size / 1024).toFixed(0).padStart(6)} KB  ${file.slice(root.length + 1)}`,
  );
}

function ffmpeg(argv) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      "ffmpeg",
      ["-hide_banner", "-v", "error", "-y", ...argv],
      {
        stdio: ["ignore", "ignore", "pipe"],
      },
    );
    let trouble = "";
    child.stderr.on("data", (chunk) => (trouble += chunk));
    child.on("close", (code) =>
      code === 0 ? resolve() : reject(new Error(`ffmpeg: ${trouble}`)),
    );
  });
}

/** Runs jobs a few at a time: the encoders are already multi-threaded. */
async function queue(jobs, width = 3) {
  const waiting = [...jobs];
  await Promise.all(
    Array.from({ length: width }, async () => {
      for (let job = waiting.shift(); job; job = waiting.shift()) await job();
    }),
  );
}

async function encode(inputs, graph, target, { av1 = 36, h264 = 25 } = {}) {
  await ffmpeg([
    ...inputs,
    "-filter_complex",
    graph,
    "-map",
    "[out]",
    "-c:v",
    "libsvtav1",
    "-preset",
    "5",
    "-crf",
    String(av1),
    "-pix_fmt",
    "yuv420p",
    "-g",
    "300",
    `${target}.webm`,
  ]);
  await ffmpeg([
    ...inputs,
    "-filter_complex",
    graph,
    "-map",
    "[out]",
    "-c:v",
    "libx264",
    "-preset",
    "slow",
    "-crf",
    String(h264),
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    `${target}.mp4`,
  ]);
  await done(`${target}.webm`);
  await done(`${target}.mp4`);
}

const take = (folder, from, count) => [
  "-framerate",
  String(FPS),
  "-start_number",
  String(from),
  "-t",
  (count / FPS).toFixed(4),
  "-i",
  join(work, folder, "%04d.jpg"),
];

/** A clip that ends where it began: its last moments fade into its first. */
async function loop(
  name,
  folder,
  { from = 0, to = frames(folder), width = 1280 } = {},
) {
  const fade = 12;
  const height = Math.round((width * 9) / 16 / 2) * 2;
  const body = to - from - fade;
  const target = join(media, "loops", name);
  const fit = `scale=${width}:${height}:flags=lanczos,format=yuv420p,setpts=PTS-STARTPTS,settb=AVTB`;
  await encode(
    [...take(folder, from + fade, body), ...take(folder, from, fade)],
    `[0:v]${fit}[a];[1:v]${fit}[b];[a][b]xfade=transition=fade:duration=${(fade / FPS).toFixed(4)}:offset=${((body - fade) / FPS).toFixed(4)}[out]`,
    target,
  );
  const first = join(
    work,
    folder,
    `${String(from + fade).padStart(4, "0")}.jpg`,
  );
  for (const size of [width, 640])
    await sharp(first)
      .resize({ width: size })
      .webp({ quality: 78 })
      .toFile(`${target}-${size}.webp`);
  await done(`${target}-${width}.webp`);
}

/** Several takes in a row, each fading into the next. */
async function montage(
  target,
  takes,
  { width = 1280, looped = false, ...quality } = {},
) {
  const fade = 8;
  const height = Math.round((width * 9) / 16 / 2) * 2;
  const list = looped ? [...takes, [takes[0][0], takes[0][1], fade]] : takes;
  // When it loops, the first take gives its opening to the closing fade.
  const cut = list.map(([folder, from, count], index) =>
    looped && index === 0
      ? [folder, from + fade, count - fade]
      : [folder, from, count],
  );
  const fit = `scale=${width}:${height}:flags=lanczos,format=yuv420p,setpts=PTS-STARTPTS,settb=AVTB`;
  const graph = cut.map((_, index) => `[${index}:v]${fit}[s${index}]`);
  let last = "s0";
  let length = cut[0][2];
  for (let index = 1; index < cut.length; index++) {
    const name = index === cut.length - 1 ? "out" : `x${index}`;
    graph.push(
      `[${last}][s${index}]xfade=transition=fade:duration=${(fade / FPS).toFixed(4)}:offset=${((length - fade) / FPS).toFixed(4)}[${name}]`,
    );
    length += cut[index][2] - fade;
    last = name;
  }
  await encode(
    cut.flatMap(([folder, from, count]) => take(folder, from, count)),
    graph.join(";"),
    target,
    quality,
  );
  const [folder, from] = cut[0];
  await sharp(join(work, folder, `${String(from).padStart(4, "0")}.jpg`))
    .resize({ width })
    .webp({ quality: 80 })
    .toFile(`${target}-poster.webp`);
  await done(`${target}-poster.webp`);
  return length / FPS;
}

// ---------------------------------------------------------------- dogs

const raw = async (file) => {
  const { data: pixels, info } = await sharp(file)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { pixels, width: info.width, height: info.height };
};

/**
 * The smallest box holding every pixel that differs between two pictures, or
 * round `box` and those. `rows`, if given, counts them by row, for the part
 * of the picture `within` some box.
 */
function difference(a, b, box, rows, within) {
  let [left, top, right, bottom] = box ?? [a.width, a.height, 0, 0];
  for (let y = 0; y < a.height; y++)
    for (let x = 0; x < a.width; x++) {
      const i = (y * a.width + x) * 4;
      // Visible differences only: compare what each pixel adds.
      const seen =
        Math.abs(a.pixels[i + 3] - b.pixels[i + 3]) +
        (a.pixels[i + 3]
          ? Math.abs(a.pixels[i] - b.pixels[i]) +
            Math.abs(a.pixels[i + 1] - b.pixels[i + 1]) +
            Math.abs(a.pixels[i + 2] - b.pixels[i + 2])
          : 0);
      if (seen <= 24) continue;
      if (rows && x >= within[0] && x < within[2]) rows[y]++;
      if (x < left) left = x;
      if (y < top) top = y;
      if (x >= right) right = x + 1;
      if (y >= bottom) bottom = y + 1;
    }
  return [left, top, right, bottom];
}

const grow = ([left, top, right, bottom], by) => [
  left - by,
  top - by,
  right + by,
  bottom + by,
];
const area = ([left, top, right, bottom]) => ({
  left,
  top,
  width: right - left,
  height: bottom - top,
});
const join2 = (a, b) => [
  Math.min(a[0], b[0]),
  Math.min(a[1], b[1]),
  Math.max(a[2], b[2]),
  Math.max(a[3], b[3]),
];

/**
 * A dog who can look about, wag and smile. The game posed it on nothing, with
 * only its head or only its tail moving, so one sheet holds the sitting dog,
 * its head in every direction, its tail through one wag, and its smiling eyes
 * for each direction. The page (LiveDog.tsx) puts them back together.
 */
async function liveDog(breed, scale) {
  const folder = join(work, breed);
  const names = readdirSync(folder);
  const looks = names.filter((name) => name.startsWith("look_")).sort();
  const tails = names.filter((name) => name.startsWith("tail_")).sort();
  const rows = new Set(looks.map((name) => name.split("_")[1])).size;
  const cols = looks.length / rows;
  const middle = looks[Math.floor(rows / 2) * cols + Math.floor(cols / 2)];
  const base = await raw(join(folder, middle));

  let head = null;
  let whole = null;
  const eyes = [];
  for (const name of looks) {
    const look = await raw(join(folder, name));
    head = difference(base, look, head);
    const happy = await raw(join(folder, name.replace("look_", "happy_")));
    eyes.push(grow(difference(look, happy), 2));
    whole = join2(whole ?? [1e4, 1e4, 0, 0], opaque(look));
  }
  const still = await raw(join(folder, tails[0]));
  let tail = null;
  for (const name of tails.slice(1)) {
    const wag = await raw(join(folder, name));
    tail = difference(still, wag, tail);
    whole = join2(whole, opaque(wag));
  }
  head = grow(head, 2);
  tail = grow(tail, 2);
  // Where the two boxes overlap (an ear beside a tail), the head has what is
  // above a line and the tail what is below it: the line that cuts least.
  let split = null;
  if (head[2] > tail[0] && head[3] > tail[1]) {
    const shared = [tail[0], tail[1], head[2], Math.min(head[3], tail[3])];
    const ears = new Array(1080).fill(0);
    const wags = new Array(1080).fill(0);
    for (const name of looks)
      difference(base, await raw(join(folder, name)), null, ears, shared);
    for (const name of tails)
      difference(still, await raw(join(folder, name)), null, wags, shared);
    let least = Infinity;
    for (let line = shared[1]; line <= shared[3]; line++) {
      let cut = 0;
      for (let y = shared[1]; y < shared[3]; y++)
        cut += y < line ? wags[y] : ears[y];
      if (cut < least) [least, split] = [cut, line];
    }
    console.log(
      `  ${breed}: ear and tail part at ${split}, ${least} pixels cut`,
    );
  }
  whole = grow(whole, 2);

  // Everything goes on one sheet, in rows.
  const sheet = { width: 2048, x: 0, y: 0, row: 0, parts: [] };
  const place = async (file, box) => {
    const from = area(box);
    const width = Math.round(from.width * scale);
    const height = Math.round(from.height * scale);
    if (sheet.x + width > sheet.width) {
      sheet.x = 0;
      sheet.y += sheet.row + 2;
      sheet.row = 0;
    }
    const spot = [sheet.x, sheet.y, width, height];
    sheet.parts.push({
      input: await sharp(file)
        .extract(from)
        .resize({ width, height, fit: "fill" })
        .png()
        .toBuffer(),
      left: sheet.x,
      top: sheet.y,
    });
    sheet.x += width + 2;
    sheet.row = Math.max(sheet.row, height);
    return spot;
  };
  // Boxes in the 1920 × 1080 picture, and spots on the sheet.
  const manifest = {
    picture: [1920, 1080],
    whole: area(whole),
    split,
    cols,
    rows,
    base: await place(join(folder, middle), whole),
    head: { box: area(head), spots: [] },
    tail: { box: area(tail), spots: [] },
    eyes: [],
  };
  for (const name of looks)
    manifest.head.spots.push(await place(join(folder, name), head));
  for (const name of tails)
    manifest.tail.spots.push(await place(join(folder, name), tail));
  for (const [index, name] of looks.entries())
    manifest.eyes.push({
      box: area(eyes[index]),
      spot: await place(
        join(folder, name.replace("look_", "happy_")),
        eyes[index],
      ),
    });
  const target = join(media, "dogs", `${slug(breed)}-sheet.webp`);
  await sharp({
    create: {
      width: sheet.width,
      height: sheet.y + sheet.row,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(sheet.parts)
    .webp({ quality: 82, alphaQuality: 90, effort: 6 })
    .toFile(target);
  await done(target);

  // The dog alone, for before the sheet has loaded.
  const pose = join(media, "dogs", slug(breed));
  for (const size of [320, 640])
    await sharp(join(folder, middle))
      .extract(area(whole))
      .resize({ height: size })
      .webp({ quality: 86, alphaQuality: 92 })
      .toFile(`${pose}-${size}.webp`);
  await done(`${pose}-640.webp`);
  return manifest;
}

function opaque({ pixels, width, height }) {
  let [left, top, right, bottom] = [width, height, 0, 0];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (pixels[(y * width + x) * 4 + 3] > 8) {
        if (x < left) left = x;
        if (y < top) top = y;
        if (x >= right) right = x + 1;
        if (y >= bottom) bottom = y + 1;
      }
  return [left, top, right, bottom];
}

if (want("dogs")) {
  const manifests = await Promise.all(
    BREEDS.map((breed) =>
      liveDog(breed, breed === "golden_retriever" ? 1 : 0.8),
    ),
  );
  await writeFile(
    join(data, "live-dogs.json"),
    JSON.stringify(
      Object.fromEntries(
        BREEDS.map((breed, index) => [slug(breed), manifests[index]]),
      ),
    ) + "\n",
  );
}

// ---------------------------------------------------------------- loops

const AREAS = [
  "backyard",
  "dog_park",
  "neighbourhood",
  "riverside",
  "woodland",
  "countryside",
  "coast",
  "festival",
];
if (want("loops"))
  await queue([
    ...AREAS.map((name) => () => loop(`road-${slug(name)}`, name)),
    ...[
      "throw",
      "chase",
      "upgrade",
      "catch",
      "bath",
      "brush",
      "treat",
      "stroke",
      "dress",
    ].map((name) => () => loop(name, name, { width: 960 })),
  ]);

// ---------------------------------------------------------------- film

if (want("film")) {
  // The card on the home page: four places, eight seconds.
  await montage(
    join(publicDir, "card"),
    [
      ["neighbourhood", 10, 62],
      ["riverside", 10, 62],
      ["coast", 10, 62],
      ["festival", 8, 62],
    ],
    { width: 960, looped: true, av1: 38, h264: 27 },
  );
  // From a first throw to the festival.
  const seconds = await montage(
    join(media, "film", "gameplay"),
    [
      ["throw", 0, 104],
      ["chase", 0, 84],
      ["dog_park", 8, 60],
      ["neighbourhood", 20, 60],
      ["catch", 6, 96],
      ["upgrade", 8, 112],
      ["riverside", 12, 64],
      ["woodland", 12, 64],
      ["countryside", 12, 64],
      ["treat", 20, 80],
      ["bath", 24, 80],
      ["dress", 0, 128],
      ["coast", 8, 76],
      ["festival", 4, 80],
    ],
    { width: 1280, av1: 35, h264: 24 },
  );
  console.log(`  the film is ${seconds.toFixed(1)} s long`);
}

// ---------------------------------------------------------------- stills

const SHOTS = {
  home: "home",
  throw: "throw/0024.jpg",
  "dog-park": "dog_park_play",
  neighbourhood: "neighbourhood_play",
  riverside: "riverside_play",
  woodland: "woodland_play",
  countryside: "countryside_play",
  coast: "coast_play",
  festival: "festival_play",
  dogs: "dogs",
  care: "care",
  bath: "bath/0060.jpg",
  brush: "brush/0050.jpg",
  upgrades: "upgrades",
  gear: "equipment",
  map: "records",
  goals: "goals",
  hats: "shop_hats",
  outfits: "shop_outfits",
  yard: "shop_home",
};
if (want("stills")) {
  for (const [name, file] of Object.entries(SHOTS)) {
    const from = join(work, file.includes(".") ? file : `${file}.png`);
    if (!existsSync(from)) throw new Error(`No capture ${from}`);
    for (const size of [800, 1600])
      await sharp(from)
        .resize({ width: size, withoutEnlargement: true })
        .webp({ quality: size === 800 ? 80 : 84 })
        .toFile(join(media, "shots", `${name}-${size}.webp`));
  }
  console.log(`  ${Object.keys(SHOTS).length} screenshots`);
  // The yard the dog sits in, without the dog (its shadow stays).
  for (const [suffix, size] of [
    ["", 1920],
    ["-960", 960],
    ["-2560", 2560],
  ]) {
    const file = join(publicDir, `yard${suffix}.webp`);
    await sharp(join(work, "yard.png"))
      .resize({ width: size })
      .webp({ quality: size === 2560 ? 78 : 82 })
      .toFile(file);
    await done(file);
  }
}

// ---------------------------------------------------------------- looks, run

if (want("looks"))
  for (let index = 0; index < 12; index++) {
    const name = String(index).padStart(2, "0");
    const file = join(work, `look_${name}.png`);
    // One box for every dog, so they sit on the same line at the same size.
    const box = { left: 1040, top: 100, width: 660, height: 810 };
    for (const size of [280, 560])
      await sharp(file)
        .extract(box)
        .resize({ width: size })
        .webp({ quality: 84, alphaQuality: 92 })
        .toFile(join(media, "looks", `look-${name}-${size}.webp`));
  }

if (want("run")) {
  // One gallop in twelve steps, side by side.
  const box = { left: 210, top: 0, width: 850, height: 640 };
  const width = 340;
  const height = Math.round((width * box.height) / box.width);
  const parts = await Promise.all(
    Array.from({ length: 12 }, async (_, index) => ({
      input: await sharp(
        join(
          work,
          `run_golden_retriever_${String(index).padStart(2, "0")}.png`,
        ),
      )
        .extract(box)
        .resize({ width, height, fit: "fill" })
        .png()
        .toBuffer(),
      left: index * width,
      top: 0,
    })),
  );
  const file = join(assets, "brand", "gallop.webp");
  await sharp({
    create: {
      width: width * 12,
      height,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(parts)
    .webp({ quality: 82, alphaQuality: 90 })
    .toFile(file);
  await done(file);
  console.log(`  each step is ${width} × ${height}`);
}

// ---------------------------------------------------------------- facts

// What the page says the game has, from the game's own files.
if (want("facts")) {
  const read = async (name) =>
    JSON.parse(await readFile(join(gameDir, "data", name), "utf8"));
  const tuning = await read("tuning.json");
  const words = await read("localization_en.json");
  const shop = await read("shop.json");
  const source = await readFile(
    join(gameDir, "scripts", "core", "fetch_achievements.gd"),
    "utf8",
  );
  const facts = {
    throwMetres: tuning.throw_rank_max_m,
    staminaMetres: tuning.running_rank_capacity_m,
    goal: tuning.campaign_goal_m,
    endless: tuning.endless_range_cap_m,
    dogs: tuning.dogs.map((dog) => ({
      id: slug(dog.id),
      name: words[`dogs.${dog.id}`],
      metres: dog.unlock_valid_pb_m,
    })),
    // Only the upgrades the game shows: those it has words for.
    upgrades: tuning.upgrades
      .filter((upgrade) => words[`upgrade.${upgrade.id}.effect`])
      .map((upgrade) => ({
        id: slug(upgrade.id),
        branch: upgrade.branch,
        name: words[`upgrade.${upgrade.id}.name`],
        effect: words[`upgrade.${upgrade.id}.effect`].replace(/\.$/, "") + ".",
        biscuits: upgrade.cost,
      })),
    achievements: [...source.matchAll(/"id":"([A-Z0-9_]+)"/g)].map(
      ([, id]) => ({
        id: id.toLowerCase().replaceAll("_", "-"),
        name: words[`achievement.${id}.title`],
        how: words[`achievement.${id}.description`],
      }),
    ),
    looks: Object.fromEntries(
      shop.groups.map((group) => [
        group.id,
        shop.items
          .filter((item) => group.slots.includes(item.slot))
          .map((item) => words[`look.${item.id}`]),
      ]),
    ),
  };
  await writeFile(
    join(data, "game.json"),
    JSON.stringify(facts, null, 2) + "\n",
  );
  console.log(
    `  ${facts.upgrades.length} upgrades, ${facts.achievements.length} achievements, ${Object.values(facts.looks).flat().length} looks`,
  );
}

// ---------------------------------------------------------------- icons

const ICONS = [
  ..."apple ball bath biscuit bolt brush bubble carrot check cheese chevron chicken collar crown flag flag_lime heart heart_off home laurel leaf lock lucky magnet paw_gold paw_ink play run sparkle star star_off stroke tag tricks water"
    .split(" ")
    .map((name) => `icon_${name}`),
  ..."dogs endless equipment records settings shop upgrades"
    .split(" ")
    .map((name) => `menu_${name}`),
  ..."hats neck outfits".split(" ").map((name) => `shop_${name}`),
  ..."bouncy_ball frisbee tennis_ball".split(" ").map((name) => `toy_${name}`),
  ..."hand plastic_thrower spring_launcher festival_launcher"
    .split(" ")
    .map((name) => `gear_${name}`),
  ..."belly lie paw speak twirl".split(" ").map((name) => `trick_${name}`),
  ..."throw running agility adventure"
    .split(" ")
    .flatMap((branch) => [
      `upgrade_${branch}`,
      ...Array.from(
        { length: branch === "agility" ? 5 : 6 },
        (_, index) => `upgrade_${branch}_${index + 1}`,
      ),
    ]),
];
if (want("icons")) {
  for (const name of ICONS)
    await sharp(join(gameDir, "assets", "ui", `${name}.png`))
      .resize({ width: 128, height: 128, fit: "inside" })
      .webp({ quality: 88, alphaQuality: 95 })
      .toFile(join(assets, "icons", `${slug(name)}.webp`));
  console.log(`  ${ICONS.length} icons`);
}

// ---------------------------------------------------------------- brand, share

if (want("share")) {
  const logo = await sharp(
    join(gameDir, "assets", "branding", "go_fetch_logo.png"),
  )
    .trim({ threshold: 1 })
    .png()
    .toBuffer();
  for (const size of [480, 960])
    await sharp(logo)
      .resize({ width: size })
      .webp({ quality: 90, alphaQuality: 100 })
      .toFile(join(assets, "brand", `logo-${size}.webp`));
  const { width, height } = await sharp(logo).metadata();
  console.log(`  the logo is ${width} × ${height}`);
  await sharp(logo)
    .resize({ width: 1200 })
    .png({ compressionLevel: 9, palette: true, quality: 92 })
    .toFile(join(publicDir, "go-fetch-logo.png"));
  const icon = join(gameDir, "assets", "branding", "go_fetch_app_icon.svg");
  await sharp(icon, { density: 300 })
    .resize(96, 96)
    .png()
    .toFile(join(publicDir, "favicon.png"));

  const yard = join(work, "yard_with_dog.png"); // 2560 × 1440
  await sharp(yard)
    .extract({ left: 640, top: 90, width: 1920, height: 1008 })
    .resize(1200, 630)
    .composite([
      {
        input: await sharp(logo).resize({ width: 520 }).toBuffer(),
        left: 44,
        top: 40,
      },
    ])
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(join(publicDir, "share.jpg"));
  await sharp(yard)
    .extract({ left: 1000, top: 200, width: 1560, height: 819 })
    .resize(640, 336)
    .webp({ quality: 82 })
    .toFile(join(publicDir, "thumbnail.webp"));
  await done(join(publicDir, "share.jpg"));
}
console.log("Go Fetch media written.");
