import type { PageNavLink } from "../../app/page-module.ts";
import { publicGames } from "../../games/catalog.ts";
import { href, Link } from "../../platform/router.tsx";
import { studio } from "../studio.ts";

export const navLinks: PageNavLink[] = [];

/** The studio's own page for addresses that lead nowhere. */
export default function NotFound() {
  return (
    <div className="not-found">
      <p className="not-found-code" aria-hidden="true">
        4<i className="not-found-lamp" />4
      </p>
      <h1>This page has wandered off.</h1>
      <p>
        The address may be mistyped, or the page may have moved. Everything{" "}
        {studio.name} makes is a click away from here.
      </p>
      <div className="not-found-actions">
        <Link className="site-button site-button-primary" to={href("")}>
          Back to the home page
        </Link>
        {publicGames().map((game) => (
          <Link key={game.id} className="site-button" to={href(game.route)}>
            Open {game.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
