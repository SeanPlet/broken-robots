import { useState, type CSSProperties } from "react";
import { facts, metres, places } from "../data/facts.ts";
import { Heading, Hill, Icon } from "../kit.tsx";
import "./upgrades.css";

const branches = [
  { id: "throw", name: "Throw Power" },
  { id: "running", name: "Running" },
  { id: "agility", name: "Agility" },
  { id: "adventure", name: "Adventure" },
] as const;
type Branch = (typeof branches)[number]["id"];

const upgradesOf = (branch: Branch) =>
  facts.upgrades.filter((upgrade) => upgrade.branch === branch);

const gear = [
  "toy-tennis-ball",
  "toy-bouncy-ball",
  "toy-frisbee",
  "gear-hand",
  "gear-plastic-thrower",
  "gear-spring-launcher",
  "gear-festival-launcher",
];

/** The strip is drawn so that early throws can be told apart from late ones. */
const along = (distance: number) => Math.sqrt(distance / facts.endless) * 100;

const start: Record<Branch, number> = {
  throw: 2,
  running: 2,
  agility: 1,
  adventure: 1,
};

/**
 * The game's upgrades, with their own names, prices and effects, bought one
 * at a time in each branch. The strip shows what they do to a throw.
 */
export function Upgrades() {
  const [ranks, setRanks] = useState(start);
  const far = facts.throwMetres[ranks.throw];
  const stamina = facts.staminaMetres[ranks.running];
  // A throw only counts if the dog can run to the end of it.
  const reach = Math.min(far, stamina);
  const place =
    [...places].reverse().find((entry) => reach >= entry.from) ?? places[0];

  return (
    <section
      id="upgrades"
      className="gf-section gf-upgrades"
      aria-labelledby="upgrades-heading"
    >
      <Hill />
      <div className="gf-inner">
        <Heading id="upgrades-heading" title="Every biscuit goes a long way.">
          {facts.upgrades.length} upgrades, and a throw that starts at{" "}
          {metres(facts.throwMetres[0])} and ends past {metres(facts.goal)}. Try
          a few.
        </Heading>

        <div className="gf-reach gf-panel">
          <p className="gf-reach-words" role="status">
            Longest throw <strong>{metres(far)}</strong>, and enough stamina for{" "}
            <strong>{metres(stamina)}</strong>.{" "}
            {reach >= facts.goal
              ? "That is past the festival."
              : `That gets you to the ${place.name}.`}
          </p>
          <div
            className="gf-reach-strip"
            style={
              {
                "--throw": `${along(far)}%`,
                "--run": `${Math.min(100, along(stamina))}%`,
              } as CSSProperties
            }
            aria-hidden="true"
          >
            <span className="gf-reach-run" />
            {places.map((entry) => (
              <span
                key={entry.id}
                className="gf-reach-place"
                data-reached={reach >= entry.from || undefined}
                style={{ left: `${along(entry.from)}%` }}
              >
                <i />
                <span>{entry.name}</span>
              </span>
            ))}
            <span key={far} className="gf-reach-ball">
              <Icon name="toy-tennis-ball" size={34} />
            </span>
          </div>

          <ul className="gf-branches">
            {branches.map((branch) => {
              const upgrades = upgradesOf(branch.id);
              const rank = ranks[branch.id];
              const next = upgrades.at(rank);
              const newest = next ?? upgrades[rank - 1];
              return (
                <li key={branch.id}>
                  <h3>{branch.name}</h3>
                  <span
                    className="gf-pips"
                    role="img"
                    aria-label={`${rank} of ${upgrades.length} unlocked`}
                  >
                    {upgrades.map((entry, index) => (
                      <i
                        key={entry.id}
                        data-owned={index < rank || undefined}
                      />
                    ))}
                  </span>
                  <div className="gf-next">
                    <Icon
                      key={newest.id}
                      name={`upgrade-${newest.id}`}
                      size={52}
                    />
                    <p>
                      <strong>{newest.name}</strong>
                      {newest.effect}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="gf-button"
                    data-kind="gold"
                    aria-disabled={!next}
                    onClick={() => {
                      if (next) setRanks({ ...ranks, [branch.id]: rank + 1 });
                    }}
                  >
                    {next ? (
                      <>
                        Unlock
                        <span className="visually-hidden">
                          {" "}
                          {next.name} for
                        </span>
                        <Icon name="icon-biscuit" size={26} />
                        {next.biscuits}
                        <span className="visually-hidden"> biscuits</span>
                      </>
                    ) : (
                      <>
                        All unlocked
                        <span className="visually-hidden">
                          {" "}
                          in {branch.name}
                        </span>
                      </>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="gf-gear">
          <span className="gf-gear-icons" aria-hidden="true">
            {gear.map((icon) => (
              <Icon key={icon} name={icon} size={48} />
            ))}
          </span>
          <p>
            Three toys and four ways to throw them, from your own hand to the
            Festival Launcher.
          </p>
        </div>
      </div>
    </section>
  );
}
