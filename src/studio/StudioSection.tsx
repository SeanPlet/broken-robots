import type { ComponentType } from "react";
import { DiscordLink } from "../components/DiscordLink.tsx";
import type { GameMeta } from "../games/types.ts";
import { href, Link } from "../platform/router.tsx";
import { studio } from "./studio.ts";
import { StudioLogo } from "./StudioLogo.tsx";
import { useEmail } from "./email.ts";

/**
 * Who makes the games, and how to reach them: the same on every page. The
 * game on screen dresses it in its own style and may add artwork of its own.
 * The home page, which tells the studio's story itself, shows only the
 * community and contact.
 */
export function StudioSection({
  about,
  game,
  ContactArt,
}: {
  about: boolean;
  game: GameMeta | null;
  ContactArt?: ComponentType;
}) {
  const email = useEmail();

  return (
    <section
      className="studio-section"
      aria-label={about ? undefined : "Community and contact"}
      aria-labelledby={about ? "studio-heading" : undefined}
    >
      <div className="studio-section-inner">
        {about ? (
          <div className="studio-about">
            <div className="studio-logo">
              <StudioLogo sizes="16rem" large />
            </div>
            <h2 id="studio-heading">
              Made by <span>{studio.name}</span>
            </h2>
            <p>
              {studio.name} is an independent game studio in {studio.country}.
              It&rsquo;s one developer making warm, playful games
              {game ? (
                <>
                  , and <em>{game.name}</em> is one of them.
                </>
              ) : (
                "."
              )}
            </p>
            <p className="studio-about-more">
              <Link to={href("", "story")}>Read the studio&rsquo;s story</Link>
            </p>
          </div>
        ) : (
          <div className="studio-community" id="community">
            <h2>Come and hang out</h2>
            <p>
              The Discord is the best place to follow the games while
              they&rsquo;re being made. You can see what&rsquo;s new, share your
              drawings and dogs, and suggest things you&rsquo;d like to see.
            </p>
            <div className="studio-contact-actions">
              <DiscordLink className="site-button site-button-primary" />
            </div>
          </div>
        )}
        <div className="studio-contact" id="contact">
          {ContactArt && <ContactArt />}
          <h2 className="studio-contact-heading">Say hello</h2>
          <p>
            Questions, press, creators, or just want to say you liked something?
            Write any time.
          </p>
          <p className="studio-contact-address">
            {/* On a narrow screen the address wraps after the @, nowhere else. */}
            {studio.email.split("@")[0]}@<wbr />
            {studio.email.split("@")[1]}
          </p>
          <div className="studio-contact-actions">
            <a
              className="site-button site-button-primary"
              href={`mailto:${studio.email}`}
              onClick={email.send}
            >
              Send an email
            </a>
            <button type="button" className="site-button" onClick={email.copy}>
              {email.copyLabel}
            </button>
            {about && <DiscordLink />}
          </div>
          <p className="studio-contact-status" role="status">
            {email.message}
          </p>
        </div>
      </div>
    </section>
  );
}
