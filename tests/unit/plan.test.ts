import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { planStageChange } from "../../src/platform/transitions/plan.ts";

describe("planStageChange", () => {
  const home = {
    key: "home:once-upon-a-doodle",
    transition: "storybook-page-turn",
  } as const;
  const game = {
    key: "game:once-upon-a-doodle",
    transition: "storybook-page-turn",
  } as const;
  const missing = { key: "not-found:", transition: "fade" } as const;

  it("shows the first page at once", () => {
    assert.deepEqual(planStageChange(null, game), { kind: "swap" });
  });

  it("changes nothing when the page stays the same", () => {
    assert.deepEqual(planStageChange(game.key, game), { kind: "stay" });
  });

  it("plays the destination's transition between pages", () => {
    assert.deepEqual(planStageChange(home.key, game), {
      kind: "transition",
      transition: "storybook-page-turn",
    });
    assert.deepEqual(planStageChange(game.key, home), {
      kind: "transition",
      transition: "storybook-page-turn",
    });
    assert.deepEqual(planStageChange(game.key, missing), {
      kind: "transition",
      transition: "fade",
    });
  });
});
