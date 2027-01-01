import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";
import {
  outputFolder,
  traces,
  unreleasedIds,
  unreleasedShown,
} from "../../scripts/build/unreleased.ts";
import {
  gameCatalog,
  pagePaths,
  publicGames,
  resolvePage,
} from "../../src/games/catalog.ts";
import { publicGameData } from "../../src/games/public-data.ts";
import type { GameMeta } from "../../src/games/types.ts";
import { headFor } from "../../src/platform/head.ts";

// The feature toggle: unreleased games are there while developing, and nowhere
// in what is published.

const root = join(import.meta.dirname, "../..");
const ids = unreleasedIds(root);

/** What the catalogue says in a process with the toggle on. */
function withToggleOn() {
  const script = `
    import { gameCatalog, pagePaths, publicGames, resolvePage, validateCatalog } from "./src/games/catalog.ts";
    import { headFor } from "./src/platform/head.ts";
    console.log(JSON.stringify({
      catalog: gameCatalog,
      shown: publicGames().map((game) => game.id),
      paths: pagePaths(),
      problems: validateCatalog(),
      home: headFor(resolvePage("")).description,
      kinds: gameCatalog.map((game) => resolvePage(game.route).kind),
    }));`;
  return JSON.parse(
    execFileSync(
      process.execPath,
      ["--no-warnings", "--input-type=module", "-e", script],
      {
        cwd: root,
        env: { ...process.env, SHOW_UNRELEASED: "true" },
        encoding: "utf8",
      },
    ),
  ) as {
    catalog: GameMeta[];
    shown: string[];
    paths: string[];
    problems: string[];
    home: string;
    kinds: string[];
  };
}

describe("with the toggle off, as on the live site", () => {
  it("has no unreleased game anywhere", () => {
    const everything = JSON.stringify([
      gameCatalog,
      publicGames(),
      pagePaths(),
      publicGameData(undefined),
      headFor(resolvePage("")),
    ]).toLowerCase();
    assert.ok(ids.length > 0);
    for (const id of ids) {
      assert.ok(!everything.includes(id), id);
      assert.equal(resolvePage(`${id}/`).kind, "not-found");
    }
  });

  it("does not show one that is in the list by mistake", () => {
    const catalog = [
      ...gameCatalog,
      {
        ...gameCatalog[0],
        id: "secret",
        route: "secret/",
        visibility: "unreleased",
      } as GameMeta,
    ];
    assert.equal(resolvePage("secret/", catalog).kind, "not-found");
    assert.ok(!pagePaths(catalog).includes("secret/"));
  });
});

describe("with the toggle on", () => {
  const on = withToggleOn();

  it("shows every unreleased game after the others, like any other game", () => {
    assert.deepEqual(on.shown, [...publicGames().map(({ id }) => id), ...ids]);
    for (const id of ids) assert.ok(on.paths.includes(`${id}/`), id);
    assert.ok(on.kinds.every((kind) => kind === "game"));
    assert.deepEqual(on.problems, []);
  });

  it("names them all on the home page, in a proper list", () => {
    assert.match(
      on.home,
      /^Once Upon a Doodle, Go Fetch! and Haikona! are playful/,
    );
    assert.ok(on.home.length <= 170, on.home);
  });

  it("holds them to the same rules", () => {
    for (const game of on.catalog.filter(({ id }) => ids.includes(id))) {
      assert.equal(game.visibility, "unreleased");
      assert.deepEqual(
        game.platforms.map((platform) => platform.id),
        ["steam", "google-play", "huawei-appgallery"],
      );
      assert.doesNotMatch(
        JSON.stringify(game),
        /\biOS\b|iPhone|iPad|App Store|Apple|\bUNO\b|—/,
      );
    }
  });

  it("keeps their public files apart from the live site's", () => {
    for (const game of on.catalog.filter(({ id }) => ids.includes(id))) {
      const files = [
        game.thumbnail,
        game.card.poster,
        ...game.card.video.map((video) => video.src),
        game.card.logo.src,
        game.card.cutout.src,
        game.logo,
        game.favicon,
        game.seo.image.path,
        ...(game.crossing ? [game.crossing.src] : []),
      ];
      for (const file of files) {
        assert.ok(existsSync(join(root, "unreleased", file)), file);
        assert.ok(!existsSync(join(root, "public", file)), file);
      }
    }
  });
});

describe("the build", () => {
  const { SITE_URL, SHOW_UNRELEASED } = process.env;
  const nowhere = mkdtempSync(join(tmpdir(), "brs-env-"));
  const put = (name: string, value: string | undefined) => {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  };
  afterEach(() => {
    put("SITE_URL", SITE_URL);
    put("SHOW_UNRELEASED", SHOW_UNRELEASED);
  });

  it("is on while developing and off for what is published", () => {
    put("SITE_URL", undefined);
    put("SHOW_UNRELEASED", undefined);
    assert.equal(unreleasedShown("development", nowhere), true);
    assert.equal(unreleasedShown("unreleased", nowhere), true);
    assert.equal(unreleasedShown("live", nowhere), false);
    assert.equal(unreleasedShown("production", nowhere), false);
  });

  it("does as SHOW_UNRELEASED says", () => {
    put("SITE_URL", undefined);
    put("SHOW_UNRELEASED", "false");
    assert.equal(unreleasedShown("development", nowhere), false);
    put("SHOW_UNRELEASED", "true");
    assert.equal(unreleasedShown("production", nowhere), true);
  });

  it("refuses to publish with the toggle on", () => {
    put("SITE_URL", "https://example.com/");
    put("SHOW_UNRELEASED", undefined);
    assert.throws(() => unreleasedShown("unreleased", nowhere), /SITE_URL/);
    put("SHOW_UNRELEASED", "true");
    assert.throws(() => unreleasedShown("production", nowhere), /SITE_URL/);
    put("SHOW_UNRELEASED", undefined);
    assert.equal(unreleasedShown("production", nowhere), false);
  });

  it("never writes unreleased games into dist", () => {
    assert.equal(outputFolder(false), "dist");
    assert.notEqual(outputFolder(true), "dist");
  });

  it("finds a game in any file: its name, or a copy of one of its pictures", () => {
    const project = mkdtempSync(join(tmpdir(), "brs-project-"));
    const write = (path: string, data: string | Buffer) => {
      mkdirSync(join(project, path, ".."), { recursive: true });
      writeFileSync(join(project, path), data);
    };
    write("src/games/secret/media/boulder.webp", "a boulder");
    write("unreleased/games/secret/card.mp4", "a clip");
    write("dist/index.html", "Only what is out.");
    write("dist/assets/a.js", 'route:"secret/"');
    write("dist/assets/Secret-logo.webp", "a logo");
    write(
      "dist/assets/kit.zip",
      Buffer.from([0, 255, ...Buffer.from("SECRET"), 7]),
    );
    // As the bundler would name them.
    write("dist/assets/boulder-BPBh7qPi.webp", "a boulder");
    write("dist/assets/card-CNNAmUup.mp4", "a clip");
    write("dist/assets/dog-CGjPiYGR.webp", "a dog");
    const dist = join(project, "dist");
    assert.deepEqual(traces(["secret"], project, dist), [
      "assets/Secret-logo.webp",
      "assets/a.js",
      "assets/boulder-BPBh7qPi.webp",
      "assets/card-CNNAmUup.mp4",
      "assets/kit.zip",
    ]);
    assert.deepEqual(traces([], project, dist), []);
    rmSync(project, { recursive: true });
  });
});
