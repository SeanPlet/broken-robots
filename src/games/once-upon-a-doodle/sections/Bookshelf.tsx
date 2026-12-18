import { useId, useRef, useState, type KeyboardEvent } from "react";
import { books, nightLength, totals, type Book } from "../data/facts.ts";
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

/**
 * The game's bookcase with all nine storybooks. Choosing one shows what the
 * book selection screen shows (premise, length, how many endings it hides),
 * the book's real opening lines, and the pictures a night might start with.
 * Nothing about how a story ends.
 */
export function Bookshelf() {
  const [chosen, setChosen] = useState<Book>(books[0]);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const detailsId = useId();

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
    setChosen(books[next]);
    buttons.current[next]?.focus();
  }

  return (
    <section
      id="books"
      className="doodle-section shelf-section"
      aria-labelledby="books-heading"
    >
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
                      onClick={() => setChosen(book)}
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

          <div
            id={detailsId}
            className="shelf-details doodle-panel"
            aria-live="polite"
          >
            <h3 className="shelf-details-title">{chosen.title}</h3>
            {chosen.id === books[0].id && (
              <p className="shelf-details-note">A good one to start with</p>
            )}
            <p className="shelf-details-premise">{chosen.premise}</p>
            <p className="shelf-details-length">
              {chosen.drawings} drawings, {nightLength}
            </p>
            <div className="shelf-details-endings">
              <span className="shelf-stars" aria-hidden="true">
                {Array.from({ length: chosen.endings }, (_, star) => (
                  <span key={star} className="shelf-star" />
                ))}
              </span>
              <span>{numberWord(chosen.endings, true)} endings to find</span>
            </div>
            <div className="shelf-details-opening">
              {chosen.opening.map((line, index) => (
                <Bubble
                  key={`${chosen.id}-${index}`}
                  speaker={line.speaker as "dad" | "child"}
                  side={line.speaker === "dad" ? "left" : "right"}
                >
                  {line.text}
                </Bubble>
              ))}
            </div>
            <p className="shelf-details-prompts-heading">
              The first picture might be:
            </p>
            <ul className="shelf-details-prompts">
              {chosen.firstPrompts.map((prompt) => (
                <li key={prompt}>{prompt}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
