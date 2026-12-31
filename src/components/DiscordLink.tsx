import type { ReactNode } from "react";
import { studio } from "../studio/studio.ts";
import { BrandIcon } from "./icons.tsx";

/** The studio's community, the same invitation everywhere it is offered. */
export function DiscordLink({
  className = "site-button",
  children = "Join us on Discord",
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <a
      className={`${className} discord-link`}
      href={studio.discord}
      rel="me noopener"
      target="_blank"
    >
      <BrandIcon name="discord" />
      {children}
    </a>
  );
}
