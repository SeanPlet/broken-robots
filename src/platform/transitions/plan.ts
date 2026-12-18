import type { TransitionId } from "../../games/types.ts";

// Decides how the stage changes when the visitor moves between pages. Pure,
// so the unit tests can check it without a browser.

export interface StageTarget {
  /** Identifies the page, e.g. "home:once-upon-a-doodle" or "not-found:". */
  key: string;
  /** The transition the destination asks for. */
  transition: TransitionId;
}

export type StageChange =
  | { kind: "stay" }
  | { kind: "swap" }
  | { kind: "transition"; transition: TransitionId };

/**
 * The first page a visitor opens appears at once. Staying on the same page
 * (following a #section link, say) changes nothing. Moving to another page
 * plays the destination's transition: the game's own (a storybook page turn
 * for Once Upon a Doodle) or the studio's fade.
 */
export function planStageChange(
  fromKey: string | null,
  to: StageTarget,
): StageChange {
  if (fromKey === null) return { kind: "swap" };
  if (fromKey === to.key) return { kind: "stay" };
  return { kind: "transition", transition: to.transition };
}
