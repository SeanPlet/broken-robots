// The studio's own public files, made from its logo and favicon in
// src/studio/assets: the site favicon, a PNG logo for press and structured
// data, and the share card used by studio pages.
//
//   node scripts/media/studio-assets.mjs [--art=<studio art folder>]
//
// The home page's robot, dog and lettering come from the studio's approved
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
    "ball",
    "paw_big",
    "dog_sit",
    "dog_run_a",
  ])
    await sharp(join(art, `${name}.png`))
      .webp({ quality: 90, alphaQuality: 95, effort: 6 })
      .toFile(join(pieces, `${name.replaceAll("_", "-")}.webp`));

  // The studio's title picture is 1920 × 1080; these are its own positions.
  const picture = await sharp({
    create: { width: 1920, height: 1080, channels: 3, background: "#fddfc0" },
  })
    .composite(
      Object.entries({
        robot: [108, 148],
        lamp_red: [312, 326],
        lamp_yellow: [352, 420],
        lamp_green: [384, 520],
        marks: [493, 138],
        word_broken: [780, 297],
        word_robot: [853, 526],
        ball: [960, 798],
        paw_big: [1113, 816],
        paw_small: [1194, 840],
        dog_sit: [578, 452],
      }).map(([name, [left, top]]) => ({
        input: join(art, `${name}.png`),
        left,
        top,
      })),
    )
    .png()
    .toBuffer();
  await sharp(picture)
    .extract({ left: 24, top: 40, width: 1840, height: 966 })
    .resize(1200, 630)
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(join(out, "share.jpg"));
}
console.log("Studio favicon, logo, art and share card written.");
