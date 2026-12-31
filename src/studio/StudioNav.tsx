import { useEffect, useId, useRef, useState } from "react";
import type { PageNavLink } from "../app/page-module.ts";
import { DiscordLink } from "../components/DiscordLink.tsx";
import { publicGames, type Page } from "../games/catalog.ts";
import { href, Link } from "../platform/router.tsx";
import { studio } from "./studio.ts";
import { StudioLogo } from "./StudioLogo.tsx";
import { GameSwitcher } from "./GameSwitcher.tsx";

/**
 * The studio's navigation, the same on every page. The game on screen lends
 * it colours and type through its theme, and names the sections it links to.
 */
export function StudioNav({
  page,
  navLinks,
}: {
  page: Page;
  navLinks: readonly PageNavLink[];
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const menuId = useId();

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
          <StudioLogo sizes="7rem" />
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
          <GameSwitcher games={publicGames()} current={page.game} />
          <ul className="studio-nav-links">
            {navLinks.map((link) => (
              <li key={link.section}>
                <Link to={`#${link.section}`}>{link.label}</Link>
              </li>
            ))}
            <li>
              <Link to="#contact">Contact</Link>
            </li>
          </ul>
          <DiscordLink className="studio-nav-discord">Discord</DiscordLink>
        </nav>
      </div>
    </header>
  );
}
