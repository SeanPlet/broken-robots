import { createHash } from "node:crypto";
import { cpSync, existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { loadEnv, normalizePath, type Plugin } from "vite";

// The build's half of the feature toggle in src/platform/unreleased.ts.
//
// An unreleased game's public files wait in unreleased/, laid out like
// public/. The live build never looks in there.

/** Vite's modes that show unreleased games: `vite`, and `--mode unreleased`. */
const modes = ["development", "unreleased"];

/**
 * Whether unreleased games are shown. SHOW_UNRELEASED=true or false, in the
 * environment or in a .env.local file, wins over the mode.
 */
export function unreleasedShown(mode: string, root: string): boolean {
  const wanted = loadEnv(mode, root, "SHOW_UNRELEASED").SHOW_UNRELEASED;
  const shown = wanted ? wanted === "true" : modes.includes(mode);
  if (shown && process.env.SITE_URL)
    throw new Error(
      "Unreleased games are switched on, and SITE_URL says this is for the live site. Switch them off (no SHOW_UNRELEASED, no --mode unreleased) to publish.",
    );
  return shown;
}

/** Where a build goes. Only dist/ is ever published. */
export const outputFolder = (shown: boolean) =>
  shown ? "dist-unreleased" : "dist";

/** Serves, or copies into the build, what is in unreleased/. */
export function unreleasedFiles(root: string, base: string): Plugin {
  const folder = join(root, "unreleased");
  let outDir = "";
  let ssr = false;
  return {
    name: "brs-unreleased-files",
    configResolved(config) {
      outDir = join(root, config.build.outDir);
      ssr = Boolean(config.build.ssr);
    },
    configureServer(server) {
      server.middlewares.use((request, _response, next) => {
        const [path, query] = (request.url ?? "/").split("?");
        if (path.startsWith(base)) {
          const file = decodeURIComponent(path.slice(base.length));
          if (/\.\w+$/.test(file) && existsSync(join(folder, file)))
            request.url = `${base}unreleased/${path.slice(base.length)}${query ? `?${query}` : ""}`;
        }
        next();
      });
    },
    writeBundle() {
      if (!ssr && existsSync(folder))
        cpSync(folder, outDir, { recursive: true });
    },
  };
}

/** The ids of the games waiting in unreleased/. */
export function unreleasedIds(root: string): string[] {
  const games = join(root, "unreleased", "games");
  return existsSync(games) ? readdirSync(games) : [];
}

/**
 * For a build without unreleased games: reads none of their source. Dropping
 * the code that asks for it is not enough, because the bundler puts every
 * picture of a module it has read into the build, used or not.
 */
export function withoutUnreleased(root: string): Plugin {
  const folders = unreleasedIds(root).map(
    (id) => normalizePath(join(root, "src", "games", id)) + "/",
  );
  return {
    name: "brs-without-unreleased",
    enforce: "pre",
    load(id) {
      if (folders.some((folder) => normalizePath(id).startsWith(folder)))
        // Whatever is asked of it, it has, and it is nothing.
        return { code: "export default {};", syntheticNamedExports: true };
    },
  };
}

const filesIn = (folder: string) =>
  existsSync(folder)
    ? readdirSync(folder, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => join(entry.parentPath, entry.name))
    : [];

/**
 * Every file of a build that has something of these games: one that names one,
 * in its name or inside, or that is a copy of a file of theirs.
 */
export function traces(
  ids: readonly string[],
  root: string,
  dist: string,
): string[] {
  const named = (text: string) =>
    ids.some((id) => text.toLowerCase().includes(id.toLowerCase()));
  const print = (data: Buffer) =>
    createHash("sha256").update(data).digest("hex");
  const theirs = new Set(
    ids
      .flatMap((id) => [
        ...filesIn(join(root, "src", "games", id)),
        ...filesIn(join(root, "unreleased", "games", id)),
      ])
      .map((file) => print(readFileSync(file))),
  );
  return filesIn(dist)
    .filter((file) => {
      const data = readFileSync(file);
      return (
        named(relative(dist, file)) ||
        // Byte for byte, so names inside pictures and archives are found too.
        named(data.toString("latin1")) ||
        theirs.has(print(data))
      );
    })
    .map((file) => relative(dist, file).split(sep).join("/"))
    .sort();
}
