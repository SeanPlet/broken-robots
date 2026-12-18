import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resolvePage } from "../../src/games/catalog.ts";
import {
  headFor,
  renderHead,
  structuredData,
} from "../../src/platform/head.ts";

const site = new URL("https://brokenrobotstudio.co.za/");
const home = resolvePage("");
const game = resolvePage("once-upon-a-doodle/");
const missing = resolvePage("nope");

describe("headFor", () => {
  it("names the studio first on the home page", () => {
    const head = headFor(home);
    assert.match(head.title, /^Broken Robot Studios \| /);
    assert.match(head.description, /Once Upon a Doodle/);
    assert.equal(head.path, "");
    assert.equal(head.index, true);
  });

  it("names the game first on its page", () => {
    const head = headFor(game);
    assert.match(head.title, /^Once Upon a Doodle/);
    assert.equal(head.path, "once-upon-a-doodle/");
    assert.equal(head.gameId, "once-upon-a-doodle");
  });

  it("keeps descriptions short enough for search results", () => {
    for (const page of [home, game, missing])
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
    const html = renderHead(game, "/", site);
    assert.match(
      html,
      /<link rel="canonical" href="https:\/\/brokenrobotstudio\.co\.za\/once-upon-a-doodle\/" \/>/,
    );
    assert.match(
      html,
      /<meta property="og:image" content="https:\/\/brokenrobotstudio\.co\.za\/games\/once-upon-a-doodle\/share\.jpg" \/>/,
    );
    assert.doesNotMatch(html, /noindex/);
  });

  it("leaves out the canonical URL when the site URL is unknown", () => {
    const html = renderHead(game, "/", undefined);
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
    const html = renderHead(game, '/"><script>/', undefined);
    assert.doesNotMatch(html, /"><script>/);
  });
});

describe("structuredData", () => {
  it("describes the studio and the game, with no offers before a store page exists", () => {
    const data = structuredData(game, site);
    const graph = data["@graph"] as Record<string, unknown>[];
    const organization = graph.find((node) => node["@type"] === "Organization");
    const videoGame = graph.find((node) => node["@type"] === "VideoGame");
    assert.equal(organization?.name, "Broken Robot Studios");
    assert.equal(videoGame?.name, "Once Upon a Doodle");
    assert.equal(
      videoGame?.url,
      "https://brokenrobotstudio.co.za/once-upon-a-doodle/",
    );
    assert.equal("offers" in (videoGame ?? {}), false);
    assert.equal(
      "sameAs" in (organization ?? {}),
      false,
      "no unverified social profiles",
    );
  });
});
