import { useEffect, useId, useRef, useState } from "react";
import type { GameMeta } from "../games/types.ts";
import { href, Link } from "../platform/router.tsx";

const base = import.meta.env.BASE_URL;

/**
 * Lets visitors travel between the studio's games. With a single public game
 * there is nothing to switch to, so it renders nothing at all: no empty
 * cards, no "coming soon" placeholders.
 */
export function GameSwitcher({
  games,
  current,
}: {
  games: readonly GameMeta[];
  current: GameMeta | null;
}) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  if (games.length < 2) return null;
  return (
    <div
      className="game-switcher"
      ref={root}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          setOpen(false);
        }
      }}
    >
      <button
        type="button"
        className="game-switcher-toggle"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((value) => !value)}
      >
        {current ? current.name : "Games"}
      </button>
      <ul id={listId} className="game-switcher-list" hidden={!open}>
        {games.map((game) => (
          <li key={game.id}>
            <Link
              to={href(game.route)}
              aria-current={game.id === current?.id ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              <img
                src={base + game.thumbnail}
                alt=""
                width="96"
                height="54"
                loading="lazy"
              />
              <span>
                <strong>{game.name}</strong>
                <small>{game.statusLabel}</small>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
