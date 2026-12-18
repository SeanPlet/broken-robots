// Turns the footage recorded by capture.mjs into the website's media: the
// hero loop, the gameplay film, the "how a night works" clips, gallery
// screenshots, the drawing comparison and the share images.
//
//   node scripts/media/once-upon-a-doodle/encode.mjs --work=<capture folder>
//
// Every frame comes from a real recording of the game. Nothing is painted
// over or generated: the script only cuts, crops, scales, crossfades and
// compresses. Cuts are placed by the markers the capture scene writes
// (<work>/out/<take>-markers.json), never by guessing.
//
// Needs ffmpeg with libsvtav1 and libx264 on the PATH.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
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
const work = resolve(args.work ?? join(tmpdir(), "brs-doodle-capture"));
const movies = join(work, "movies");
const stills = join(work, "out");
const checks = join(work, "check");
const only = args.only ? String(args.only).split(",") : null;

const publicDir = join(root, "public", "games", "once-upon-a-doodle");
const mediaDir = join(root, "src", "games", "once-upon-a-doodle", "media");
const gameAssets = join(root, "src", "games", "once-upon-a-doodle", "assets");
const scratch = join(work, "encode-scratch");
const FPS = 30;
// Movie frame n is marker frame n + OFFSET (measured: the drawn still of a
// take matches the movie one frame earlier than its marker).
const OFFSET = -1;

// Crops of a 1920×1080 frame: the illustrated left page of the open
// storybook, and the drawing page on the right.
const storyPage = { left: 72, top: 292, width: 876, height: 668 };
const drawingPage = { left: 978, top: 300, width: 860, height: 650 };

const report = [];

function ffmpeg(argv) {
  const result = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-v", "error", "-y", ...argv],
    {
      stdio: ["ignore", "inherit", "inherit"],
    },
  );
  if (result.status !== 0) throw new Error(`ffmpeg failed: ${argv.join(" ")}`);
}

const markerCache = new Map();
async function markers(take) {
  if (!markerCache.has(take)) {
    const file = join(stills, `${take}-markers.json`);
    markerCache.set(take, JSON.parse(await readFile(file, "utf8")));
  }
  return markerCache.get(take);
}

/** Seconds into a take's movie at a marker, plus an offset in frames. */
async function at(take, moment, frames = 0) {
  const found = (await markers(take)).markers.find((m) => m.moment === moment);
  if (!found) throw new Error(`${take} has no "${moment}" marker`);
  return (found.frame + OFFSET + frames) / FPS;
}

const movie = (take) => join(movies, `${take}.avi`);

function want(name) {
  return !only || only.some((prefix) => name.startsWith(prefix));
}

/**
 * Encodes segments of the recordings, joined by short crossfades, to an AV1
 * WebM and an H.264 MP4 (no audio: the site never plays sound on its own,
 * and the game's music is not cleared for the web).
 */
async function film(
  name,
  outDir,
  segments,
  { width, height, fade = 0.4, crf = {}, poster },
) {
  if (!want(name)) return;
  const inputs = [];
  const filters = [];
  segments.forEach((segment, index) => {
    inputs.push(
      "-ss",
      segment.start.toFixed(3),
      "-t",
      segment.duration.toFixed(3),
      "-i",
      segment.file,
    );
    filters.push(
      `[${index}:v]scale=${width}:${height}:flags=lanczos,fps=${FPS},format=yuv420p,setpts=PTS-STARTPTS[s${index}]`,
    );
  });
  let last = "s0";
  let length = segments[0].duration;
  for (let index = 1; index < segments.length; index++) {
    const out = `x${index}`;
    filters.push(
      `[${last}][s${index}]xfade=transition=fade:duration=${fade}:offset=${(length - fade).toFixed(3)}[${out}]`,
    );
    length += segments[index].duration - fade;
    last = out;
  }
  const graph = filters.join(";");
  await mkdir(outDir, { recursive: true });
  const base = join(outDir, name);
  ffmpeg([
    ...inputs,
    "-filter_complex",
    graph,
    "-map",
    `[${last}]`,
    "-an",
    "-c:v",
    "libsvtav1",
    "-preset",
    "5",
    "-crf",
    String(crf.av1 ?? 38),
    "-g",
    "240",
    "-pix_fmt",
    "yuv420p",
    `${base}.webm`,
  ]);
  ffmpeg([
    ...inputs,
    "-filter_complex",
    graph,
    "-map",
    `[${last}]`,
    "-an",
    "-c:v",
    "libx264",
    "-preset",
    "slow",
    "-crf",
    String(crf.h264 ?? 24),
    "-profile:v",
    "high",
    "-level",
    "4.0",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    `${base}.mp4`,
  ]);
  // Shown until the video plays: the first frame, or a chosen one.
  const first = await frame(
    poster?.take ?? segments[0].take,
    poster?.seconds ?? segments[0].start,
  );
  await sharp(first)
    .resize(width, height)
    .webp({ quality: 78, effort: 6 })
    .toFile(`${base}-poster.webp`);
  report.push({
    output: `${base}.{webm,mp4}, ${name}-poster.webp`,
    seconds: Number(length.toFixed(2)),
    from: segments.map(
      (s) => `${s.label} (${s.start.toFixed(2)}s +${s.duration.toFixed(2)}s)`,
    ),
  });
}

/** A segment of a take between two moments (or a moment plus a duration). */
async function segment(take, from, to, label) {
  const start =
    typeof from === "number" ? from : await at(take, ...[from].flat());
  const end =
    typeof to === "number" ? start + to : await at(take, ...[to].flat());
  return {
    take,
    file: movie(take),
    start,
    duration: end - start,
    label: `${take}: ${label}`,
  };
}

/** One frame of a take's movie, as a PNG buffer. */
async function frame(take, seconds) {
  await mkdir(scratch, { recursive: true });
  const file = join(scratch, `${take}-${seconds.toFixed(3)}.png`);
  ffmpeg([
    "-ss",
    seconds.toFixed(3),
    "-i",
    movie(take),
    "-frames:v",
    "1",
    file,
  ]);
  return readFile(file);
}

/** WebP copies of an image at the given widths: name-<width>.webp. */
async function picture(
  name,
  outDir,
  source,
  widths,
  { crop, quality = 80, label },
) {
  if (!want(name)) return;
  await mkdir(outDir, { recursive: true });
  for (const width of widths) {
    let image = sharp(source);
    if (crop) image = image.extract(crop);
    await image
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 6 })
      .toFile(join(outDir, `${name}-${width}.webp`));
  }
  report.push({
    output: join(outDir, `${name}-{${widths.join(",")}}.webp`),
    from: label,
  });
}

const still = (name) => join(stills, `${name}.png`);
const check = (look, name) => join(checks, look, `${name}.png`);

// ---------------------------------------------------------------- hero loop
// The title screen's bedroom with the game's menu hidden: Dad and his child
// in bed, the book open, string lights twinkling. A frame-matched loop
// (4.6 s and 18.5 s are near-identical) closed with a one-second crossfade.
const loop = { start: 4.6, end: 18.5, fade: 1 };
if (want("hero")) {
  const length = loop.end - loop.start;
  const graph =
    `[0:v]scale=1920:1080,fps=${FPS},format=yuv420p,setpts=PTS-STARTPTS[body];` +
    `[1:v]scale=1920:1080,fps=${FPS},format=yuv420p,setpts=PTS-STARTPTS[head];` +
    `[body][head]xfade=transition=fade:duration=${loop.fade}:offset=${length - loop.fade}[v]`;
  const inputs = [
    "-ss",
    String(loop.start),
    "-t",
    String(length),
    "-i",
    movie("room"),
    "-ss",
    String(loop.start - loop.fade),
    "-t",
    String(loop.fade),
    "-i",
    movie("room"),
  ];
  await mkdir(publicDir, { recursive: true });
  // AV1 for most browsers, HEVC for Apple devices without AV1, and a small
  // H.264 copy for anything older.
  ffmpeg([
    ...inputs,
    "-filter_complex",
    graph,
    "-map",
    "[v]",
    "-an",
    "-c:v",
    "libsvtav1",
    "-preset",
    "4",
    "-crf",
    "36",
    "-g",
    "300",
    "-pix_fmt",
    "yuv420p",
    join(publicDir, "hero-room.webm"),
  ]);
  ffmpeg([
    ...inputs,
    "-filter_complex",
    graph,
    "-map",
    "[v]",
    "-an",
    "-c:v",
    "libx265",
    "-preset",
    "slow",
    "-crf",
    "27",
    "-tag:v",
    "hvc1",
    "-x265-params",
    "log-level=error:keyint=300",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    join(publicDir, "hero-room-hevc.mp4"),
  ]);
  ffmpeg([
    ...inputs,
    "-filter_complex",
    graph.replace("[v]", "[full];[full]scale=1280:720:flags=lanczos[v]"),
    "-map",
    "[v]",
    "-an",
    "-c:v",
    "libx264",
    "-preset",
    "slow",
    "-crf",
    "25",
    "-profile:v",
    "high",
    "-level",
    "4.0",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    join(publicDir, "hero-room.mp4"),
  ]);
  // The poster is the loop's first frame, so the swap to video is invisible.
  const poster = await frame("room", loop.start);
  for (const [file, width] of [
    ["hero-room-poster.webp", 1920],
    ["hero-room-poster-960.webp", 960],
  ])
    await sharp(poster)
      .resize({ width })
      .webp({ quality: 78, effort: 6 })
      .toFile(join(publicDir, file));
  report.push({
    output:
      "public/games/once-upon-a-doodle/hero-room.{webm,mp4}, hero-room-poster*.webp",
    from: `room: ${loop.start}s to ${loop.end}s, looped with a ${loop.fade}s crossfade`,
  });

  // Share card and switcher thumbnail: the same bedroom with the game's logo
  // where the title screen puts it.
  const logo = await sharp(join(gameAssets, "ui", "logo.webp"))
    .resize({ width: 520 })
    .toBuffer();
  const card = await sharp(poster)
    .resize(1200, 675)
    .extract({ left: 0, top: 22, width: 1200, height: 630 })
    .composite([{ input: logo, left: 650, top: 150 }])
    .toBuffer();
  await sharp(card)
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(join(publicDir, "share.jpg"));
  await sharp(card)
    .resize(640, 336)
    .webp({ quality: 80 })
    .toFile(join(publicDir, "thumbnail.webp"));
  report.push({
    output: "public/games/once-upon-a-doodle/share.jpg, thumbnail.webp",
    from: "hero poster frame + the game's logo (content/assets/ui/logo.webp)",
  });
}

// ------------------------------------------------------- the bedtime film
// One night with the knight, from the title screen to the last drawing. No
// ending pages: they name the ending, and the site keeps endings a surprise.
const night = "night-knight";
await film(
  "bedtime-story",
  join(mediaDir, "film"),
  [
    await segment(night, ["title", 16], 3.2, "title screen"),
    await segment(night, ["still:bedtime", 30], 4.4, "bedtime"),
    await segment(night, ["select", 4], ["choose", 30], "choosing a book"),
    await segment(
      night,
      ["page1-drawn", -150],
      ["page1-drawn"],
      "drawing a lantern",
    ),
    await segment(night, "page1-done", 4, "the lantern in the story"),
    await segment(
      night,
      ["page2-drawn", -180],
      ["page2-drawn"],
      "drawing a bridge",
    ),
    await segment(night, "page2-done", 4.4, "the bridge in the story"),
    await segment(
      night,
      ["page4-drawn", -140],
      ["page4-drawn"],
      "drawing the dragon",
    ),
    await segment(night, "page4-done", 4.4, "the dragon in the story"),
    await segment(night, "page5-done", 4.4, "the shield in the story"),
    await segment(night, "page6-done", 3.6, "the crown in the story"),
  ],
  {
    width: 1280,
    height: 720,
    crf: { av1: 40, h264: 25 },
    poster: { take: night, seconds: await at(night, "still:page4-drawn") },
  },
);

// --------------------------------------------------- how a night works
const steps = join(mediaDir, "steps");
const clip = { width: 960, height: 540, crf: { av1: 40, h264: 26 } };
await film(
  "choose",
  steps,
  [await segment(night, ["select", 4], ["choose", 36], "choosing a book")],
  clip,
);
await film(
  "prompt",
  steps,
  [
    await segment(
      night,
      ["page2-draw", -150],
      ["page2-draw", 6],
      "Dad reads page two; the bridge is missing",
    ),
  ],
  clip,
);
await film(
  "draw",
  steps,
  [
    await segment(
      night,
      ["page4-drawn", -215],
      ["page4-drawn"],
      "drawing the dragon",
    ),
  ],
  clip,
);
await film(
  "story",
  steps,
  [await segment(night, "page4-done", 5.4, "the dragon in the story")],
  clip,
);
await picture("keep", steps, check("library", "library_04_books"), [960, 640], {
  label: "the game's library look: My storybooks",
});

// ------------------------------------------------------------ gallery
const shots = join(mediaDir, "shots");
const gallery = [
  ["title", still(`${night}-title`), "title screen"],
  ["choose", still(`${night}-select`), "choosing tonight's book"],
  ["lantern", still(`${night}-page1-drawn`), "drawing a lantern"],
  ["bridge", still(`${night}-page2-drawn`), "drawing a bridge"],
  ["bridge-story", still(`${night}-page2-reaction`), "the bridge in the story"],
  ["dragon", still(`${night}-page4-drawn`), "drawing the dragon"],
  ["shield-story", still(`${night}-page5-reaction`), "the shield in the story"],
  ["cauldron", still("night-witch-page2-drawn"), "drawing a cauldron"],
  ["cat", still("night-witch-page4-drawn"), "drawing a cat for the witch"],
  ["storybooks", check("library", "library_04_books"), "My storybooks"],
  ["stickers", check("album", "album_08_endings"), "the sticker album"],
  [
    "share",
    check("sharing", "sharing_07_storybook"),
    "sharing a storybook file",
  ],
];
for (const [name, source, label] of gallery)
  await picture(name, shots, source, [1600, 800], {
    label: `${source.replace(work, "<work>")}: ${label}`,
  });

// -------------------------------------------- drawings change the story
// "Draw an enormous sword." Three drawings, three versions of the page.
const compare = join(mediaDir, "compare");
await picture("before", compare, still("compare-sword-blank"), [880, 440], {
  crop: storyPage,
  label: "compare-sword: the page before drawing",
});
for (const subject of ["sword", "banana", "pizza"]) {
  await picture(
    `${subject}-drawing`,
    compare,
    still(`compare-${subject}-drawn`),
    [860, 430],
    { crop: drawingPage, label: `compare-${subject}: the drawing` },
  );
  await picture(
    `${subject}-story`,
    compare,
    still(`compare-${subject}-reaction-late`),
    [880, 440],
    { crop: storyPage, label: `compare-${subject}: the page with the drawing` },
  );
}

await rm(scratch, { recursive: true, force: true });
const log = join(work, "encode-report.json");
await writeFile(log, JSON.stringify(report, null, 2));
console.log(`Encoded ${report.length} items. Sources: ${log}`);
