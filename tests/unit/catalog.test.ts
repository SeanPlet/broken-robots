import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  featuredGame,
  gameCatalog,
  gamePath,
  pagePaths,
  publicGames,
  resolvePage,
  validateCatalog,
} from "../../src/games/catalog.ts";
import type { GameMeta } from "../../src/games/types.ts";

const doodle = gameCatalog[0];

/** A second game for testing, built from the real one. */
function game(overrides: Partial<GameMeta>): GameMeta {
  return { ...doodle, featured: false, ...overrides };
}

describe("the game catalogue", () => {
  it("has no mistakes", () => {
    assert.deepEqual(validateCatalog(), []);
  });

  it("shows Once Upon a Doodle, and only Once Upon a Doodle", () => {
    assert.deepEqual(
      publicGames().map((entry) => entry.id),
      ["once-upon-a-doodle"],
    );
    assert.equal(featuredGame().id, "once-upon-a-doodle");
  });

  it("never offers a store link that is not https", () => {
    for (const entry of gameCatalog)
      for (const link of entry.storeLinks)
        assert.match(link.url, /^https:\/\//);
  });

  it("does not mention Brickhold", () => {
    assert.doesNotMatch(JSON.stringify(gameCatalog), /brickhold/i);
  });
});

describe("resolvePage", () => {
  it("opens the studio home page with the featured game", () => {
    for (const path of ["", "/", "index.html", "/index.html"]) {
      const page = resolvePage(path);
      assert.equal(page.kind, "home", path);
      assert.equal(page.game?.id, "once-upon-a-doodle");
    }
  });

  it("has no separate page for the featured game: the home page is its page", () => {
    for (const path of ["once-upon-a-doodle", "once-upon-a-doodle/"])
      assert.equal(resolvePage(path).kind, "not-found", path);
    assert.equal(gamePath(doodle), "");
    assert.deepEqual(pagePaths(), [""]);
  });

  it("treats anything else as a missing page", () => {
    for (const path of [
      "brickhold/",
      "fourward/",
      "once-upon-a-doodle/extra/",
      "nope",
    ])
      assert.equal(resolvePage(path).kind, "not-found", path);
  });

  it("does not route a hidden game", () => {
    const catalog = [
      doodle,
      game({ id: "secret", route: "secret/", visibility: "hidden" }),
    ];
    assert.equal(resolvePage("secret/", catalog).kind, "not-found");
    assert.deepEqual(pagePaths(catalog), [""]);
  });

  it("routes a second public game to its own page, with or without the slash", () => {
    const catalog = [doodle, game({ id: "second", route: "second/" })];
    for (const path of ["second", "second/", "/second/", "second/index.html"]) {
      const page = resolvePage(path, catalog);
      assert.equal(page.kind, "game", path);
      assert.equal(page.game?.id, "second");
    }
    assert.deepEqual(pagePaths(catalog), ["", "second/"]);
    assert.equal(resolvePage("", catalog).game?.id, "once-upon-a-doodle");
  });
});

describe("validateCatalog", () => {
  it("finds duplicate ids and routes", () => {
    const problems = validateCatalog([doodle, game({})]);
    assert.ok(
      problems.some((problem) =>
        problem.startsWith('Duplicate id "once-upon-a-doodle"'),
      ),
    );
    assert.ok(
      problems.some((problem) =>
        problem.startsWith('Duplicate route "once-upon-a-doodle/"'),
      ),
    );
  });

  it("finds a badly formed route", () => {
    const problems = validateCatalog([
      game({ id: "x", route: "Bad Route", featured: true }),
    ]);
    assert.ok(problems.some((problem) => problem.includes("lowercase slug")));
  });

  it("finds a store link that is not https", () => {
    const problems = validateCatalog([
      game({
        featured: true,
        storeLinks: [
          {
            store: "steam",
            kind: "page",
            label: "Steam",
            url: "http://example.com",
          },
        ],
      }),
    ]);
    assert.ok(problems.some((problem) => problem.includes("must be https")));
  });

  it("needs exactly one public game to feature", () => {
    assert.ok(
      validateCatalog([]).some((problem) =>
        problem.includes("at least one public game"),
      ),
    );
    const two = validateCatalog([
      doodle,
      game({ id: "b", route: "b/", featured: true }),
    ]);
    assert.ok(
      two.some((problem) =>
        problem.includes("Only one public game can be featured"),
      ),
    );
    const hidden = validateCatalog([
      game({ visibility: "hidden", featured: true }),
    ]);
    assert.ok(
      hidden.some((problem) =>
        problem.includes("hidden game cannot be featured"),
      ),
    );
  });
});
