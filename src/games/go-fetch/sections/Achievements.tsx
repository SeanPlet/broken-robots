import { Reveal } from "../../../components/Reveal.tsx";
import { facts, metres } from "../data/facts.ts";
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

/** Every achievement in the game, as its own list names them. */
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
          stopping. The last stretch is Endless Fetch, up to{" "}
          {metres(facts.endless)}.
        </Heading>
        <ul className="gf-badges">
          {facts.achievements.map((item, index) => (
            <Reveal as="li" key={item.id} delay={(index % 5) * 50}>
              <span className="gf-badge" aria-hidden="true">
                <Icon name={icons[item.id]} size={40} />
              </span>
              <span>
                <strong>{item.name}</strong>
                {item.how}
              </span>
            </Reveal>
          ))}
        </ul>
        <p className="gf-achievements-note">
          All of these are in the game now, in its own list. Steam achievements
          and Steam Cloud saves are planned for the Steam release.
        </p>
      </div>
    </section>
  );
}
