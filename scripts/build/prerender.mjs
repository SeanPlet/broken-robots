// Writes every page of the site as real HTML after `vite build`: one file
// per route (index.html, once-upon-a-doodle/index.html, ...) and 404.html,
// each with its own head (title, description, share card, structured data),
// its game's theme, and the page itself already rendered, so visitors see
// content before any JavaScript runs and crawlers need none. Also writes
// games.json (what is public about each game, as data) and, with SITE_URL
// set, sitemap.xml and robots.txt. `--mode=unreleased` does the same for the
// build that shows unreleased games; any other build is checked to have
// nothing of them.
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "vite";
import { basePath, siteUrl } from "./site-url.ts";
import {
  outputFolder,
  traces,
  unreleasedIds,
  unreleasedShown,
} from "./unreleased.ts";

const root = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const mode =
  process.argv
    .find((argument) => argument.startsWith("--mode="))
    ?.slice("--mode=".length) ?? "production";
const shown = unreleasedShown(mode, root);
const dist = join(root, outputFolder(shown));
const serverDir = join(
  root,
  "node_modules",
  ".cache",
  shown ? "brs-prerender-unreleased" : "brs-prerender",
);
const site = process.env.SITE_URL
  ? new URL(siteUrl(process.env.SITE_URL))
  : undefined;
const base = basePath(process.env.SITE_URL);

if (!existsSync(join(dist, "index.html")))
  throw new Error("Run `vite build` first: index.html is missing.");

// The app, built once more for Node.
await build({
  root,
  mode,
  logLevel: "warn",
  build: {
    ssr: "src/entry-server.tsx",
    outDir: serverDir,
    emptyOutDir: true,
    manifest: false,
    sourcemap: false,
    copyPublicDir: false,
  },
});
const server = await import(
  pathToFileURL(join(serverDir, "entry-server.js")).href
);

const problems = server.validateCatalog();
if (problems.length)
  throw new Error(`The game catalogue has problems:\n${problems.join("\n")}`);

const template = await readFile(join(dist, "index.html"), "utf8");
const manifest = JSON.parse(
  await readFile(join(dist, ".vite", "manifest.json"), "utf8"),
);
const assets = await readdir(join(dist, "assets"));

/** Everything a page needs before it can show: its styles and code. */
function pageFiles(source) {
  const css = new Set();
  const js = new Set();
  const visit = (name) => {
    const chunk = manifest[name];
    // The entry (the shell) is already in the page.
    if (!chunk || chunk.isEntry || js.has(chunk.file)) return;
    js.add(chunk.file);
    for (const file of chunk.css ?? []) css.add(file);
    for (const child of chunk.imports ?? []) visit(child);
  };
  visit(source);
  if (!js.size) throw new Error(`${source} was not built`);
  return { css: [...css], js: [...js] };
}

/** The fonts of the first screen, so text appears in the right face at once. */
const studioFonts = ["bungee-latin-400-normal", "dm-sans-latin-wght-normal"];
function pageFonts(page) {
  return (page.game?.fonts ?? studioFonts).map((name) => {
    const file = assets.find(
      (asset) => asset.startsWith(`${name}-`) && asset.endsWith(".woff2"),
    );
    if (!file) throw new Error(`No built font called ${name}`);
    return file;
  });
}

function preloads(page) {
  const { css, js } = pageFiles(server.pageSource(page));
  return [
    ...css.map(
      (file) => `<link rel="stylesheet" crossorigin href="${base}${file}" />`,
    ),
    ...js.map(
      (file) =>
        `<link rel="modulepreload" crossorigin href="${base}${file}" />`,
    ),
    ...pageFonts(page).map(
      (file) =>
        `<link rel="preload" as="font" type="font/woff2" crossorigin href="${base}assets/${file}" />`,
    ),
  ].join("\n    ");
}

async function writePage(path, file) {
  const page = server.resolvePage(path);
  const head = server.headFor(page);
  const markup = await server.render(path);
  const html = template
    .replace("<!--app-head-->", server.renderHead(page, base, site))
    // After the shell's own stylesheet, so the game's theme wins as it does
    // when the game is opened without a reload.
    .replace("</head>", `  ${preloads(page)}\n  </head>`)
    .replace(
      '<html lang="en-ZA">',
      `<html lang="en-ZA" data-game="${head.gameId ?? "studio"}">`,
    )
    .replace(
      '<div id="root"><!--app-html--></div>',
      `<div id="root" data-path="${path}">${markup}</div>`,
    );
  if (html.includes("<!--app-"))
    throw new Error(`${file}: a placeholder was not filled`);
  const target = join(dist, file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html);
  console.log(`  ${file}  ${head.title}`);
  return page;
}

console.log("Prerendering pages:");
const pages = [await writePage("", "index.html")];
for (const path of server.pagePaths().slice(1))
  pages.push(await writePage(path, `${path}index.html`));
await writePage("404.html", "404.html");

await writeFile(
  join(dist, "games.json"),
  JSON.stringify(server.publicGameData(site), null, 2) + "\n",
);
console.log("  games.json");

// GitHub Pages: serve files as they are (no Jekyll processing).
await writeFile(join(dist, ".nojekyll"), "");

if (site) {
  const urls = pages.map(
    (page) => new URL(server.headFor(page).path, site).href,
  );
  await writeFile(
    join(dist, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((url) => `  <url><loc>${url}</loc></url>`)
      .join("\n")}\n</urlset>\n`,
  );
  await writeFile(
    join(dist, "robots.txt"),
    `User-agent: *\nAllow: /\n\nSitemap: ${new URL("sitemap.xml", site).href}\n`,
  );
  console.log(`  sitemap.xml and robots.txt for ${site.href}`);
} else {
  console.log(
    "  (no SITE_URL: skipped canonical URLs, sitemap.xml and robots.txt)",
  );
}

await rm(serverDir, { recursive: true, force: true });
// The manifest was only for this step: it is not part of the site.
await rm(join(dist, ".vite"), { recursive: true, force: true });

if (!shown) {
  const found = traces(unreleasedIds(root), root, dist);
  if (found.length)
    throw new Error(
      `This build is for the live site, and these files have something of a game that is not released:\n${found.join("\n")}`,
    );
}
