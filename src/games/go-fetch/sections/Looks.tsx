import { useState } from "react";
import { Reveal } from "../../../components/Reveal.tsx";
import { usePictureSwap } from "../../../components/use-picture-swap.ts";
import { useInView } from "../../../platform/use-in-view.ts";
import { facts } from "../data/facts.ts";
import { Heading, Hill, Icon } from "../kit.tsx";
import "./looks.css";

const files = import.meta.glob<string>("../media/looks/*.webp", {
  eager: true,
  import: "default",
});
const look = (index: number, width: 280 | 560) =>
  files[`../media/looks/look-${String(index).padStart(2, "0")}-${width}.webp`];

/** Each dog in two sets of clothes, as the capture dressed them. */
const pack = [
  [
    "golden retriever",
    "a straw hat and a flower garland",
    "a royal crown and a starry cape",
  ],
  ["corgi", "a hero cape", "a party hat and a bow tie"],
  ["dachshund", "a raincoat and rain hat", "a striped jumper"],
  ["cocker spaniel", "a flower crown", "a checked bandana"],
  ["border collie", "a dotted bandana", "a frosty hat and a snowflake jumper"],
  ["husky", "a snowflake hat and a knitted scarf", "a puddle coat"],
] as const;

const groups = [
  ["shop-hats", facts.looks.hats, "hats"],
  ["shop-neck", facts.looks.neck, "neck accessories"],
  ["shop-outfits", facts.looks.outfits, "outfits"],
  ["icon-collar", facts.looks.collars, "collars"],
  ["icon-ball", facts.looks.balls, "ball colours"],
  ["icon-home", facts.looks.home, "yard decorations"],
] as const;

type Clothes = "first" | "other";
const sets: readonly Clothes[] = ["first", "other"];

/** One dog. Pressing it changes its clothes. */
function Dressed({ index, near }: { index: number; near: boolean }) {
  const [breed, first, other] = pack[index]!;
  const [wanted, setWanted] = useState<Clothes>("first");
  const picture = (set: Clothes) => {
    const number = set === "other" ? index + pack.length : index;
    return {
      src: look(number, 280)!,
      srcSet: `${look(number, 280)} 280w, ${look(number, 560)} 560w`,
      sizes: "(max-width: 48rem) 44vw, 15rem",
    };
  };
  const wearing = usePictureSwap(wanted, picture, sets, near);
  return (
    <button
      type="button"
      onClick={() => setWanted((now) => (now === "first" ? "other" : "first"))}
    >
      <img
        key={wearing}
        {...picture(wearing)}
        width="280"
        height="344"
        alt={`The ${breed} wearing ${wearing === "other" ? other : first}`}
        loading="lazy"
        decoding={near ? "sync" : "async"}
      />
      <span className="visually-hidden">. Change clothes</span>
    </button>
  );
}

/** The pack, dressed up. */
export function Looks() {
  const [dogs, near] = useInView<HTMLUListElement>({
    rootMargin: "600px 0px",
  });
  return (
    <section
      id="looks"
      className="gf-section gf-looks"
      data-ground="grass"
      aria-labelledby="looks-heading"
    >
      <Hill flip />
      <div className="gf-inner">
        <Heading id="looks-heading" title="Make it yours">
          Dress your dogs up in hats, capes, jumpers and scarves. Pick a dog to
          see another outfit.
        </Heading>
        <ul ref={dogs} className="gf-pack">
          {pack.map(([breed], index) => (
            <Reveal as="li" key={breed} delay={index * 60}>
              <Dressed index={index} near={near} />
            </Reveal>
          ))}
        </ul>
        <div className="gf-looks-shop gf-panel">
          <ul>
            {groups.map(([icon, items, name]) => (
              <li key={icon}>
                <Icon name={icon} size={40} />
                <span>
                  <strong>{items.length}</strong> {name}
                </span>
              </li>
            ))}
          </ul>
          <p>
            <Icon name="icon-tag" size={30} /> You buy these with gold tags,
            which you earn by completing the goals in each area, filling hearts
            and catching the toy. You can decorate the yard as well, with a
            paddling pool, garden lights or a golden dog statue.
          </p>
        </div>
      </div>
    </section>
  );
}
