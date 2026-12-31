import type { CSSProperties } from "react";
import type { GameMeta } from "../games/types.ts";
import { statusLamps } from "../games/platforms.ts";
import { href, Link } from "../platform/router.tsx";
import { LoopVideo } from "./LoopVideo.tsx";
import { PlatformBadges } from "./PlatformBadges.tsx";
import { StatusLight } from "./StatusLight.tsx";
import "./game-card.css";

const base = import.meta.env.BASE_URL;

/**
 * A game on the studio's home page: real play from it, in its own colours,
 * with somebody from the game looking over the top. Everything comes from the
 * game's meta.ts, so a new game needs no new code here.
 */
export function GameCard({ game }: { game: GameMeta }) {
  const { card } = game;
  return (
    <article
      className="game-card"
      style={
        {
          "--card-surface": card.colors.surface,
          "--card-ink": card.colors.ink,
          "--card-accent": card.colors.accent,
          "--card-accent-ink": card.colors.accentInk,
        } as CSSProperties
      }
    >
      <img
        className="game-card-cutout"
        src={base + card.cutout.src}
        alt=""
        width={card.cutout.width}
        height={card.cutout.height}
        loading="lazy"
        decoding="async"
      />
      <div className="game-card-body">
        <div className="game-card-media">
          <LoopVideo
            sources={card.video.map((source) => ({
              ...source,
              src: base + source.src,
            }))}
            poster={base + card.poster}
            width={960}
            height={540}
            label={card.label}
          />
          <h3 className="game-card-logo">
            <img
              src={base + card.logo.src}
              alt={game.name}
              width={card.logo.width}
              height={card.logo.height}
              loading="lazy"
              decoding="async"
            />
          </h3>
        </div>
        <div className="game-card-words">
          <StatusLight lamp={statusLamps[game.status]}>
            {game.statusLabel}
          </StatusLight>
          <p className="game-card-tagline">{game.tagline}</p>
          <p>{card.pitch}</p>
          <PlatformBadges platforms={game.platforms} links={game.storeLinks} />
          <Link className="game-card-link" to={href(game.route)}>
            {card.action}
            <span className="visually-hidden">: {game.name}</span>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path
                d="M4 12h15m-6-6 6 6-6 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>
      </div>
    </article>
  );
}
