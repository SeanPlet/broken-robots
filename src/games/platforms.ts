import type { PlatformId, PlatformStage } from "./types.ts";

// The stores the studio releases on, and the words for how far a release has
// come. Node-safe, shared with the tests and the build.

export const platformNames: Record<PlatformId, string> = {
  steam: "Steam",
  "google-play": "Google Play",
  "huawei-appgallery": "Huawei AppGallery",
};

export const stageLabels: Record<PlatformStage, string> = {
  exploring: "Being explored",
  planned: "Planned",
  "in-development": "In development",
  "coming-soon": "Coming soon",
  "out-now": "Out now",
};

export type Lamp = "red" | "amber" | "green";

/**
 * In South Africa a traffic light is called a robot, so the studio shows how
 * a game is doing as one. Green is only ever for something you can play now.
 */
export const stageLamps: Record<PlatformStage, Lamp> = {
  exploring: "red",
  planned: "red",
  "in-development": "amber",
  "coming-soon": "amber",
  "out-now": "green",
};
