import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { publicGames, resolvePage } from "../../src/games/catalog.ts";
import {
  headFor,
  renderHead,
  structuredData,
} from "../../src/platform/head.ts";

const site = new URL("https://brokenrobotstudio.co.za/");
const home = resolvePage("");
const doodle = resolvePage("once-upon-a-doodle/");
const fetch = resolvePage("go-fetch/");
const privacy = resolvePage("privacy/");
const missing = resolvePage("nope");

describe("headFor", () => {
  it("puts only the studio's name in the home page's tab; the games are in everything else", () => {
    const head = headFor(home);
    assert.equal(head.title, "Broken Robot Studios");
    assert.equal(
      head.shareTitle,
      "Broken Robot Studios | Playful games from South Africa",
    );
    for (const game of publicGames())
      assert.ok(head.description.includes(game.name), game.name);
    assert.equal(head.path, "");
    assert.equal(head.index, true);
    assert.equal(head.gameId, null);
    assert.equal(head.image.path, "studio/share.jpg");
  });

  it("gives each game's page its own address, title and share card", () => {
    const seen = new Set<string>();
    for (const [page, id] of [
      [doodle, "once-upon-a-doodle"],
      [fetch, "go-fetch"],
    ] as const) {
      const head = headFor(page);
      assert.equal(head.path, `${id}/`);
      assert.equal(head.gameId, id);
      assert.equal(head.image.path, `games/${id}/share.jpg`);
      seen.add(head.title).add(head.description);
    }
    assert.equal(seen.size, 4);
  });

  it("keeps descriptions short enough for search results", () => {
    for (const page of [home, doodle, fetch, privacy, missing])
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
      /<meta property="og:image" content="https:\/\/brokenrobotstudio\.co\.za\/studio\/share\.jpg" \/>/,
    );
    assert.doesNotMatch(html, /noindex/);
    assert.match(html, /<title>Broken Robot Studios<\/title>/);
    assert.match(
      html,
      /<meta property="og:title" content="Broken Robot Studios \| Playful games from South Africa" \/>/,
    );
    assert.match(
      renderHead(fetch, "/", site),
      /<link rel="canonical" href="https:\/\/brokenrobotstudio\.co\.za\/go-fetch\/" \/>/,
    );
  });

  it("leaves out the canonical URL when the site URL is unknown", () => {
    const html = renderHead(home, "/", undefined);
    assert.doesNotMatch(html, /rel="canonical"/);
    assert.match(html, /content="\/studio\/share\.jpg"/);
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

  it("sends old links to moved sections on to the game, from the home page only", () => {
    const html = renderHead(home, "/sub/", undefined);
    assert.match(html, /location\.replace\('\/sub\/once-upon-a-doodle\/'/);
    assert.match(html, /'gallery'/);
    assert.doesNotMatch(renderHead(doodle, "/", site), /location\.replace/);
  });

  it("adds no visitor counting that nobody has chosen", () => {
    assert.doesNotMatch(renderHead(home, "/", site), /<script defer/);
  });

  it("escapes what it writes into attributes", () => {
    const html = renderHead(home, '/"><script>/', undefined);
    assert.doesNotMatch(html, /"><script>/);
  });
});

describe("structuredData", () => {
  const graphOf = (page: typeof home) =>
    structuredData(page, site)["@graph"] as Record<string, unknown>[];
  const ofType = (page: typeof home, type: string) =>
    graphOf(page).filter((node) => node["@type"] === type);

  it("describes the studio and every game on the home page", () => {
    const [organization] = ofType(home, "Organization");
    assert.equal(organization.name, "Broken Robot Studios");
    // Only the profile the owner has confirmed.
    assert.deepEqual(organization.sameAs, ["https://discord.gg/Djedac2bMb"]);
    assert.deepEqual(
      ofType(home, "VideoGame").map((game) => game.url),
      [
        "https://brokenrobotstudio.co.za/once-upon-a-doodle/",
        "https://brokenrobotstudio.co.za/go-fetch/",
      ],
    );
  });

  it("describes one game on its own page, with no offers before a store page exists", () => {
    for (const page of [doodle, fetch]) {
      const games = ofType(page, "VideoGame");
      assert.equal(games.length, 1);
      assert.equal(games[0].name, page.game?.name);
      assert.equal("offers" in games[0], false);
      assert.equal(ofType(page, "BreadcrumbList").length, 1);
    }
    assert.deepEqual(
      (ofType(doodle, "VideoGame")[0].inLanguage as string[]).slice(0, 3),
      ["en", "zh-Hans", "zh-Hant"],
    );
  });
});
