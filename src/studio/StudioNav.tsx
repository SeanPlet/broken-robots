import { useEffect, useId, useRef, useState } from "react";
import { publicGames, type Page } from "../games/catalog.ts";
import type { GameModule } from "../games/registry.ts";
import { href, Link } from "../platform/router.tsx";
import { studio } from "./studio.ts";
import logo240 from "./assets/studio-logo-240.webp";
import logo480 from "./assets/studio-logo-480.webp";
import { GameSwitcher } from "./GameSwitcher.tsx";

/**
 * The studio's navigation, the same on every page. The game on screen lends
 * it colours and type through its theme, and names the sections it links to.
 */
export function StudioNav({
  page,
  module,
}: {
  page: Page;
  module: GameModule | null;
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const games = publicGames();

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (!open) return;
    function close(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    }
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <header className="studio-nav" data-scrolled={scrolled} data-open={open}>
      <div className="studio-nav-inner">
        <Link
          className="studio-nav-home"
          to={href("")}
          aria-label={`${studio.name} home`}
        >
          <img
            src={logo240}
            srcSet={`${logo240} 240w, ${logo480} 480w`}
            sizes="7rem"
            alt=""
            width="240"
            height="112"
          />
        </Link>
        <button
          ref={toggle}
          type="button"
          className="studio-nav-toggle"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="studio-nav-toggle-icon" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          {open ? "Close" : "Menu"}
        </button>
        <nav
          id={menuId}
          className="studio-nav-menu"
          aria-label="Main"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) setOpen(false);
          }}
        >
          <GameSwitcher games={games} current={page.game} />
          {page.game && games.length === 1 && (
            <Link
              className="studio-nav-game"
              to={href(page.game.route)}
              aria-current={page.kind === "game" ? "page" : undefined}
            >
              {page.game.name}
            </Link>
          )}
          <ul className="studio-nav-links">
            {page.game &&
              module?.navLinks.map((link) => (
                <li key={link.section}>
                  {/* Sections live on the game's page; from elsewhere the
                      link travels there first. */}
                  <Link to={href(page.game.route, link.section)}>
                    {link.label}
                  </Link>
                </li>
              ))}
          </ul>
          <Link className="studio-nav-contact" to="#contact">
            Contact
          </Link>
        </nav>
      </div>
    </header>
  );
}
