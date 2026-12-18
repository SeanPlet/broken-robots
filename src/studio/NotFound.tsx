import { featuredGame } from "../games/catalog.ts";
import { href, Link } from "../platform/router.tsx";
import { studio } from "./studio.ts";

/** The studio's own page for addresses that lead nowhere. */
export function NotFound() {
  const game = featuredGame();
  return (
    <div className="not-found">
      <p className="not-found-code" aria-hidden="true">
        404
      </p>
      <h1>This page has wandered off.</h1>
      <p>
        The address may be mistyped, or the page may have moved. Everything{" "}
        {studio.name} makes is a click away from here.
      </p>
      <div className="not-found-actions">
        <Link className="site-button site-button-primary" to={href(game.route)}>
          Open {game.name}
        </Link>
        <Link className="site-button" to={href("")}>
          Studio home
        </Link>
      </div>
    </div>
  );
}
