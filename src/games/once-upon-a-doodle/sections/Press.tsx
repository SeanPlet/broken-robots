import { studio } from "../../../studio/studio.ts";
import { onceUponADoodle as game } from "../meta.ts";
import { facts, languages, totals } from "../data/facts.ts";
import pressKit from "../data/press-kit.json";
import { Icon } from "../ui.tsx";
import "./press.css";

const base = import.meta.env.BASE_URL;
const megabytes = (pressKit.bytes / 1048576).toFixed(1);

/** For press and creators: the facts, the words, and the press kit. */
export function Press() {
  return (
    <section
      id="press"
      className="doodle-section"
      data-surface="paper"
      aria-labelledby="press-heading"
    >
      <div className="doodle-section-inner press">
        <div className="press-words">
          <p className="doodle-eyebrow">Press and creators</p>
          <h2 id="press-heading" className="doodle-heading">
            Writing about it, or showing it?
          </h2>
          <p className="doodle-lede">
            Everything in the press kit comes from the game itself: its logo,
            its icon, and pictures recorded in it at 1920 × 1080. For a closer
            look, a build or an interview, write to{" "}
            <a
              href={`mailto:${studio.email}?subject=${encodeURIComponent(`${game.name}: press`)}`}
            >
              {studio.email}
            </a>
            .
          </p>
          <a
            className="doodle-button press-download"
            data-kind="leaf"
            href={base + pressKit.file}
            download
          >
            <Icon name="folder" />
            Download the press kit
            <small>ZIP, {megabytes} MB</small>
          </a>
          <p className="doodle-note">
            Logo and icon (PNG), key art, {pressKit.screenshots} screenshots and
            a fact sheet.
          </p>

          <h3 className="press-subheading">In one line</h3>
          <p>{game.summary}</p>
          <h3 className="press-subheading">In a paragraph</h3>
          <p>
            It&rsquo;s bedtime, and every picture in the book is missing. In{" "}
            {game.name}, you draw them: the knight&rsquo;s sword, the
            witch&rsquo;s cauldron, the monster under the bed. Whatever you draw
            goes into the story exactly as you drew it, Dad and the child talk
            about it while you draw, and what you draw decides how the night
            ends. {totals.books} storybooks, {totals.endings} endings, made by
            one developer in {studio.country}.
          </p>
        </div>

        <dl className="press-facts doodle-panel">
          <div>
            <dt>Developer</dt>
            <dd>
              {studio.name}, one developer in {studio.country}
            </dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{facts.status}; no release date or price announced</dd>
          </div>
          <div>
            <dt>Platform</dt>
            <dd>
              Steam, for {facts.platform}; tablets are being explored, not
              promised
            </dd>
          </div>
          <div>
            <dt>Storybooks</dt>
            <dd>
              {totals.books}, with {totals.drawings} pictures to draw and{" "}
              {totals.endings} endings
            </dd>
          </div>
          <div>
            <dt>Stickers</dt>
            <dd>{totals.stickers}</dd>
          </div>
          <div>
            <dt>Languages</dt>
            <dd>
              {languages.length}:{" "}
              {languages.map((language) => language.english).join(", ")}
            </dd>
          </div>
          <div>
            <dt>Drawing</dt>
            <dd>{facts.recogniser}</dd>
          </div>
          <div>
            <dt>Contact</dt>
            <dd>
              <a href={`mailto:${studio.email}`}>{studio.email}</a>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
