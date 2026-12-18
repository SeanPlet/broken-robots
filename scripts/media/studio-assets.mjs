// The studio's own public files, made from its logo and favicon in
// src/studio/assets: the site favicon, a PNG logo for press and structured
// data, and the share card used by studio pages.
//
//   node scripts/media/studio-assets.mjs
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

const logo = await sharp(join(assets, "studio-logo.webp"))
  .resize({ width: 820 })
  .toBuffer();
const { height } = await sharp(logo).metadata();
await sharp({
  create: { width: 1200, height: 630, channels: 3, background: "#12141c" },
})
  .composite([{ input: logo, left: 190, top: Math.round((630 - height) / 2) }])
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile(join(out, "share.jpg"));
console.log("Studio favicon, logo and share card written to public/.");
