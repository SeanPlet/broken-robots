import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  gameCatalog,
  resolvePage,
  type Page,
} from "../../src/games/catalog.ts";
import {
  headFor,
  renderHead,
  structuredData,
} from "../../src/platform/head.ts";

const site = new URL("https://brokenrobotstudio.co.za/");
const home = resolvePage("");
const missing = resolvePage("nope");
// A future game with a page of its own (the featured game is the home page).
const second: Page = {
  kind: "game",
  game: { ...gameCatalog[0], id: "second", route: "second/", featured: false },
};

describe("headFor", () => {
  it("puts only the studio's name in the tab; the game is in everything else", () => {
    const head = headFor(home);
    assert.equal(head.title, "Broken Robot Studios");
    assert.equal(head.shareTitle, "Broken Robot Studios | Once Upon a Doodle");
    assert.match(head.description, /Once Upon a Doodle/);
    assert.equal(head.path, "");
    assert.equal(head.index, true);
    assert.equal(head.gameId, "once-upon-a-doodle");
  });

  it("gives another game's page its own address", () => {
    const head = headFor(second);
    assert.equal(head.path, "second/");
    assert.equal(head.gameId, "second");
  });

  it("keeps descriptions short enough for search results", () => {
    for (const page of [home, second, missing])
      assert.ok(
        headFor(page).description.length <= 170,
        headFor(page).description,
      );
  });

  it("keeps the missing page out of search engines", () => {
    assert.equal(headFor(missing).index, false);
  });
});

describe("renderHead", () => {
  it("writes absolute canonical and share URLs when the site URL is known", () => {
    const html = renderHead(home, "/", site);
    assert.match(
      html,
      /<link rel="canonical" href="https:\/\/brokenrobotstudio\.co\.za\/" \/>/,
    );
    assert.match(
      html,
      /<meta property="og:image" content="https:\/\/brokenrobotstudio\.co\.za\/games\/once-upon-a-doodle\/share\.jpg" \/>/,
    );
    assert.doesNotMatch(html, /noindex/);
    assert.match(html, /<title>Broken Robot Studios<\/title>/);
    assert.match(
      html,
      /<meta property="og:title" content="Broken Robot Studios \| Once Upon a Doodle" \/>/,
    );
    assert.match(
      renderHead(second, "/", site),
      /<link rel="canonical" href="https:\/\/brokenrobotstudio\.co\.za\/second\/" \/>/,
    );
  });

  it("leaves out the canonical URL when the site URL is unknown", () => {
    const html = renderHead(home, "/", undefined);
    assert.doesNotMatch(html, /rel="canonical"/);
    assert.match(html, /content="\/games\/once-upon-a-doodle\/share\.jpg"/);
  });

  it("serves below a base path", () => {
    const html = renderHead(home, "/sub/", new URL("https://example.com/sub/"));
    assert.match(html, /<link rel="icon" href="\/sub\/favicon\.png"/);
    assert.match(html, /href="https:\/\/example\.com\/sub\/"/);
  });

  it("marks the missing page noindex, with no structured data", () => {
    const html = renderHead(missing, "/", site);
    assert.match(html, /<meta name="robots" content="noindex" \/>/);
    assert.doesNotMatch(html, /rel="canonical"/);
    assert.doesNotMatch(html, /application\/ld\+json/);
  });

  it("escapes what it writes into attributes", () => {
    const html = renderHead(home, '/"><script>/', undefined);
    assert.doesNotMatch(html, /"><script>/);
  });
});

describe("structuredData", () => {
  it("describes the studio and the game, with no offers before a store page exists", () => {
    const data = structuredData(home, site);
    const graph = data["@graph"] as Record<string, unknown>[];
    const organization = graph.find((node) => node["@type"] === "Organization");
    const videoGame = graph.find((node) => node["@type"] === "VideoGame");
    assert.equal(organization?.name, "Broken Robot Studios");
    assert.equal(videoGame?.name, "Once Upon a Doodle");
    assert.equal(videoGame?.url, "https://brokenrobotstudio.co.za/");
    assert.equal("offers" in (videoGame ?? {}), false);
    assert.deepEqual((videoGame?.inLanguage as string[]).slice(0, 3), [
      "en",
      "zh-Hans",
      "zh-Hant",
    ]);
    assert.equal(
      "sameAs" in (organization ?? {}),
      false,
      "no unverified social profiles",
    );
  });
});
