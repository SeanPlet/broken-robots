import { platformNames } from "../games/platforms.ts";
import type { GamePlatform, StoreLink } from "../games/types.ts";
import { BrandIcon } from "./icons.tsx";

/**
 * The stores a game is on. A badge opens the game's page in that store; until
 * its address is in the game's meta.ts, the badge is there but switched off.
 */
export function PlatformBadges({
  platforms,
  links = [],
  detailed = false,
}: {
  platforms: readonly GamePlatform[];
  links?: readonly StoreLink[];
  /** Also says what it runs on. */
  detailed?: boolean;
}) {
  return (
    <ul className="platform-badges" data-detailed={detailed || undefined}>
      {platforms.map((platform) => {
        const link = links.find((entry) => entry.store === platform.id);
        const content = (
          <>
            <BrandIcon name={platform.id} />
            <span className="platform-badge-words">
              <strong>{platformNames[platform.id]}</strong>
              {detailed && <span>{platform.device}</span>}
            </span>
          </>
        );
        return (
          <li key={platform.id}>
            {link ? (
              <a
                className="platform-badge"
                href={link.url}
                rel="noopener"
                target="_blank"
              >
                {content}
              </a>
            ) : (
              <a className="platform-badge" role="link" aria-disabled="true">
                {content}
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}
