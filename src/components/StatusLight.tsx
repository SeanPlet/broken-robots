import type { ReactNode } from "react";
import type { Lamp } from "../games/platforms.ts";

/**
 * How a game or a release is doing, as a little traffic light (a "robot", in
 * South Africa). The words always say the same as the lamp.
 */
export function StatusLight({
  lamp,
  children,
  className = "",
}: {
  lamp: Lamp;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={`status-light ${className}`} data-lamp={lamp}>
      <span className="status-light-lamps" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span>{children}</span>
    </span>
  );
}
