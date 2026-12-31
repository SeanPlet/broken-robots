// The studio's own public files, made from its logo and favicon in
// src/studio/assets: the site favicon, a PNG logo for press and structured
// data, the share card used by studio pages, and small copies of the games'
// logos for the home page.
//
//   node scripts/media/studio-assets.mjs [--art=<studio art folder>]
//
// The home page's robot and lettering come from the studio's approved
// colour art, which lives with the games (assets/branding/studio). Given that
// folder, the script copies its pieces for the web and draws the share card
// from them; without it, both are left as they are.
import { copyFile, mkdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const assets = join(root, "src", "studio", "assets");
const out = join(root, "public", "studio");
await mkdir(out, { recursive: true });

await copyFile(
  join(assets, "studio-favicon.png"),
  join(root, "public", "favicon.png"),
);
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
if (art) {
  const pieces = join(assets, "art");
  await mkdir(pieces, { recursive: true });
  for (const name of [
    "robot",
    "lamp_red",
    "lamp_yellow",
    "lamp_green",
    "marks",
    "word_broken",
    "word_robot",
  ])
    await sharp(join(art, `${name}.png`))
      .webp({ quality: 90, alphaQuality: 95, effort: 6 })
      .toFile(join(pieces, `${name.replaceAll("_", "-")}.webp`));

  // The robot and its name, as they sit in the studio's own title picture,
  // without the dog that joins them there: that belongs to Go Fetch!.
  const picture = await sharp({
    create: { width: 1760, height: 924, channels: 3, background: "#fddfc0" },
  })
    .composite(
      Object.entries({
        robot: [120, 118],
        lamp_red: [324, 296],
        lamp_yellow: [364, 390],
        lamp_green: [396, 490],
        marks: [505, 108],
        word_broken: [668, 244],
        word_robot: [741, 473],
      }).map(([name, [left, top]]) => ({
        input: join(art, `${name}.png`),
        left,
        top,
      })),
    )
    .png()
    .toBuffer();
  await sharp(picture)
    .resize(1200, 630)
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(join(out, "share.jpg"));
}
console.log("Studio favicon, logo, art and share card written.");
