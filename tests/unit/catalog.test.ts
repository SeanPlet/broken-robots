import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  gameCatalog,
  movedSection,
  pagePaths,
  publicGames,
  resolvePage,
  validateCatalog,
} from "../../src/games/catalog.ts";
import { stageLamps, stageLabels } from "../../src/games/platforms.ts";
import { publicGameData } from "../../src/games/public-data.ts";
import type { GameMeta } from "../../src/games/types.ts";

const doodle = gameCatalog[0];

/** Another game for testing, built from a real one. */
function game(overrides: Partial<GameMeta>): GameMeta {
  return { ...doodle, ...overrides };
}

describe("the game catalogue", () => {
  it("has no mistakes", () => {
    assert.deepEqual(validateCatalog(), []);
  });

  it("shows the two announced games, in order", () => {
    assert.deepEqual(
      publicGames().map((entry) => entry.id),
      ["once-upon-a-doodle", "go-fetch"],
    );
  });

  it("never offers a store link that is not https", () => {
    for (const entry of gameCatalog)
      for (const link of entry.storeLinks)
        assert.match(link.url, /^https:\/\//);
  });

  it("does not mention games that are not announced", () => {
    assert.doesNotMatch(
      JSON.stringify([gameCatalog, publicGameData(undefined)]),
      /brickhold|fourward/i,
    );
  });

  it("plans for Steam first, then Google Play and Huawei, and never for Apple", () => {
    for (const entry of gameCatalog) {
      assert.deepEqual(
        entry.platforms.map((platform) => platform.id),
        ["steam", "google-play", "huawei-appgallery"],
      );
      assert.doesNotMatch(
        JSON.stringify(entry),
        /\biOS\b|iPhone|iPad|App Store|Apple/,
      );
    }
  });

  it("lights green only for what can be played now", () => {
    for (const [stage, lamp] of Object.entries(stageLamps))
      assert.equal(lamp === "green", stage === "out-now", stage);
    assert.equal(stageLabels["out-now"], "Out now");
    for (const entry of gameCatalog)
      if (entry.status !== "released")
        for (const platform of entry.platforms)
          assert.notEqual(stageLamps[platform.stage], "green", entry.id);
  });
});

describe("resolvePage", () => {
  it("opens the studio's home page", () => {
    for (const path of ["", "/", "index.html", "/index.html"]) {
      const page = resolvePage(path);
      assert.equal(page.kind, "home", path);
      assert.equal(page.game, null);
    }
  });

  it("gives every game a page, with or without the slash", () => {
    for (const path of [
      "go-fetch",
      "go-fetch/",
      "/go-fetch/",
      "go-fetch/index.html",
    ]) {
      const page = resolvePage(path);
      assert.equal(page.kind, "game", path);
      assert.equal(page.game?.id, "go-fetch");
    }
    assert.equal(
      resolvePage("once-upon-a-doodle/").game?.id,
      "once-upon-a-doodle",
    );
    assert.deepEqual(pagePaths(), [
      "",
      "once-upon-a-doodle/",
      "go-fetch/",
      "privacy/",
    ]);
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
    assert.ok(!pagePaths(catalog).includes("secret/"));
  });
});

describe("movedSection", () => {
  it("sends the old home page's sections to Once Upon a Doodle", () => {
    assert.equal(movedSection("#gallery"), "once-upon-a-doodle/#gallery");
    assert.equal(movedSection("press"), "once-upon-a-doodle/#press");
  });

  it("leaves the studio's own sections alone", () => {
    for (const id of ["#story", "#contact", "#games", "#community", ""])
      assert.equal(movedSection(id), null, id);
  });
});

describe("validateCatalog", () => {
  const finds = (catalog: GameMeta[], words: string) =>
    assert.ok(
      validateCatalog(catalog).some((problem) => problem.includes(words)),
      `${words}: ${validateCatalog(catalog).join("; ")}`,
    );

  it("finds duplicate ids and routes", () => {
    finds([doodle, game({})], 'Duplicate id "once-upon-a-doodle"');
    finds([doodle, game({})], 'Duplicate route "once-upon-a-doodle/"');
  });

  it("finds a badly formed route, or one the studio uses itself", () => {
    finds([game({ id: "x", route: "Bad Route" })], "lowercase slug");
    finds([game({ id: "x", route: "privacy/" })], "one of the studio's pages");
  });

  it("finds a store link that is not https", () => {
    finds(
      [
        game({
          storeLinks: [
            {
              store: "steam",
              kind: "page",
              label: "Steam",
              url: "http://example.com",
            },
          ],
        }),
      ],
      "must be https",
    );
  });

  it("does not let a game be sold, or called out, before it is", () => {
    finds(
      [
        game({
          storeLinks: [
            {
              store: "steam",
              kind: "buy",
              label: "Buy",
              url: "https://example.com",
            },
          ],
        }),
      ],
      "cannot be sold",
    );
    finds(
      [
        game({
          platforms: [{ id: "steam", stage: "out-now", device: "Windows PC" }],
        }),
      ],
      "but the game is not",
    );
  });

  it("needs at least one public game", () => {
    finds([], "at least one public game");
    finds([game({ visibility: "hidden" })], "at least one public game");
  });
});
