// The studio's own public files, made from its logo and favicon in
// src/studio/assets: the site favicon, a PNG logo for press and structured
// data, the share card used by studio pages, and small copies of the games'
// logos for the home page.
//
//   node scripts/media/studio-assets.mjs [--art=<studio art folder>]
//
// The home page's robot and lettering come from the studio's approved
// colour art, which lives with the games (assets/branding/studio). There they
// are tan and brown, for Go Fetch!'s opening; the studio wears its own
// colours here: a teal robot with steel joints, and its name in white. Given
// that folder, the script repaints the pieces for the web and draws the share
// card from them; without it, both are left as they are.
import { copyFile, mkdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const assets = join(root, "src", "studio", "assets");
const out = join(root, "public", "studio");
await mkdir(out, { recursive: true });

await sharp(join(assets, "studio-logo.webp"))
  .png({ compressionLevel: 9 })
  .toFile(join(out, "broken-robot-studios-logo.png"));

// Small copies for the navigation and the studio section.
for (const width of [240, 480, 960])
  await sharp(join(assets, "studio-logo.webp"))
    .resize({ width })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(join(assets, `studio-logo-${width}.webp`));

// The games' logos at the size the home page shows them.
for (const [folder, name] of [
  ["go-fetch", "go-fetch-logo"],
  ["once-upon-a-doodle", "once-upon-a-doodle-logo"],
]) {
  const file = join(root, "public", "games", folder, name);
  const { width, height } = await sharp(`${file}.png`)
    .resize({ width: 560 })
    .webp({ quality: 88, alphaQuality: 95, effort: 6 })
    .toFile(`${file}-560.webp`);
  console.log(`${name}-560.webp: ${width} × ${height}`);
}

const art = process.argv
  .find((argument) => argument.startsWith("--art="))
  ?.slice(6);

/** A colour for each level of light, dark to bright: [level, "#rrggbb"]. */
const paints = {
  // The tan panels turn teal, the brown joints and holes steel.
  robot: [
    [0.05, "#12181c"],
    [0.25, "#2f3b42"],
    [0.42, "#4a5c64"],
    [0.55, "#3a8389"],
    [0.7, "#52adae"],
    [0.85, "#8ad3cd"],
    [1, "#e2f8f2"],
  ],
  word: [
    [0.04, "#8b979a"],
    [0.12, "#cfd7d6"],
    [0.2, "#e9eeec"],
    [0.35, "#fbfdfb"],
    [1, "#ffffff"],
  ],
  marks: [[0, "#ffd36b"]],
};

/** One piece of the art in the studio's colours: its shading, new paint. */
async function repaint(name, paint, { keep = () => 0, holes = [] } = {}) {
  const { data, info } = await sharp(join(art, `${name}.png`))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const stops = paint.map(([level, hex]) => [
    level,
    [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)),
  ]);
  const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
  const colour = (level) => {
    const next = stops.findIndex(([at]) => at >= level);
    if (next === 0) return stops[0][1];
    if (next < 0) return stops.at(-1)[1];
    const [from, a] = stops[next - 1];
    const [to, b] = stops[next];
    return mix(a, b, (level - from) / (to - from));
  };
  const light = (at) =>
    (data[at] * 0.2126 + data[at + 1] * 0.7152 + data[at + 2] * 0.0722) / 255;

  // Gaps where the picture behind was left in.
  for (const [x, y] of holes) {
    const queue = [y * width + x];
    while (queue.length) {
      const pixel = queue.pop();
      const at = pixel * 4;
      if (!data[at + 3] || light(at) < 0.8) continue;
      data[at + 3] = 0;
      queue.push(pixel - 1, pixel + 1, pixel - width, pixel + width);
    }
  }

  // Specks of it left along the edges take the colour of what is beside them,
  // the innermost first.
  const around = (pixel) =>
    [-width - 1, -width, -width + 1, -1, 1, width - 1, width, width + 1].map(
      (step) => pixel + step,
    );
  const solid = Uint8Array.from({ length: width * height }, (_, pixel) =>
    data[pixel * 4 + 3] ? 1 : 0,
  );
  const rounds = [];
  for (let round = 0; round < 3; round++) {
    const specks = [];
    for (let y = 1; y < height - 1; y++)
      for (let x = 1; x < width - 1; x++) {
        const pixel = y * width + x;
        if (
          solid[pixel] &&
          light(pixel * 4) > 0.78 &&
          around(pixel).some((next) => !solid[next])
        )
          specks.push(pixel);
      }
    for (const pixel of specks) solid[pixel] = 0;
    rounds.unshift(specks);
  }
  for (const specks of rounds)
    for (const pixel of specks) {
      const beside = around(pixel).filter((next) => solid[next]);
      if (!beside.length) continue;
      for (let i = 0; i < 3; i++)
        data[pixel * 4 + i] =
          beside.reduce((sum, next) => sum + data[next * 4 + i], 0) /
          beside.length;
      solid[pixel] = 1;
    }

  // It was cut out roughly, of a light picture. Blurring its outline and then
  // tightening it takes the last pixel off, or a pale line would show around
  // it on a dark page, and leaves a smooth edge.
  const outline = await sharp(
    Buffer.from(
      Array.from({ length: width * height }, (_, i) => data[i * 4 + 3]),
    ),
    { raw: { width, height, channels: 1 } },
  )
    .blur(1.7)
    .extractChannel(0)
    .raw()
    .toBuffer();
  const alpha = (at) => {
    const t = Math.min(1, Math.max(0, (outline[at] / 255 - 0.5) / 0.34));
    return 255 * t * t * (3 - 2 * t);
  };

  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4;
      const old = [...data.subarray(at, at + 3)];
      mix(colour(light(at)), old, keep(x, y, old)).forEach((value, i) => {
        data[at + i] = Math.round(value);
      });
      data[at + 3] = Math.round(alpha(y * width + x));
    }
  return sharp(data, { raw: { width, height, channels: 4 } })
    .png()
    .toBuffer();
}

/** The plaster on its chest stays orange. */
function plaster(x, y, rgb) {
  if (x < 280 || x > 357 || y < 533 || y > 605) return 0;
  const most = Math.max(...rgb);
  const saturation = (most - Math.min(...rgb)) / Math.max(most, 1);
  return Math.min(1, Math.max(0, (saturation - 0.5) / 0.12));
}

if (art) {
  const folder = join(assets, "art");
  await mkdir(folder, { recursive: true });
  const pieces = {
    robot: await repaint("robot", paints.robot, {
      keep: plaster,
      holes: [[93, 324]],
    }),
    lamp_red: await readFile(join(art, "lamp_red.png")),
    lamp_yellow: await readFile(join(art, "lamp_yellow.png")),
    lamp_green: await readFile(join(art, "lamp_green.png")),
    marks: await repaint("marks", paints.marks),
    word_broken: await repaint("word_broken", paints.word),
    word_robot: await repaint("word_robot", paints.word),
  };
  for (const [name, piece] of Object.entries(pieces))
    await sharp(piece)
      .webp({ quality: 90, alphaQuality: 95, effort: 6 })
      .toFile(join(folder, `${name.replaceAll("_", "-")}.webp`));

  // The robot and its name, as they sit in the studio's own title picture,
  // without the dog that joins them there: that belongs to Go Fetch!.
  const glow = `<svg xmlns="http://www.w3.org/2000/svg" width="1760" height="924">
    <radialGradient id="g" cx="430" cy="500" r="760" gradientUnits="userSpaceOnUse">
      <stop stop-color="#3f6b52"/><stop offset="1" stop-color="#20282d"/>
    </radialGradient><rect width="1760" height="924" fill="url(#g)"/></svg>`;
  const places = {
    robot: [120, 118],
    lamp_red: [324, 296],
    lamp_yellow: [364, 390],
    lamp_green: [396, 490],
    marks: [505, 108],
    word_broken: [668, 244],
    word_robot: [741, 473],
  };
  const place = (names) =>
    names.map((name) => ({
      input: pieces[name],
      left: places[name][0],
      top: places[name][1],
    }));
  const picture = await sharp(Buffer.from(glow))
    .composite(place(Object.keys(places)))
    .png()
    .toBuffer();
  await sharp(picture)
    .resize(1200, 630)
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(join(out, "share.jpg"));

  // The browser tab shows its face.
  const robot = await sharp({
    create: { width: 1760, height: 924, channels: 4, background: "#0000" },
  })
    .composite(place(["robot", "lamp_red", "lamp_yellow", "lamp_green"]))
    .png()
    .toBuffer();
  await sharp(robot)
    .extract({ left: 138, top: 232, width: 412, height: 398 })
    .resize(128, 128, { fit: "contain", background: "#0000" })
    .png({ compressionLevel: 9 })
    .toFile(join(assets, "studio-favicon.png"));
}
await copyFile(
  join(assets, "studio-favicon.png"),
  join(root, "public", "favicon.png"),
);
console.log("Studio favicon, logo, art and share card written.");
