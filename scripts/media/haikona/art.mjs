// Makes the still artwork of the Haikona! page out of the game itself: every
// animal (plain and dressed up), every kind of card, the card back and the
// logo, all on a clear ground with the game's dark outline.
//
//   node scripts/media/haikona/art.mjs --game=<dodge_this folder> --work=<capture folder>
//
// Writes PNGs to <capture folder>/art. encode.mjs makes the site's files.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { openGame } from "./stage.mjs";
import { outfits, WALK } from "./outfits.mjs";

const args = Object.fromEntries(
  process.argv.slice(2).map((argument) => {
    const [key, ...value] = argument.replace(/^--/, "").split("=");
    return [key, value.join("=")];
  }),
);
if (!args.game || !args.work)
  throw new Error("Say where the game (--game) and the captures (--work) are.");
const out = join(resolve(args.work), "art");
await mkdir(out, { recursive: true });
const root = fileURLToPath(new URL("../../..", import.meta.url));

const { browser, page } = await openGame(resolve(args.game), {
  width: 1280,
  height: 720,
});

await page.evaluate(() => {
  const T = window.THREE;
  const INK = "#2b1a12";
  const size = 1024;
  const ball = new T.SphereGeometry(1, 48, 36);
  const paint = (color, roughness = 0.75) =>
    new T.MeshStandardMaterial({ color, roughness });
  const mesh = (geometry, material, x = 0, y = 0, z = 0, parent) => {
    const object = new T.Mesh(geometry, material);
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  };
  const looks = window.DODGE_LOOKS({ T, mesh, paint, ball, INK });
  const gl = new T.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  gl.setSize(size, size, false);

  const canvas = () => {
    const element = document.createElement("canvas");
    element.width = element.height = size;
    return element;
  };

  // One animal, lit as the game lights it, cut out like a sticker.
  window.animal = (kind, fit, pose = {}) => {
    const room = new T.Scene();
    const key = new T.DirectionalLight("#fff3da", 2.3);
    key.position.set(-2, 4, 5);
    room.add(new T.HemisphereLight("#fff", "#ffcf9e", 2.1), key);
    const base = new T.Group();
    const body = new T.Group();
    const a = {
      p: 0,
      root: base,
      body,
      feet: [],
      stars: new T.Group(),
      peepers: [],
      gob: null,
    };
    a.stars.visible = false;
    base.add(body);
    room.add(base);
    looks.build(a, kind);
    looks.wear(a, fit);
    looks.gab(a, pose.gape ?? 0.55);
    base.rotation.set(0, pose.turn ?? -0.32, pose.lean ?? 0);
    if (pose.step !== undefined) {
      // One foot after the other, as the game runs, with a waddle.
      a.feet.forEach((foot, i) => {
        const at = pose.step + i * Math.PI;
        foot.position.z = 0.08 + Math.sin(at) * 0.26;
        foot.position.y = 0.1 + Math.max(0, Math.cos(at)) * 0.17;
      });
      body.position.y = Math.abs(Math.cos(pose.step)) * 0.07;
      body.rotation.set(0.07, 0, Math.sin(pose.step) * 0.06);
    }
    const camera = new T.PerspectiveCamera(20, 1, 0.1, 40);
    camera.position.set(0, 1.7, 8.6);
    camera.lookAt(0, 1.18, 0);
    gl.render(room, camera);

    const flat = canvas();
    const shade = flat.getContext("2d");
    shade.drawImage(gl.domElement, 0, 0);
    shade.globalCompositeOperation = "source-in";
    shade.fillStyle = INK;
    shade.fillRect(0, 0, size, size);
    const picture = canvas();
    const draw = picture.getContext("2d");
    for (let step = 0; step < 48; step++)
      draw.drawImage(
        flat,
        Math.cos((step / 24) * Math.PI) * 11,
        Math.sin((step / 24) * Math.PI) * 11,
      );
    draw.drawImage(gl.domElement, 0, 0);
    return picture.toDataURL();
  };
});

async function save(name, url, trim = true) {
  const picture = sharp(Buffer.from(url.split(",")[1], "base64"));
  await (trim ? picture.trim({ threshold: 1 }) : picture).toFile(
    join(out, `${name}.png`),
  );
}

// Every picture of an animal keeps the same frame, so changing its clothes
// does not move it.
for (const [kind, sets] of Object.entries(outfits))
  for (const [index, fit] of [{}, ...sets].entries())
    await save(
      `${kind}-${index}`,
      await page.evaluate(([k, f]) => window.animal(k, f), [kind, fit]),
      false,
    );
// The frog looks straight out over the edge of the cards it stands on.
await save(
  "frog-front",
  await page.evaluate(() =>
    window.animal("frog", {}, { turn: 0, gape: 0.9, lean: 0.05 }),
  ),
);

// The pig crosses the road on the studio's home page, a step at a time.
for (let step = 0; step < WALK; step++)
  await save(
    `walk-${step}`,
    await page.evaluate(
      ([fit, at]) =>
        window.animal("pig", fit, { turn: 1.02, gape: 0.7, step: at }),
      [outfits.pig[2], (step / WALK) * Math.PI * 2],
    ),
    false,
  );

const card = (kind, color, n) =>
  page.evaluate((face) => window.DODGE.API.card(face), { kind, color, n });
const colors = ["red", "blue", "green", "yellow"];
for (const color of colors)
  for (let n = 1; n <= 7; n++)
    await save(`card-num-${color}-${n}`, await card("num", color, n));
for (const kind of ["plus2", "skip", "reverse", "swap", "storm", "duel"])
  for (const color of colors)
    await save(`card-${kind}-${color}`, await card(kind, color));
for (const color of colors)
  await save(`card-party-${color}`, await card("party", color));
for (const kind of ["plus4", "wild", "no"])
  await save(`card-${kind}-any`, await card(kind, "any"));
for (const back of ["classic", "candy", "pizza", "lava", "space"])
  await save(
    `back-${back}`,
    await page.evaluate((id) => window.DODGE.API.backPic(id), back),
  );
await browser.close();

// The logo, as the game's menu puts it together.
const font = (
  await readFile(
    join(
      root,
      "node_modules/@fontsource/titan-one/files/titan-one-latin-400-normal.woff2",
    ),
  )
).toString("base64");
const face = async (name) =>
  `data:image/png;base64,${(await readFile(join(out, `${name}.png`))).toString("base64")}`;
const { chromium } = await import("@playwright/test");
const logoBrowser = await chromium.launch({
  executablePath: process.env.CHROMIUM || undefined,
});
const logoPage = await logoBrowser.newPage({
  viewport: { width: 1800, height: 1300 },
});
const words = `
  h1 { position: relative; margin: 0; font: 400 292px/0.95 "Titan"; color: #fff; text-align: center;
       white-space: nowrap; -webkit-text-stroke: 46px #2b1a12; paint-order: stroke fill;
       stroke-linejoin: round; rotate: -3deg; filter: drop-shadow(0 13px 0 #2b1a12); }
  h1 span { display: block; font-size: 0.34em; line-height: 1; margin-top: 0.08em; letter-spacing: 0.03em;
            color: #ffd23f; -webkit-text-stroke-width: 34px; }`;
const page1 = (cards) => `<!doctype html><style>
  @font-face { font-family: Titan; src: url(data:font/woff2;base64,${font}); }
  body { margin: 0; width: 1800px; height: 1300px; display: grid; place-items: center; }
  #logo { position: relative; padding: ${cards ? "330px" : "60px"} 60px 60px; }
  #logo img { position: absolute; top: 20px; left: 50%; width: 400px; filter: drop-shadow(0 12px 0 #2b1a1240); }
  ${words}</style>
  <div id="logo">${cards}<h1>Haikona!<span>The Card Game</span></h1></div>`;
const fan = [
  ["card-plus4-any", "translate: -125% 15%; rotate: -19deg"],
  ["card-party-red", "translate: 25% 15%; rotate: 20deg"],
  ["card-no-any", "translate: -50% 0; rotate: 3deg"],
];
const cards = (
  await Promise.all(
    fan.map(
      async ([name, style]) =>
        `<img src="${await face(name)}" style="${style}">`,
    ),
  )
).join("");
for (const [name, inside] of [
  ["logo", cards],
  ["wordmark", ""],
]) {
  await logoPage.setContent(page1(inside));
  await logoPage.evaluate(() => document.fonts.load("292px Titan"));
  await logoPage.evaluate(() => document.fonts.ready);
  const shot = await logoPage.screenshot({ omitBackground: true });
  await writeFile(
    join(out, `${name}.png`),
    await sharp(shot).trim().toBuffer(),
  );
}
await logoBrowser.close();
console.log(`Art in ${out}`);
