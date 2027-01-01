import { useState, type CSSProperties } from "react";
import { cards } from "../data/facts.ts";
import { CardPicture, Heading, Rim } from "../kit.tsx";
import "./cards.css";

/** One of each card, held like a hand. Choose one to see what it does. */
export function Cards() {
  const [chosen, setChosen] = useState("no");
  const card = cards.find((entry) => entry.id === chosen)!;
  const middle = (cards.length - 1) / 2;

  return (
    <section
      id="cards"
      className="hk-section hk-cards"
      data-ground="sea"
      aria-labelledby="cards-heading"
    >
      <Rim />
      <div className="hk-inner">
        <Heading id="cards-heading" title="Meet the cards">
          There are numbers from 1 to 7 in four colours. The rest are trouble.
        </Heading>

        <fieldset className="hk-hand">
          <legend className="visually-hidden">Choose a card</legend>
          {cards.map((entry, index) => (
            <label
              key={entry.id}
              style={
                {
                  "--place": index - middle,
                  "--drop": (index - middle) ** 2,
                } as CSSProperties
              }
            >
              <input
                type="radio"
                name="card"
                className="visually-hidden"
                checked={entry.id === chosen}
                onChange={() => setChosen(entry.id)}
              />
              <CardPicture name={entry.picture} alt={entry.name} />
            </label>
          ))}
        </fieldset>

        <div className="hk-card-words hk-panel" aria-live="polite">
          <h3>{card.name}</h3>
          <p>{card.does}</p>
        </div>
      </div>
    </section>
  );
}
