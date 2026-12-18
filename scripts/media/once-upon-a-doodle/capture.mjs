// Records genuine Once Upon a Doodle footage for the website with Godot's
// Movie Maker, without touching the game project.
//
//   node scripts/media/once-upon-a-doodle/capture.mjs --look=room
//   node scripts/media/once-upon-a-doodle/capture.mjs --look=night --book=knight --take=a
//   node scripts/media/once-upon-a-doodle/capture.mjs --look=compare --subject=pizza
//   node scripts/media/once-upon-a-doodle/capture.mjs --stills --look=album --books=12
//
// Options: --game=<project> (default ~/Documents/once-upon-a-doodle),
// --godot=<editor exe> (or GODOT), --work=<folder> (default: OS temp),
// --fresh (copy the game again). Any other --key=value goes to the capture
// scene. Output: <work>/movies/<look>[-take].avi, stills and markers in
// <work>/out. Encode for the web with encode.mjs.
import { spawnSync } from "node:child_process";
import { cp, mkdir, readFile, rm, writeFile, copyFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, resolve, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const args = Object.fromEntries(
  process.argv.slice(2).map((argument) => {
    const [key, ...value] = argument.replace(/^--/, "").split("=");
    return [key, value.length ? value.join("=") : true];
  }),
);
const game = resolve(
  args.game ?? join(homedir(), "Documents", "once-upon-a-doodle"),
);
const godot =
  args.godot ??
  process.env.GODOT ??
  "Q:/SteamLibrary/steamapps/common/Godot Engine/godot.windows.opt.tools.64.exe";
const work = resolve(args.work ?? join(tmpdir(), "brs-doodle-capture"));
const look = args.look ?? "room";
const take = args.take ? `-${args.take}` : "";
const snapshot = join(work, "snapshot");
const skipped = [".git", "build", join("tools", "automation", "logs")];

if (!existsSync(join(game, "project.godot")))
  throw new Error(`No Godot project at ${game}`);

async function headCommit() {
  const head = (await readFile(join(game, ".git", "HEAD"), "utf8")).trim();
  if (!head.startsWith("ref: ")) return head;
  const reference = head.slice(5);
  const loose = join(game, ".git", ...reference.split("/"));
  if (existsSync(loose))
    return `${reference} ${(await readFile(loose, "utf8")).trim()}`;
  return reference;
}

if (args.fresh) await rm(snapshot, { recursive: true, force: true });
if (!existsSync(join(snapshot, "project.godot"))) {
  console.log(`Copying ${game} to ${snapshot} (read-only use of the game)…`);
  await cp(game, snapshot, {
    recursive: true,
    filter: (source) => {
      const inside = relative(game, source);
      return !skipped.some(
        (folder) => inside === folder || inside.startsWith(folder + sep),
      );
    },
  });
  await writeFile(
    join(work, "snapshot-source.txt"),
    `${game}\n${await headCommit()}\n`,
  );
}
for (const file of ["website_capture.gd", "website_capture.tscn"])
  await copyFile(join(here, file), join(snapshot, "tests", "visual", file));
// Movie Maker's MJPEG is the master for the web encodes: keep it near-lossless.
// It records the size the window opens at, which the project overrides to
// 1280 x 720, so the snapshot (only) opens at the capture size instead.
const [width, height] = String(args.window ?? "1920x1080").split("x");
await writeFile(
  join(snapshot, "override.cfg"),
  [
    "[display]",
    "",
    `window/size/window_width_override=${width}`,
    `window/size/window_height_override=${height}`,
    "",
    "[editor]",
    "",
    "movie_writer/mjpeg_quality=0.96",
    "",
  ].join("\n"),
);

const movies = join(work, "movies");
const out = join(work, "out");
const saves = join(work, "saves", `${look}${take}-${Date.now()}`);
for (const folder of [movies, out, saves])
  await mkdir(folder, { recursive: true });
const movie = join(movies, `${look}${take}.avi`);
const passThrough = Object.entries(args)
  .filter(
    ([key]) =>
      !["game", "godot", "work", "fresh", "take", "stills"].includes(key),
  )
  .map(([key, value]) => `--${key}=${value}`);

// --stills: no movie. Runs one of the game's own visual-check looks (for
// example --look=album --books=12) and keeps the PNGs it writes, in
// <work>/check/<look>. The website's album, library and sharing stills come
// from these.
if (args.stills) {
  const stills = join(work, "check", `${look}${take}`);
  await mkdir(stills, { recursive: true });
  console.log(`Taking stills of the game's "${look}" look → ${stills}`);
  const check = spawnSync(
    godot,
    [
      "--path",
      snapshot,
      "res://tests/visual/visual_check.tscn",
      "--",
      "--keep-window",
      `--save-root=${saves}`,
      `--out=${stills}`,
      `--window=${args.window ?? "1920x1080"}`,
      `--name=${look}${take}`,
      ...passThrough.filter((argument) => !argument.startsWith("--window=")),
    ],
    { stdio: "inherit", timeout: 15 * 60_000 },
  );
  if (check.status !== 0)
    throw new Error(`Godot exited with ${check.status ?? check.signal}`);
  console.log(`Done: ${stills}`);
  process.exit(0);
}

const godotArgs = [
  "--path",
  snapshot,
  "--write-movie",
  movie,
  "--fixed-fps",
  String(args.fps ?? 30),
  // Movie Maker records the size the window opens at, not a later resize.
  "--resolution",
  String(args.window ?? "1920x1080"),
  "res://tests/visual/website_capture.tscn",
  "--",
  `--save-root=${saves}`,
  `--out=${out}`,
  `--name=${look}${take}`,
  ...passThrough,
];
console.log(`Recording ${look}${take} → ${movie}`);
const run = spawnSync(godot, godotArgs, {
  stdio: "inherit",
  timeout: 30 * 60_000,
});
if (run.status !== 0)
  throw new Error(`Godot exited with ${run.status ?? run.signal}`);
console.log(`Done: ${movie}`);
