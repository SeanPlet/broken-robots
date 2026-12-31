import { DiscordLink } from "../../../components/DiscordLink.tsx";
import { PlatformBadges } from "../../../components/PlatformBadges.tsx";
import { studio } from "../../../studio/studio.ts";
import { useEmail } from "../../../studio/email.ts";
import { onceUponADoodle as game } from "../meta.ts";
import { facts, languages, nightLength } from "../data/facts.ts";
import moon from "../assets/ui/moon.webp";
import { lamp, RoomLife } from "../room-life.tsx";
import "./get-the-game.css";

/** The game's crayon flags, by name (assets/flags, from media:import). */
const flags = import.meta.glob<string>("../assets/flags/*.webp", {
  eager: true,
  import: "default",
});

/** Where this wall's lamp hangs, and the dust in its light. */
const room = lamp(0.92, 0.5);

/**
 * Where to get the game, said honestly. While it has no store page, the site
 * shows no store button: only its status and how to hear when it is out.
 * Store buttons appear here by themselves once real links are in meta.ts.
 */
export function GetTheGame() {
  const links = game.storeLinks as readonly { label: string; url: string }[];
  const subject = encodeURIComponent(`${game.name}: tell me when it's out`);
  const email = useEmail();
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
          <p className="doodle-eyebrow">Get the game</p>
          <h2 id="get-heading" className="doodle-heading">
            {game.statusLabel} for Steam.
          </h2>
          {links.length ? (
            <div className="get-links">
              {links.map((link) => (
                <a
                  key={link.url}
                  className="doodle-button"
                  data-kind="leaf"
                  href={link.url}
                  rel="noopener"
                  target="_blank"
                >
                  {link.label}
                </a>
              ))}
            </div>
          ) : (
            <>
              <p className="doodle-lede">
                {game.name} isn&rsquo;t out yet, and it has no store page yet.
                When it does, the link will be right here.
              </p>
              <div className="get-links">
                <a
                  className="doodle-button"
                  data-kind="leaf"
                  href={`mailto:${studio.email}?subject=${subject}`}
                  onClick={email.send}
                >
                  Ask to hear when it&rsquo;s out
                </a>
                <DiscordLink className="doodle-button">
                  Follow along on Discord
                </DiscordLink>
              </div>
              <p className="get-note" role="status">
                {email.message}
              </p>
            </>
          )}
        </div>

        <dl className="get-facts">
          <div>
            <dt>Status</dt>
            <dd>{facts.status}</dd>
          </div>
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
              {/* As the game's language picker shows them: each by its
                  flag and its name written in that language, so anybody
                  finds their own without reading any other. */}
              <ul className="get-languages-list">
                {languages.map((language) => (
                  <li key={language.id}>
                    <span className="get-flag" aria-hidden="true">
                      <img
                        src={flags[`../assets/flags/${language.flag}.webp`]}
                        alt=""
                        width="96"
                        height="64"
                        loading="lazy"
                        decoding="async"
                      />
                      {language.letter && (
                        <span lang={language.code}>{language.letter}</span>
                      )}
                    </span>
                    <span
                      lang={language.code}
                      dir={language.rtl ? "rtl" : undefined}
                    >
                      {language.name}
                    </span>
                    {language.name !== language.english && (
                      <span className="visually-hidden">
                        {" "}
                        ({language.english})
                      </span>
                    )}
                  </li>
                ))}
              </ul>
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

        <div className="get-platforms">
          <h3>Where it is going</h3>
          <PlatformBadges
            platforms={game.platforms}
            links={game.storeLinks}
            detailed
          />
        </div>
      </div>
    </section>
  );
}
