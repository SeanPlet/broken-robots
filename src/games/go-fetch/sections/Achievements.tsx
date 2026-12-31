import { DriftRow } from "../../../components/DriftRow.tsx";
import { facts } from "../data/facts.ts";
import { Heading, Hill, Icon } from "../kit.tsx";
import "./achievements.css";

const icons: Record<string, string> = {
  "first-fetch": "toy-tennis-ball",
  "fetch-50": "icon-flag-lime",
  "fetch-150": "icon-home",
  "fetch-350": "icon-water",
  "fetch-650": "icon-leaf",
  "fetch-1000": "icon-laurel",
  "fetch-1500": "icon-bubble",
  "fetch-2200": "icon-flag",
  "festival-champion": "icon-crown",
  "all-breeds": "menu-dogs",
  "perfect-catch": "icon-sparkle",
  "core-upgrades": "menu-upgrades",
  "endless-3400": "menu-endless",
  "fetches-100": "toy-bouncy-ball",
  "first-gold-tag": "icon-tag",
  "all-gold-tags": "icon-collar",
  "best-friends": "icon-heart",
  "loved-by-all": "icon-paw-gold",
  favourites: "icon-stroke",
};

/** The game's achievements, as its own list names them. */
export function Achievements() {
  return (
    <section
      id="achievements"
      className="gf-section gf-achievements"
      data-ground="purple"
      aria-labelledby="achievements-heading"
    >
      <Hill />
      <div className="gf-inner">
        <Heading id="achievements-heading" title="Achievements">
          There are {facts.achievements.length} to earn, for things like
          reaching new areas, unlocking every dog and filling all five hearts.
        </Heading>
      </div>
      <DriftRow label="All the achievements" className="gf-badges-row">
        <ul className="gf-badges">
          {facts.achievements.map((item) => (
            <li key={item.id}>
              <span className="gf-badge" aria-hidden="true">
                <Icon name={icons[item.id]} size={56} />
              </span>
              <strong>{item.name}</strong>
              {item.how}
            </li>
          ))}
        </ul>
      </DriftRow>
      <div className="gf-inner">
        <p className="gf-achievements-note">
          These are all in the game already. Steam achievements and Steam Cloud
          saves are planned for the Steam release.
        </p>
      </div>
    </section>
  );
}
