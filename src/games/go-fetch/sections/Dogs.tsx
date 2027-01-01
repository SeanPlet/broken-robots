import { useId, useState } from "react";
import { dogs, metres, type DogId } from "../data/facts.ts";
import { Heading, Hill, Icon } from "../kit.tsx";
import { dogPicture, SittingDog } from "../SittingDog.tsx";
import { usePictureSwap } from "../../../components/use-picture-swap.ts";
import { useInView } from "../../../platform/use-in-view.ts";
import "./dogs.css";

const dogIds = dogs.map((dog) => dog.id);
const sizes = "24rem";

const base = import.meta.env.BASE_URL;
const pictures = import.meta.glob<string>("../media/dogs/*-320.webp", {
  eager: true,
  import: "default",
});

/** The six dogs, in the yard, one at a time: choose one and give it a name. */
export function Dogs() {
  const [chosen, setChosen] = useState<DogId>("golden-retriever");
  const [names, setNames] = useState<Partial<Record<DogId, string>>>({});
  const nameId = useId();
  const dog = dogs.find((entry) => entry.id === chosen)!;
  const [yard, near] = useInView<HTMLDivElement>({ rootMargin: "600px 0px" });
  const sitting = usePictureSwap(
    chosen,
    (id) => dogPicture(id, sizes),
    dogIds,
    near,
  );
  const called =
    names[sitting]?.trim() ||
    dogs.find((entry) => entry.id === sitting)!.suggestion;

  return (
    <section
      id="dogs"
      className="gf-section gf-dogs"
      data-ground="grass"
      aria-labelledby="dogs-heading"
    >
      <Hill />
      <div className="gf-inner">
        <Heading id="dogs-heading" title="Meet your dogs">
          You start with the golden retriever and unlock the other five by
          fetching further. Your upgrades work for all of them.
        </Heading>

        <div className="gf-dogs-screen">
          <fieldset className="gf-dogs-choice gf-panel">
            <legend className="visually-hidden">Choose a dog</legend>
            {dogs.map((entry) => (
              <label key={entry.id} className="gf-dog-card">
                <input
                  type="radio"
                  name="dog"
                  className="visually-hidden"
                  checked={entry.id === chosen}
                  onChange={() => setChosen(entry.id)}
                />
                <span className="gf-dog-face">
                  <img
                    src={pictures[`../media/dogs/${entry.id}-320.webp`]}
                    alt=""
                    width="240"
                    height="320"
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <strong>{entry.name}</strong>
                <small>
                  {entry.metres === 0 ? (
                    "Yours from the start"
                  ) : (
                    <>
                      <Icon name="icon-crown" size={18} />{" "}
                      {metres(entry.metres)} fetch
                    </>
                  )}
                </small>
              </label>
            ))}
          </fieldset>

          <div ref={yard} className="gf-dogs-yard">
            <div className="gf-yard">
              <img
                className="gf-yard-picture"
                src={`${base}games/go-fetch/yard.webp`}
                srcSet={`${base}games/go-fetch/yard-960.webp 960w, ${base}games/go-fetch/yard.webp 1920w`}
                sizes="(max-width: 60rem) 150vw, 75rem"
                width="1920"
                height="1080"
                alt=""
                loading="lazy"
              />
              <SittingDog
                key={sitting}
                id={sitting}
                name={called}
                sizes={sizes}
                ready={near}
                className="gf-dog-arrives"
              />
            </div>
            <div className="gf-name-tag gf-pill">
              <Icon name="icon-paw-gold" size={28} />
              <label className="visually-hidden" htmlFor={nameId}>
                What will you call your {dog.name}?
              </label>
              <input
                id={nameId}
                type="text"
                maxLength={14}
                autoComplete="off"
                spellCheck={false}
                placeholder={dog.suggestion}
                value={names[chosen] ?? ""}
                onChange={(event) =>
                  setNames((all) => ({ ...all, [chosen]: event.target.value }))
                }
              />
              <Icon name="icon-paw-gold" size={28} />
            </div>
          </div>

          <div className="gf-dogs-about gf-panel" aria-live="polite">
            <h3>{dog.name}</h3>
            <p className="gf-dogs-nature">{dog.nature}</p>
            <p>{dog.about}</p>
            <ul className="gf-dogs-likes">
              <li>
                <Icon name={`icon-${dog.treat}`} size={34} />
                <span>
                  Favourite treat <strong>{dog.treat}</strong>
                </span>
              </li>
              <li>
                <Icon name="icon-stroke" size={34} />
                <span>
                  Likes being stroked on the{" "}
                  <strong>{dog.spot.toLowerCase()}</strong>
                </span>
              </li>
              <li>
                <Icon name="icon-crown" size={34} />
                <span>
                  {dog.metres === 0 ? (
                    <>
                      Yours <strong>from the start</strong>
                    </>
                  ) : (
                    <>
                      Unlock with a fetch of{" "}
                      <strong>{metres(dog.metres)}</strong>
                    </>
                  )}
                </span>
              </li>
            </ul>
          </div>
        </div>
        <p className="gf-dogs-hint">
          You can name every dog in the game. Try one out on the tag, and give
          the dog a click too.
        </p>
      </div>
    </section>
  );
}
