import { useState } from "react";
import { LoopVideo } from "../../../components/LoopVideo.tsx";
import { minigames, type MinigameId } from "../data/facts.ts";
import { Heading, Rim, loop } from "../kit.tsx";
import "./minigames.css";

/** The twelve minigames: choose one and watch it being played. */
export function Minigames() {
  const [chosen, setChosen] = useState<MinigameId>("boulder");
  const game = minigames.find((entry) => entry.id === chosen)!;

  return (
    <section
      id="minigames"
      className="hk-section hk-minigames"
      data-ground="blue"
      aria-labelledby="minigames-heading"
    >
      <Rim flip />
      <div className="hk-inner">
        <Heading id="minigames-heading" title={`${minigames.length} minigames`}>
          They take a minute at most, and then it&rsquo;s back to the cards.
        </Heading>

        <div className="hk-minigames-screen">
          <fieldset className="hk-minigames-list">
            <legend className="visually-hidden">Choose a minigame</legend>
            {minigames.map((entry) => (
              <label key={entry.id}>
                <input
                  type="radio"
                  name="minigame"
                  className="visually-hidden"
                  checked={entry.id === chosen}
                  onChange={() => setChosen(entry.id)}
                />
                <span>{entry.name}</span>
              </label>
            ))}
          </fieldset>
          <figure className="hk-minigame">
            <div className="hk-frame">
              <LoopVideo
                key={game.id}
                {...loop(`mini-${game.id}`)}
                label={`${game.name}: ${game.how}`}
              />
            </div>
            <figcaption className="hk-panel" aria-live="polite">
              <strong>{game.name}</strong>
              <span>{game.how}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
