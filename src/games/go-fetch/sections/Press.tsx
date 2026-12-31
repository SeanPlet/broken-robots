import { studio } from "../../../studio/studio.ts";
import { facts, metres } from "../data/facts.ts";
import pressKit from "../data/press-kit.json";
import { goFetch as game } from "../meta.ts";
import { Heading, Hill } from "../kit.tsx";
import "./press.css";

const base = import.meta.env.BASE_URL;
const megabytes = (pressKit.bytes / 1048576).toFixed(1);

/** For press and creators: the words, the facts and the press kit. */
export function Press() {
  return (
    <section
      id="press"
      className="gf-section gf-press"
      aria-labelledby="press-heading"
    >
      <Hill />
      <div className="gf-inner gf-press-inner">
        <div>
          <Heading id="press-heading" title="For press and creators.">
            Logo, icon, key art, {pressKit.screenshots} screenshots, half a
            minute of footage and a fact sheet, all from the game itself.
          </Heading>
          <div className="gf-actions">
            <a
              className="gf-button"
              data-kind="gold"
              href={base + pressKit.file}
              download
            >
              Download the press kit
              <small>ZIP, {megabytes} MB</small>
            </a>
            <a
              className="gf-button"
              href={`mailto:${studio.email}?subject=${encodeURIComponent(`${game.name} press`)}`}
            >
              Ask a question
            </a>
          </div>
        </div>
        <dl className="gf-press-facts">
          <div>
            <dt>Developer</dt>
            <dd>
              {studio.name}, one developer in {studio.country}
            </dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>In development; no release date or price announced</dd>
          </div>
          <div>
            <dt>Platforms</dt>
            <dd>Steam; Google Play and Huawei AppGallery planned</dd>
          </div>
          <div>
            <dt>In the game</dt>
            <dd>
              {facts.dogs.length} dogs, 8 places over {metres(facts.goal)},{" "}
              {facts.upgrades.length} upgrades, {facts.achievements.length}{" "}
              achievements
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
