import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readFileSync, statSync } from "node:fs";
import {
  books,
  drawingsPerNight,
  facts,
  stickerNames,
  swordReactions,
  totals,
} from "../../src/games/once-upon-a-doodle/data/facts.ts";
import { onceUponADoodle } from "../../src/games/once-upon-a-doodle/meta.ts";

// The site's numbers come from the game's files (books.json is generated from
// them). These checks keep the generated data and the words on the page in
// step with each other.

describe("Once Upon a Doodle facts", () => {
  it("adds up", () => {
    assert.equal(totals.books, books.length);
    assert.equal(
      totals.drawings,
      books.reduce((sum, book) => sum + book.drawings, 0),
    );
    assert.equal(
      totals.endings,
      books.reduce((sum, book) => sum + book.endings, 0),
    );
  });

  it("matches the launch collection checked against the game", () => {
    assert.deepEqual(
      {
        books: totals.books,
        drawings: totals.drawings,
        endings: totals.endings,
        stickers: totals.stickers,
      },
      { books: 9, drawings: 54, endings: 46, stickers: 41 },
    );
    assert.equal(drawingsPerNight, 6);
    for (const book of books) assert.equal(book.drawings, 6, book.id);
  });

  it("gives every book a premise, an opening and first prompts", () => {
    for (const book of books) {
      assert.ok(book.title && book.premise, book.id);
      assert.ok(book.opening.length > 0, book.id);
      assert.ok(book.firstPrompts.length > 0, book.id);
    }
  });

  it("names every sticker it shows", () => {
    for (const [id, sticker] of Object.entries(stickerNames))
      assert.ok(sticker.name && sticker.description, id);
  });

  it("has three different drawings for the comparison", () => {
    assert.equal(
      new Set(Object.values(swordReactions).map((reaction) => reaction.dad))
        .size,
      3,
    );
  });

  it("does not use the store document's outdated ending count", () => {
    const words = JSON.stringify({ facts, onceUponADoodle });
    assert.doesNotMatch(words, /\b27 endings\b/);
  });

  it("offers no store link until one exists", () => {
    assert.deepEqual(onceUponADoodle.storeLinks, []);
  });

  it("matches the press kit's description of itself", () => {
    const kit = JSON.parse(
      readFileSync(
        new URL(
          "../../src/games/once-upon-a-doodle/data/press-kit.json",
          import.meta.url,
        ),
        "utf8",
      ),
    );
    const zip = statSync(new URL(`../../public/${kit.file}`, import.meta.url));
    assert.equal(
      zip.size,
      kit.bytes,
      "press-kit.json is out of date: run npm run media:press-kit",
    );
    assert.equal(
      kit.screenshots,
      kit.contents.filter((name: string) => name.startsWith("screenshots/"))
        .length,
    );
  });
});
