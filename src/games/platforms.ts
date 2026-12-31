import type { GameStatus, PlatformId } from "./types.ts";

// The stores the studio releases on, and how a game's status is lit.
// Node-safe, shared with the tests and the build.

export const platformNames: Record<PlatformId, string> = {
  steam: "Steam",
  "google-play": "Google Play",
  "huawei-appgallery": "Huawei AppGallery",
};

export type Lamp = "red" | "amber" | "green";

/**
 * In South Africa a traffic light is called a robot, so the studio shows how
 * a game is doing as one. Green is only ever for something you can play now.
 */
export const statusLamps: Record<GameStatus, Lamp> = {
  "in-development": "amber",
  "coming-soon": "amber",
  "demo-available": "green",
  released: "green",
};

/** Whether a game can be had yet: its page says "get it" or "coming to". */
export function isOut({ status }: { status: GameStatus }) {
  return status === "released";
}
