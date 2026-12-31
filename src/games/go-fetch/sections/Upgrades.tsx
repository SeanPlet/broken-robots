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

/** The strip is drawn so that early throws can be told apart from late ones. */
const along = (distance: number) => Math.sqrt(distance / facts.endless) * 100;

/**
 * The game's upgrade board, with the game's own names, prices and effects.
 * Buying along it shows what each one does to a throw.
 */
export function Upgrades() {
  const [ranks, setRanks] = useState<Record<Branch, number>>({
    throw: 2,
    running: 2,
    agility: 1,
    adventure: 1,
  });
  const [picked, setPicked] = useState("throw-2");
  const upgrade = facts.upgrades.find((entry) => entry.id === picked)!;
  const far = facts.throwMetres[ranks.throw];
  const stamina = facts.staminaMetres[ranks.running];
  // A throw only counts if the dog can run to the end of it.
  const reach = Math.min(far, stamina);
  const place =
    [...places].reverse().find((entry) => reach >= entry.from) ?? places[0];
  const spent = branches.reduce(
    (total, branch) =>
      total +
      upgradesOf(branch.id)
        .slice(0, ranks[branch.id])
        .reduce((sum, entry) => sum + entry.biscuits, 0),
    0,
  );

  return (
    <section
      id="upgrades"
      className="gf-section gf-upgrades"
      aria-labelledby="upgrades-heading"
    >
      <Hill />
      <div className="gf-inner">
        <Heading id="upgrades-heading" title="Every biscuit goes a long way.">
          {facts.upgrades.length} upgrades in four branches, and a throw that
          starts at {facts.throwMetres[0]} metres and ends past{" "}
          {metres(facts.goal)}. Try a few.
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
        </div>

        <div className="gf-board gf-panel">
          {branches.map((branch) => (
            <div key={branch.id} className="gf-branch">
              <h3>
                <Icon name={`upgrade-${branch.id}`} size={32} />
                {branch.name}
              </h3>
              <ol>
                {upgradesOf(branch.id).map((entry, index) => (
                  <li key={entry.id}>
                    <button
                      type="button"
                      className="gf-upgrade"
                      data-owned={index < ranks[branch.id] || undefined}
                      data-picked={entry.id === picked || undefined}
                      aria-pressed={index < ranks[branch.id]}
                      onClick={() => {
                        const top = ranks[branch.id] === index + 1;
                        setRanks({
                          ...ranks,
                          // Again on the newest one puts it back.
                          [branch.id]:
                            top && entry.id === picked ? index : index + 1,
                        });
                        setPicked(entry.id);
                      }}
                    >
                      <Icon name={`upgrade-${entry.id}`} size={44} />
                      <span>{entry.name}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          ))}
          <div className="gf-upgrade-detail" aria-live="polite">
            <Icon name={`upgrade-${upgrade.id}`} size={56} />
            <p>
              <strong>{upgrade.name}</strong> {upgrade.effect}
            </p>
            <span className="gf-price gf-pill">
              <Icon name="icon-biscuit" size={26} />
              {upgrade.biscuits}
            </span>
          </div>
          <p className="gf-board-note">
            Everything on your board so far: {spent.toLocaleString("en-US")}{" "}
            biscuits. They are only ever earned by playing.
          </p>
        </div>

        <ul className="gf-gear">
          {[
            ["toy-tennis-ball", "Tennis Ball"],
            ["toy-bouncy-ball", "Bouncy Ball"],
            ["toy-frisbee", "Frisbee"],
            ["gear-hand", "Hand"],
            ["gear-plastic-thrower", "Plastic Thrower"],
            ["gear-spring-launcher", "Spring Launcher"],
            ["gear-festival-launcher", "Festival Launcher"],
          ].map(([icon, name]) => (
            <li key={icon}>
              <Icon name={icon} size={64} />
              {name}
            </li>
          ))}
        </ul>
        <p className="gf-gear-note">
          Three toys and four ways to throw them. The Festival Launcher takes
          the last upgrade on the board, and it shows.
        </p>
      </div>
    </section>
  );
}
