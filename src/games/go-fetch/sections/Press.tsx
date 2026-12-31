import { studio } from "../../../studio/studio.ts";
import pressKit from "../data/press-kit.json";
import { goFetch as game } from "../meta.ts";
import { Hill } from "../kit.tsx";
import "./press.css";

const base = import.meta.env.BASE_URL;
const megabytes = (pressKit.bytes / 1048576).toFixed(1);

/** For press and creators: the press kit, and somebody to ask. */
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
          <h2 id="press-heading">For press and creators.</h2>
          <p>
            Logo, key art, {pressKit.screenshots} screenshots, half a minute of
            footage and a fact sheet, all from the game itself.
          </p>
        </div>
        <div className="gf-actions">
          <a className="gf-button" href={base + pressKit.file} download>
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
    </section>
  );
}
