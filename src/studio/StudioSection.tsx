import type { Page } from "../games/catalog.ts";
import type { GameModule } from "../games/registry.ts";
import { studio } from "./studio.ts";
import { useEmail } from "./email.ts";
import logo480 from "./assets/studio-logo-480.webp";
import logo960 from "./assets/studio-logo-960.webp";

/**
 * Who makes the games, and how to reach them: the same on every page. The
 * game on screen dresses it in its own style and may add artwork of its own.
 */
export function StudioSection({
  page,
  module,
}: {
  page: Page;
  module: GameModule | null;
}) {
  const email = useEmail();
  const ContactArt = module?.ContactArt;

  return (
    <section className="studio-section" aria-labelledby="studio-heading">
      <div className="studio-section-inner">
        <div className="studio-about">
          <img
            className="studio-logo"
            src={logo480}
            srcSet={`${logo480} 480w, ${logo960} 960w`}
            sizes="16rem"
            alt=""
            width="1716"
            height="802"
            loading="lazy"
            decoding="async"
          />
          <h2 id="studio-heading">
            Made by <span>{studio.name}</span>
          </h2>
          <p>
            {studio.name} is an independent game studio in {studio.country}.
            It&rsquo;s one developer making warm, playful games
            {page.game ? (
              <>
                , and right now that means <em>{page.game.name}</em>.
              </>
            ) : (
              "."
            )}
          </p>
        </div>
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
          </div>
          <p className="studio-contact-status" role="status">
            {email.message}
          </p>
        </div>
      </div>
    </section>
  );
}
