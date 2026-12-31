import { publicGames, studioPages, type Page } from "../games/catalog.ts";
import { href, Link } from "../platform/router.tsx";
import { useMotion } from "../platform/motion.tsx";
import { studio } from "./studio.ts";

/** The studio's footer: its games, contact, verified profiles and copyright. */
export function StudioFooter({ page }: { page: Page }) {
  const { paused, setPaused, reduced } = useMotion();
  const year = new Date().getFullYear();
  return (
    <footer className="studio-footer">
      <div className="studio-footer-inner">
        <nav className="studio-footer-links" aria-label="Footer">
          <ul>
            <li>
              <Link
                to={href("")}
                aria-current={page.kind === "home" ? "page" : undefined}
              >
                {studio.name}
              </Link>
            </li>
            {publicGames().map((game) => (
              <li key={game.id}>
                <Link
                  to={href(game.route)}
                  aria-current={game.id === page.game?.id ? "page" : undefined}
                >
                  {game.name}
                </Link>
              </li>
            ))}
            <li>
              <a href={`mailto:${studio.email}`}>{studio.email}</a>
            </li>
            {studio.socials.map((link) => (
              <li key={link.url}>
                <a href={link.url} rel="me noopener" target="_blank">
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <Link
                to={href(studioPages.privacy)}
                aria-current={page.kind === "privacy" ? "page" : undefined}
              >
                Privacy
              </Link>
            </li>
          </ul>
        </nav>
        {!reduced && (
          <button
            type="button"
            className="studio-footer-motion"
            aria-pressed={paused}
            onClick={() => setPaused(!paused)}
          >
            {paused ? "Play animations" : "Pause animations"}
          </button>
        )}
        <p className="studio-footer-copyright" suppressHydrationWarning>
          &copy; {year} {studio.name}. Made in {studio.country}.
        </p>
      </div>
    </footer>
  );
}
