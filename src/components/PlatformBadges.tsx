import { platformNames, stageLabels, stageLamps } from "../games/platforms.ts";
import type { PlatformPlan, StoreLink } from "../games/types.ts";
import { BrandIcon } from "./icons.tsx";
import { StatusLight } from "./StatusLight.tsx";

/**
 * Where a game is meant to be released, and how far each release has come.
 * A badge turns into a link only when there is a real store page behind it.
 */
export function PlatformBadges({
  platforms,
  links = [],
  detailed = false,
}: {
  platforms: readonly PlatformPlan[];
  links?: readonly StoreLink[];
  /** Also says what it runs on, and the note about each release. */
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
              {detailed && (
                <span className="platform-badge-device">{platform.device}</span>
              )}
              <StatusLight lamp={stageLamps[platform.stage]}>
                {stageLabels[platform.stage]}
              </StatusLight>
              {detailed && platform.note && (
                <span className="platform-badge-note">{platform.note}</span>
              )}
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
              <span className="platform-badge">{content}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
