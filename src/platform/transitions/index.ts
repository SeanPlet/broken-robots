import type { TransitionId } from "../../games/types.ts";
import { showUnreleased } from "../unreleased.ts";
import type { TransitionComponent } from "./types.ts";

// Every transition id a game may name, and the module that plays it. Each is
// loaded only when a visitor first travels with it. The Record type makes a
// new TransitionId fail to compile until its module is added here.
const loaders: Record<
  TransitionId,
  () => Promise<{ default: TransitionComponent }>
> = {
  "storybook-page-turn": () =>
    import("../../games/once-upon-a-doodle/transition/storybook-page-turn.tsx"),
  fetch: () => import("../../games/go-fetch/transition/fetch.tsx"),
  // Its game is unreleased: the live build has the fade here instead.
  deal: () =>
    showUnreleased
      ? import("../../games/haikona/transition/deal.tsx")
      : import("./fade.tsx"),
  fade: () => import("./fade.tsx"),
};

const loaded = new Map<TransitionId, Promise<TransitionComponent>>();

export function loadTransition(id: TransitionId) {
  let transition = loaded.get(id);
  if (!transition) {
    transition = loaders[id]().then((module) => module.default);
    // A failed download may be retried on the next journey.
    transition.catch(() => loaded.delete(id));
    loaded.set(id, transition);
  }
  return transition;
}
