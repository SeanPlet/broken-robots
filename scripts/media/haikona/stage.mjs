// Opens the Haikona! prototype in a browser and drives it one frame at a
// time, so what is recorded is smooth however slow the computer is. The game
// is only ever read. Used by capture.mjs.
import { join } from "node:path";
import { chromium } from "@playwright/test";

export async function openGame(gameDir, { width, height, options = {} }) {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || undefined,
    args: [
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--ignore-gpu-blocklist",
      "--allow-file-access-from-files",
    ],
  });
  const page = await browser.newPage({ viewport: { width, height } });
  page.on("pageerror", (error) => console.log("  game:", error.message));
  await page.clock.install({ time: new Date("2027-01-01T12:00:00Z") });
  await page.addInitScript((given) => {
    // The same "random" every time, so a take can be made again.
    let seed = 20270101;
    Math.random = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    if (given.bots) window.DODGE_OPTIONS = { bots: given.bots };
  }, options);
  await page.goto(`file://${join(gameDir, "index.html")}`);
  for (let tries = 0; tries < 60; tries++) {
    await page.clock.runFor(200);
    if (await page.evaluate(() => Boolean(window.DODGE?.lobby))) break;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  await page.evaluate(async () => {
    await document.fonts.ready;
    window.requestAnimationFrame = () => 0;
    window.DODGE_NO_DRAW = true;
    /** Lets the game run on without drawing it. */
    window.skip = (seconds) => {
      for (let t = 0; t < seconds * 60; t++) window.DODGE.frame(1 / 60);
    };
    /** One thirtieth of a second, drawn; its CSS animations kept in step. */
    window.step = () => {
      window.DODGE.frame(1 / 60);
      window.DODGE_NO_DRAW = false;
      window.DODGE.frame(1 / 60);
      window.DODGE_NO_DRAW = true;
      for (const animation of document.getAnimations()) {
        animation.pause();
        animation.currentTime = Number(animation.currentTime ?? 0) + 1000 / 30;
      }
    };
    /** Sets who sits where: [animal, name, hat, face, neck, card back]. */
    window.seat = (list) =>
      window.DODGE.API.cast(
        list.map(([kind, name, hat, face, neck, back]) => ({
          kind,
          name,
          fit: {
            ...(hat ? { hat } : {}),
            ...(face ? { face } : {}),
            ...(neck ? { neck } : {}),
          },
          back: back || "classic",
          dance: "bounce",
          photo: "",
        })),
      );
    /** Notes what happens in a match, and when. */
    window.follow = () => {
      const game = window.DODGE.game;
      const emit = game.emit.bind(game);
      window.events = [];
      window.at = 0;
      game.emit = (type, data) => {
        window.events.push([window.at, type, { ...data }]);
        return emit(type, data);
      };
    };
  });
  return {
    browser,
    page,
    async step() {
      await page.evaluate(() => window.step());
      await page.clock.runFor(33);
    },
  };
}
