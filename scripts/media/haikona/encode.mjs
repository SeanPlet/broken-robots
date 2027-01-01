// Turns what capture.mjs and art.mjs made into the website's Haikona! media.
//
//   node scripts/media/haikona/encode.mjs --work=<capture folder> --game=<dodge_this folder>
//        [--only=brand,art,badges,hero,loops,card,film,shots,share]
//
// Every moving picture and screenshot is a real frame of the game: this only
// cuts, crops, scales, crossfades and compresses. The share image puts the
// game's logo on one.
//
// Needs ffmpeg with libsvtav1 and libx264 on the PATH.
import { spawn } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { outfits, WALK } from "./outfits.mjs";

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

// Until the game is released its public files wait here (docs/ARCHITECTURE.md).
const waiting = join(root, "unreleased", "games", "haikona");
const publicDir = existsSync(waiting)
  ? waiting
  : join(root, "public", "games", "haikona");
const src = join(root, "src", "games", "haikona");
const folders = Object.fromEntries(
  ["loops", "film", "shots", "animals", "cards", "badges", "brand"].map(
    (name) => [name, join(src, "media", name)],
  ),
);
for (const folder of [publicDir, join(src, "data"), ...Object.values(folders)])
  await mkdir(folder, { recursive: true });

const FPS = 30;
const art = (name) => join(work, "art", `${name}.png`);
const count = (take) => readdirSync(join(work, take)).length;
const frame = (take, index) =>
  join(work, take, `${String(index).padStart(4, "0")}.jpg`);

async function done(file) {
  const { size } = await stat(file);
  console.log(
    `  ${(size / 1024).toFixed(0).padStart(6)} KB  ${file.slice(root.length + 1)}`,
  );
}

function ffmpeg(argv) {
  return new Promise((ok, fail) => {
    const child = spawn(
      "ffmpeg",
      ["-hide_banner", "-v", "error", "-y", ...argv],
      { stdio: ["ignore", "ignore", "pipe"] },
    );
    let trouble = "";
    child.stderr.on("data", (chunk) => (trouble += chunk));
    child.on("close", (code) =>
      code === 0 ? ok() : fail(new Error(`ffmpeg: ${trouble}`)),
    );
  });
}

/**
 * Pieces of takes in a row, [take, first frame, frames], each fading into the
 * next, as AV1 and as H.264. A looped one also fades into its own beginning.
 */
async function film(
  target,
  pieces,
  { width = 960, looped = true, av1 = 38, h264 = 26, fade = 10 } = {},
) {
  const [first, ...rest] = pieces;
  const list = looped
    ? [
        [first[0], first[1] + fade, first[2] - fade],
        ...rest,
        [first[0], first[1], fade],
      ]
    : pieces;
  const height = Math.round((width * 9) / 16 / 2) * 2;
  const fit = `scale=${width}:${height}:flags=lanczos,format=yuv420p,setpts=PTS-STARTPTS,settb=AVTB`;
  const graph = list.map((_, index) => `[${index}:v]${fit}[s${index}]`);
  let last = "s0";
  let length = list[0][2];
  for (let index = 1; index < list.length; index++) {
    const name = `x${index}`;
    graph.push(
      `[${last}][s${index}]xfade=transition=fade:duration=${(fade / FPS).toFixed(4)}:offset=${((length - fade) / FPS).toFixed(4)}[${name}]`,
    );
    length += list[index][2] - fade;
    last = name;
  }
  const inputs = list.flatMap(([take, from, frames]) => [
    ...["-framerate", String(FPS), "-start_number", String(from)],
    ...["-t", (frames / FPS).toFixed(4), "-i", join(work, take, "%04d.jpg")],
  ]);
  const same = ["-filter_complex", graph.join(";"), "-map", `[${last}]`];
  await ffmpeg([
    ...inputs,
    ...same,
    ...["-c:v", "libsvtav1", "-preset", "6", "-crf", String(av1), "-g", "300"],
    `${target}.webm`,
  ]);
  await ffmpeg([
    ...inputs,
    ...same,
    ...["-c:v", "libx264", "-preset", "slow", "-crf", String(h264)],
    ...["-pix_fmt", "yuv420p", "-movflags", "+faststart"],
    `${target}.mp4`,
  ]);
  await done(`${target}.webm`);
  await done(`${target}.mp4`);
  return length / FPS;
}

const still = (from, width, target, quality = 80) =>
  sharp(from)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality })
    .toFile(target);

// ----------------------------------------------------------- what it is made of

/** The takes that are whole clips on the page. */
const LOOPS = ["table", "block", "flip"].concat(
  "boulder tip sweep bowl belly dodge rain bump potato spots stars crumble"
    .split(" ")
    .map((id) => `mini-${id}`),
);
/** Which frame each clip's still shows, and what the film and stills are of. */
const moments = JSON.parse(
  await readFile(new URL("./moments.json", import.meta.url), "utf8"),
);

if (want("loops")) {
  const some = args.clips?.split(",") ?? LOOPS;
  for (const name of LOOPS.filter((clip) => some.includes(clip))) {
    const target = join(folders.loops, name);
    // The flip is over long before its take is.
    const last = name === "flip" ? 140 : count(name);
    await film(target, [[name, 0, last]]);
    await still(frame(name, moments.loops[name]), 960, `${target}.webp`, 76);
  }
}

if (want("hero")) {
  const target = join(publicDir, "stage");
  await film(target, [["hero", 0, count("hero")]], {
    width: 1920,
    av1: 40,
    h264: 27,
  });
  const opening = frame("hero", 10);
  await still(opening, 1920, `${target}.webp`, 80);
  await still(opening, 960, `${target}-960.webp`, 78);
  await done(`${target}.webp`);
}

if (want("card")) {
  await film(join(publicDir, "card"), moments.card, { av1: 40, h264: 27 });
  const [take, from] = moments.card[0];
  await still(frame(take, from + 10), 960, join(publicDir, "card-poster.webp"));
}

if (want("film")) {
  const target = join(folders.film, "gameplay");
  const seconds = await film(target, moments.film, {
    width: 1280,
    looped: false,
  });
  const [take, index] = moments.filmPoster;
  await still(frame(take, index), 1280, `${target}-poster.webp`);
  console.log(`  the film is ${seconds.toFixed(0)} seconds`);
}

if (want("shots"))
  for (const [name, [take, index]] of Object.entries(moments.shots))
    for (const width of [640, 1280])
      await still(
        frame(take, index),
        width,
        join(folders.shots, `${name}-${width}.webp`),
        82,
      );

// ------------------------------------------------------------- the still artwork

if (want("art")) {
  // One frame for every picture of every animal, so nobody jumps.
  const box = { left: 180, top: 60, width: 664, height: 900 };
  for (const [animal, sets] of Object.entries(outfits))
    for (let index = 0; index <= sets.length; index++)
      await sharp(art(`${animal}-${index}`))
        .extract(box)
        .resize({ width: 480 })
        .webp({ quality: 84, alphaQuality: 90 })
        .toFile(join(folders.animals, `${animal}-${index}.webp`));
  for (const file of readdirSync(join(work, "art")).filter((name) =>
    /^(card|back)-/.test(name),
  ))
    await sharp(join(work, "art", file))
      .webp({ quality: 88, alphaQuality: 95 })
      .toFile(join(folders.cards, file.replace(".png", ".webp")));
  console.log("  animals and cards");
}

if (want("badges")) {
  const list = JSON.parse(
    await readFile(join(gameDir, "art", "achievements.json"), "utf8"),
  );
  for (const { art: name } of list)
    await sharp(
      join(gameDir, "art", "achievements", `${name.toUpperCase()}.png`),
    )
      .resize({ width: 224 })
      .webp({ quality: 84, alphaQuality: 95 })
      .toFile(join(folders.badges, `${name}.webp`));
  await writeFile(
    join(src, "data", "achievements.json"),
    JSON.stringify(
      list.map(({ art: picture, name, text }) => ({ picture, name, text })),
      null,
      2,
    ) + "\n",
  );
  console.log(`  ${list.length} achievements`);
}

if (want("brand")) {
  for (const width of [480, 960])
    await sharp(art("logo"))
      .resize({ width })
      .webp({ quality: 88, alphaQuality: 95 })
      .toFile(join(folders.brand, `logo-${width}.webp`));
  await sharp(art("logo"))
    .resize({ width: 560 })
    .webp({ quality: 88, alphaQuality: 95 })
    .toFile(join(publicDir, "haikona-logo-560.webp"));
  await sharp(art("logo"))
    .resize({ width: 1200 })
    .png({ compressionLevel: 9, palette: true, quality: 95 })
    .toFile(join(publicDir, "haikona-logo.png"));
  await sharp(join(gameDir, "art", "icon", "haikona_192.png"))
    .resize({ width: 96 })
    .png()
    .toFile(join(publicDir, "favicon.png"));
  // Over the top of the card on the home page, and over the zebra crossing.
  await sharp(art("frog-front"))
    .resize({ height: 400 })
    .webp({ quality: 86, alphaQuality: 92 })
    .toFile(join(publicDir, "cutout.webp"));
  // Every step cut to the same frame, side by side.
  const steps = Array.from({ length: WALK }, (_, i) => art(`walk-${i}`));
  const { info } = await sharp(
    await sharp(steps[0])
      .composite(steps.slice(1).map((input) => ({ input })))
      .png()
      .toBuffer(),
  )
    .trim({ threshold: 1 })
    .toBuffer({ resolveWithObject: true });
  const height = 300;
  const width = Math.round((info.width / info.height) * height);
  const walk = await Promise.all(
    steps.map(async (input, i) => ({
      input: await sharp(input)
        .extract({
          left: -info.trimOffsetLeft,
          top: -info.trimOffsetTop,
          width: info.width,
          height: info.height,
        })
        .resize(width, height)
        .png()
        .toBuffer(),
      left: i * width,
      top: 0,
    })),
  );
  await sharp({
    create: {
      width: width * WALK,
      height,
      channels: 4,
      background: "#0000",
    },
  })
    .composite(walk)
    .webp({ quality: 84, alphaQuality: 90 })
    .toFile(join(publicDir, "crossing.webp"));
  const size = async (file) => {
    const { width, height } = await sharp(file).metadata();
    return `${file.slice(publicDir.length + 1)} ${width} × ${height}`;
  };
  for (const name of ["haikona-logo-560", "cutout", "crossing"])
    console.log(`  ${await size(join(publicDir, `${name}.webp`))}`);
}

// The stage with the logo on it, for shared links and the game switcher.
if (want("share"))
  for (const [name, width, height, logoWidth, left, top] of [
    ["share.jpg", 1200, 630, 520, 36, 150],
    ["thumbnail.webp", 640, 336, 280, 16, 78],
  ]) {
    const logo = await sharp(art("logo"))
      .resize({ width: logoWidth })
      .toBuffer();
    const picture = sharp(frame("hero", 10))
      .resize({ width, height, fit: "cover" })
      .composite([{ input: logo, left, top }]);
    const file = join(publicDir, name);
    await (
      name.endsWith(".jpg")
        ? picture.jpeg({ quality: 86, mozjpeg: true })
        : picture.webp({ quality: 82 })
    ).toFile(file);
    await done(file);
  }
