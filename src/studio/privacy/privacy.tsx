import type { PageNavLink } from "../../app/page-module.ts";
import { publicGames } from "../../games/catalog.ts";
import { href, Link } from "../../platform/router.tsx";
import { analytics, studio } from "../studio.ts";
import "./privacy.css";

export const navLinks: PageNavLink[] = [];

/** What the website and each game do with information about people. */
export default function Privacy() {
  return (
    <article className="privacy">
      <h1>Privacy, in plain words</h1>
      <p className="privacy-lede">
        {studio.name} makes games. It is not interested in who you are, unless
        you write to say hello.
      </p>
      <p>Last changed on 31 December 2026.</p>

      <h2>This website</h2>
      <p>
        No cookies, no adverts, no accounts and nothing that follows you to
        other websites. Fonts, pictures and footage all come from here.
      </p>
      <p>
        One thing may be kept, and only in your own browser: whether you pressed
        &ldquo;Pause animations&rdquo; at the bottom of the page. Clearing your
        browser&rsquo;s data for this site removes it.
      </p>
      {analytics ? (
        <p>
          Visits are counted with {analytics.name}, without cookies and without
          recognising anybody. Its own{" "}
          <a href={analytics.policy} rel="noopener" target="_blank">
            privacy policy
          </a>{" "}
          says how.
        </p>
      ) : (
        <p>
          Visits are not counted, by {studio.name} or by anybody else for it.
        </p>
      )}
      <p>
        The site is hosted on GitHub Pages. Like every web host, GitHub sees the
        internet address of each visit, and may keep it for security. That is
        covered by{" "}
        <a
          href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"
          rel="noopener"
          target="_blank"
        >
          GitHub&rsquo;s privacy statement
        </a>
        .
      </p>

      <h2>Email and Discord</h2>
      <p>
        If you write to <a href={`mailto:${studio.email}`}>{studio.email}</a>,
        your address and message are used to answer you, and for nothing else.
        They are never sold, passed on or added to a mailing list you did not
        ask for.
      </p>
      <p>
        The community is on Discord, which has an account system and a privacy
        policy of its own.
      </p>

      <h2>The games</h2>
      {publicGames().map((game) => (
        <section key={game.id}>
          <h3>
            <Link to={href(game.route)}>{game.name}</Link>
          </h3>
          <p>{game.privacy}</p>
        </section>
      ))}
      <p>
        Each game will have its full policy here before it comes out, for every
        store it comes out on.
      </p>

      <h2>Asking about your information</h2>
      <p>
        You can ask what {studio.name} has kept about you, and have it corrected
        or deleted, by writing to the same address. If the answer is not good
        enough, people in South Africa can take it to the Information Regulator,
        which looks after the Protection of Personal Information Act.
      </p>
    </article>
  );
}
