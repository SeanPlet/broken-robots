import { DriftRow } from "../../../components/DriftRow.tsx";
import { achievements } from "../data/facts.ts";
import { Heading, Rim } from "../kit.tsx";
import "./achievements.css";

const pictures = import.meta.glob<string>("../media/badges/*.webp", {
  eager: true,
  import: "default",
});

/** The game's achievements, with the pictures it has for them. */
export function Achievements() {
  return (
    <section
      id="achievements"
      className="hk-section hk-achievements"
      data-ground="ink"
      aria-labelledby="achievements-heading"
    >
      <Rim />
      <div className="hk-inner">
        <Heading id="achievements-heading" title="Achievements">
          There are {achievements.length} to earn.
        </Heading>
      </div>
      <DriftRow label="All the achievements" className="hk-badges-row">
        <ul className="hk-badges">
          {achievements.map((item) => (
            <li key={item.picture}>
              <img
                src={pictures[`../media/badges/${item.picture}.webp`]}
                alt=""
                width="224"
                height="224"
                loading="lazy"
                decoding="async"
              />
              <strong>{item.name}</strong>
              {item.text}
            </li>
          ))}
        </ul>
      </DriftRow>
    </section>
  );
}
