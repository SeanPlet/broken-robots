import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { basePath, siteUrl } from "../../scripts/build/site-url.ts";

describe("siteUrl", () => {
  it("is undefined when unset", () => {
    assert.equal(siteUrl(undefined), undefined);
    assert.equal(siteUrl("  "), undefined);
  });

  it("always ends with a slash", () => {
    assert.equal(
      siteUrl("https://brokenrobotstudio.co.za")?.href,
      "https://brokenrobotstudio.co.za/",
    );
    assert.equal(
      siteUrl("https://example.com/sub//")?.href,
      "https://example.com/sub/",
    );
  });

  it("refuses credentials, queries, fragments and other protocols", () => {
    for (const value of [
      "https://user:pass@example.com/",
      "https://example.com/?a=1",
      "https://example.com/#top",
      "ftp://example.com/",
    ])
      assert.throws(() => siteUrl(value), /SITE_URL/, value);
  });
});

describe("basePath", () => {
  it("is / without a site URL, or the URL's path", () => {
    assert.equal(basePath(undefined), "/");
    assert.equal(basePath("https://brokenrobotstudio.co.za"), "/");
    assert.equal(
      basePath("https://example.github.io/broken-robot-studios-website"),
      "/broken-robot-studios-website/",
    );
  });
});
