import { useId, useRef, useState, type KeyboardEvent } from "react";
import { books, nightLength, totals, type Book } from "../data/facts.ts";
import { RoomLife, type Life } from "../room-life.tsx";
import { Bubble } from "../ui.tsx";
import { numberWord } from "../words.ts";
import "./bookshelf.css";

const covers = import.meta.glob<string>("../assets/book/cover-*.webp", {
  eager: true,
  import: "default",
});
const cover = (id: string, width: 310 | 620) =>
  covers[`../assets/book/cover-${id}-${width}.webp`];

// The game shelves its books five to a shelf (scenes/library/bookcase.gd).
const shelves = [books.slice(0, 5), books.slice(5)];

// The room the shelves are in (scenes/library/library.gd): its garland of
// paper stars glowing in turn, and dust in the lamp's light on the right, in
// the painting's pixels, placed as the painting is (cover, centre top).
const life: Life = {
  painting: { width: 2048, height: 1152, x: 0.5, y: 0 },
  glows: Array.from({ length: 21 }, (_, index) => {
    const t = index / 20;
    return {
      at: [200 + t * 1840, 60 + Math.abs(Math.sin(t * 17.4 + 0.2)) * 38],
      reach: 54,
      colour: [1, 0.8, 0.45],
      strength: 0.45,
    } as const;
  }),
  lights: [{ at: [1930, 470], reach: 420, motes: 10 }],
  dust: 14,
};

/**
 * The game's bookcase with all nine storybooks. Choosing one shows what the
 * book selection screen shows (premise, length, how many endings it hides),
 * the pictures a night might start with, and the book's real opening lines,
 * spoken in the room as the game speaks them. Nothing about how a story ends.
 *
 * Every book's details are always in the page, laid over each other in the
 * same rows, and only the chosen book's are shown: the panel is as tall as
 * the longest of them and nothing moves when another book is chosen.
 */
export function Bookshelf() {
  const [chosen, setChosen] = useState<Book>(books[0]);
  // Said aloud by screen readers when another book is chosen, not on arrival.
  const [said, setSaid] = useState("");
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const detailsId = useId();

  function choose(book: Book) {
    setChosen(book);
    setSaid(`${book.title}. ${book.premise}`);
  }

  function move(event: KeyboardEvent, index: number) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      event.key
    ];
    let next =
      step === undefined
        ? undefined
        : (index + step + books.length) % books.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = books.length - 1;
    if (next === undefined) return;
    event.preventDefault();
    choose(books[next]);
    buttons.current[next]?.focus();
  }

  return (
    <section
      id="books"
      className="doodle-section shelf-section"
      aria-labelledby="books-heading"
    >
      <RoomLife life={life} />
      <div className="doodle-section-inner">
        <p className="doodle-eyebrow">The storybooks</p>
        <h2 id="books-heading" className="doodle-heading">
          {numberWord(totals.books, true)} storybooks on the shelf.
        </h2>
        <p className="doodle-lede">
          Each night is one book: {books[0].drawings} pictures to draw,{" "}
          {nightLength}. Pick one to see how it begins.
        </p>

        <div className="shelf">
          <div className="shelf-case" role="group" aria-label="Storybooks">
            {shelves.map((row, rowIndex) => (
              <div key={rowIndex} className="shelf-row">
                {row.map((book) => {
                  const index = books.indexOf(book);
                  const selected = book.id === chosen.id;
                  return (
                    <button
                      key={book.id}
                      ref={(element) => {
                        buttons.current[index] = element;
                      }}
                      type="button"
                      className="shelf-book"
                      aria-pressed={selected}
                      aria-controls={detailsId}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => choose(book)}
                      onKeyDown={(event) => move(event, index)}
                    >
                      <img
                        src={cover(book.id, 310)}
                        srcSet={`${cover(book.id, 310)} 310w, ${cover(book.id, 620)} 620w`}
                        sizes="(max-width: 40rem) 30vw, 9rem"
                        width="310"
                        height="410"
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="shelf-book-title">{book.title}</span>
                    </button>
                  );
                })}
              </div>
            ))}
            <p className="shelf-hint doodle-note">
              Use the arrow keys to move along the shelf.
            </p>
          </div>

          <div id={detailsId} className="shelf-details doodle-panel">
            {books.map((book) => (
              <div
                key={book.id}
                className="shelf-entry"
                data-shown={book.id === chosen.id}
              >
                <h3 className="shelf-details-title">{book.title}</h3>
                <p className="shelf-details-premise">{book.premise}</p>
                <p className="shelf-details-length">
                  <span>
                    {book.drawings} drawings, {nightLength}
                  </span>
                  {book.id === books[0].id && (
                    <span className="shelf-details-note">
                      A good one to start with
                    </span>
                  )}
                </p>
                <p className="shelf-details-endings">
                  <span className="shelf-stars" aria-hidden="true">
                    {Array.from({ length: book.endings }, (_, star) => (
                      <span key={star} className="shelf-star" />
                    ))}
                  </span>
                  <span>{numberWord(book.endings, true)} endings to find</span>
                </p>
                <div className="shelf-details-first">
                  <p className="shelf-details-prompts-heading">
                    The first picture might be:
                  </p>
                  <ul className="shelf-details-prompts">
                    {book.firstPrompts.map((prompt) => (
                      <li key={prompt}>{prompt}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          <div className="shelf-opening">
            {books.map((book) => (
              <div
                key={book.id}
                className="shelf-entry"
                data-shown={book.id === chosen.id}
              >
                {book.opening.map((line, index) => (
                  <Bubble
                    key={index}
                    speaker={line.speaker as "dad" | "child"}
                    side={line.speaker === "dad" ? "left" : "right"}
                  >
                    {line.text}
                  </Bubble>
                ))}
              </div>
            ))}
          </div>
          <p className="visually-hidden" aria-live="polite">
            {said}
          </p>
        </div>
      </div>
    </section>
  );
}
