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

/** Shown straight away; the rest are one press away. */
const favourites = [
  "first-fetch",
  "perfect-catch",
  "all-breeds",
  "best-friends",
  "festival-champion",
  "fetches-100",
];
const first = favourites.map((id) =>
  facts.achievements.find((item) => item.id === id)!,
);
const rest = facts.achievements.filter((item) => !favourites.includes(item.id));

function Badges({ items }: { items: typeof facts.achievements }) {
  return (
    <ul className="gf-badges">
      {items.map((item) => (
        <li key={item.id}>
          <span className="gf-badge" aria-hidden="true">
            <Icon name={icons[item.id]} size={40} />
          </span>
          <span>
            <strong>{item.name}</strong>
            {item.how}
          </span>
        </li>
      ))}
    </ul>
  );
}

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
        <Heading
          id="achievements-heading"
          title={`${facts.achievements.length} reasons to say “good dog”.`}
        >
          Personal bests, new dogs, full hearts, and one for simply never
          stopping.
        </Heading>
        <Badges items={first} />
        <details className="gf-badges-more">
          <summary className="gf-button">
            <span>See the other {rest.length}</span>
          </summary>
          <Badges items={rest} />
        </details>
        <p className="gf-achievements-note">
          All {facts.achievements.length} are in the game now. Steam
          achievements and Steam Cloud saves are planned for the Steam release.
        </p>
      </div>
    </section>
  );
}
