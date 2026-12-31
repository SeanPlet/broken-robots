import { DiscordLink } from "../../../components/DiscordLink.tsx";
import { LanguageList } from "../../../components/LanguageList.tsx";
import { PlatformBadges } from "../../../components/PlatformBadges.tsx";
import { isOut } from "../../platforms.ts";
import { onceUponADoodle as game } from "../meta.ts";
import { facts, languages, nightLength } from "../data/facts.ts";
import moon from "../assets/ui/moon.webp";
import { lamp, RoomLife } from "../room-life.tsx";
import "./get-the-game.css";

/** Where this wall's lamp hangs, and the dust in its light. */
const room = lamp(0.92, 0.5);

/** The stores the game is on, and the facts about it. */
export function GetTheGame() {
  return (
    <section
      id="get"
      className="doodle-section"
      data-surface="night"
      style={room.style}
      aria-labelledby="get-heading"
    >
      <RoomLife life={room.life} />
      <div className="doodle-section-inner get">
        <div className="get-card doodle-panel" data-kind="night">
          <img
            className="get-moon"
            src={moon}
            alt=""
            width="300"
            height="300"
            loading="lazy"
          />
          <h2 id="get-heading" className="doodle-heading">
            Get the game
          </h2>
          <p className="doodle-lede">
            {isOut(game)
              ? `${game.name} is on Steam for PC, and on Google Play and Huawei AppGallery for tablets.`
              : `${game.name} is coming to Steam for PC, and to Google Play and Huawei AppGallery for tablets.`}
          </p>
          <PlatformBadges
            platforms={game.platforms}
            links={game.storeLinks}
            detailed
          />
          <DiscordLink className="doodle-button">Join the Discord</DiscordLink>
        </div>

        <dl className="get-facts">
          <div>
            <dt>Platform</dt>
            <dd>{facts.platform}</dd>
          </div>
          <div>
            <dt>Controls</dt>
            <dd>{facts.input}</dd>
          </div>
          <div>
            <dt>Players</dt>
            <dd>{facts.players}</dd>
          </div>
          <div>
            <dt>A night</dt>
            <dd>{nightLength}</dd>
          </div>
          <div className="get-languages">
            <dt>Languages</dt>
            <dd>
              <p className="get-languages-count">{languages.length}</p>
              <LanguageList languages={languages} />
            </dd>
          </div>
          <div>
            <dt>Online</dt>
            <dd>{facts.offline}</dd>
          </div>
          <div>
            <dt>Accessibility</dt>
            <dd>
              <ul className="get-list">
                {facts.accessibility.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
