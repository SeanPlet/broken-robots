import { useState, type CSSProperties } from "react";
import { animals, looks, outfitsEach, type AnimalId } from "../data/facts.ts";
import { usePictureSwap } from "../../../components/use-picture-swap.ts";
import { useInView } from "../../../platform/use-in-view.ts";
import {
  animalFile,
  AnimalPicture,
  CardPicture,
  Heading,
  Rim,
} from "../kit.tsx";
import "./animals.css";

type Dressed = `${AnimalId}-${number}`;
const parts = (key: Dressed) => {
  const [id, outfit] = key.split("-");
  return [id as AnimalId, Number(outfit)] as const;
};

/** The ten animals, one at a time on the table, with something to try on. */
export function Animals() {
  const [chosen, setChosen] = useState<AnimalId>("raccoon");
  const [outfit, setOutfit] = useState(1);
  const [stage, near] = useInView<HTMLDivElement>({ rootMargin: "600px 0px" });
  // Next is either more for this one to wear, or another in the same outfit.
  const shown = usePictureSwap<Dressed>(
    `${chosen}-${outfit}`,
    (key) => ({ src: animalFile(...parts(key)) }),
    [
      ...animals.map(({ id }): Dressed => `${id}-${outfit}`),
      ...Array.from(
        { length: outfitsEach + 1 },
        (_, i): Dressed => `${chosen}-${i}`,
      ),
    ],
    near,
  );
  const [id, wearing] = parts(shown);
  const animal = animals.find((entry) => entry.id === id)!;

  return (
    <section
      id="animals"
      className="hk-section hk-animals"
      aria-labelledby="animals-heading"
    >
      <Rim />
      <div className="hk-inner">
        <Heading id="animals-heading" title="Pick your animal">
          There are {animals.length}, and no two players can be the same one.
          The coins you win buy new animals and things to wear. It&rsquo;s all
          just for looks, so nobody can buy a better hand.
        </Heading>

        <div
          className="hk-animals-screen"
          style={{ "--back": animal.back } as CSSProperties}
        >
          <div ref={stage} className="hk-animals-stage">
            <span className="hk-animals-table" aria-hidden="true" />
            <AnimalPicture
              key={shown}
              animal={id}
              outfit={wearing}
              alt={`The ${animal.name.toLowerCase()}${wearing ? ", dressed up" : ""}`}
              ready={near}
              className="hk-animal-arrives"
            />
            <button
              type="button"
              className="hk-button"
              data-kind="sun"
              onClick={() => setOutfit((now) => (now + 1) % (outfitsEach + 1))}
            >
              Try something else on
            </button>
          </div>
          <fieldset className="hk-animals-list">
            <legend className="visually-hidden">Choose an animal</legend>
            {animals.map((entry) => (
              <label
                key={entry.id}
                style={{ "--back": entry.back } as CSSProperties}
              >
                <input
                  type="radio"
                  name="animal"
                  className="visually-hidden"
                  checked={entry.id === chosen}
                  onChange={() => setChosen(entry.id)}
                />
                <span className="hk-animals-face">
                  <AnimalPicture animal={entry.id} />
                </span>
                <span>{entry.name}</span>
              </label>
            ))}
          </fieldset>
        </div>

        <div className="hk-wardrobe">
          <p>
            The shop has <strong>{looks.hats} hats</strong>,{" "}
            {looks.faces + looks.necks} things for your face and neck,{" "}
            {looks.cardBacks.length} card backs and {looks.dances} dances for
            when you win.
          </p>
          <div className="hk-backs" aria-hidden="true">
            {looks.cardBacks.map((name) => (
              <CardPicture key={name} name={`back-${name}`} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
