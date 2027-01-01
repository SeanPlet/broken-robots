import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { isMobile, watchErrors } from "../support/page.ts";

// Haikona!, in the build with the feature toggle on (`build:unreleased`). When
// it is released, move this next to the other games' tests.

const path = "/haikona/";

test("tells the whole game, as one you can play", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(path);
  await expect(page).toHaveTitle(/^Haikona!/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Haikona!" }),
  ).toBeVisible();
  for (const id of [
    "name",
    "play",
    "cards",
    "minigames",
    "animals",
    "friends",
    "achievements",
    "gallery",
    "get",
    "contact",
  ])
    await expect(page.locator(`#${id}`), id).toBeAttached();
  await expect(page.locator(".hk-steps > li")).toHaveCount(3);
  await expect(page.locator("#achievements").getByRole("listitem")).toHaveCount(
    24,
  );
  await expect(page.locator("body")).not.toContainText(
    /\biOS\b|App Store|\buno\b|unreleased|draft|—/i,
  );
  expect(errors).toEqual([]);
});

test("says where to get it before anything else", async ({ page }) => {
  await page.goto(path);
  const stores = page.locator(".hk-hero .platform-badges > li");
  await expect(stores).toHaveText([
    "Steam",
    "Google Play",
    "Huawei AppGallery",
  ]);
  for (const store of await stores.all()) {
    await expect(store).toBeInViewport({ ratio: 1 });
    await expect(store.getByRole("link")).toBeDisabled();
  }
});

test("stays a page you can read in one sitting", async ({ page }) => {
  await page.goto(path);
  const height = await page.evaluate(
    () => document.documentElement.scrollHeight,
  );
  expect(height).toBeLessThan(isMobile(page) ? 14_000 : 11_500);
});

test("every card says what it does", async ({ page }) => {
  await page.goto(path);
  const cards = page.locator("#cards");
  const words = cards.locator(".hk-card-words");
  await expect(cards.getByRole("radio")).toHaveCount(11);
  await expect(words.getByRole("heading")).toHaveText("Haikona!");
  // The part of it that no other card lies over.
  await cards
    .locator("label", { has: page.getByAltText("Skip", { exact: true }) })
    .click({ position: { x: 12, y: 60 } });
  await expect(words.getByRole("heading")).toHaveText("Skip");
  await expect(words).toContainText("misses their turn");
  // The keyboard chooses too.
  await page.keyboard.press("ArrowRight");
  await expect(words.getByRole("heading")).toHaveText("Reverse");
});

test("choosing a minigame plays it", async ({ page }) => {
  await page.goto(path);
  const minigames = page.locator("#minigames");
  await expect(minigames.getByRole("radio")).toHaveCount(12);
  await minigames.getByText("Hot Potato", { exact: true }).click();
  await expect(minigames.locator("figcaption")).toContainText("Got the bomb?");
  const video = minigames.locator("video");
  await expect
    .poll(() =>
      video.evaluate((element: HTMLVideoElement) => element.currentTime),
    )
    .toBeGreaterThan(0.2);
});

test("an animal can be chosen and dressed up", async ({ page }) => {
  await page.goto(path);
  const animals = page.locator("#animals");
  await expect(animals.getByRole("radio")).toHaveCount(10);
  await animals.getByText("Croc", { exact: true }).click();
  const shown = animals.locator(".hk-animals-stage img");
  await expect(shown).toHaveAttribute("alt", "The croc, dressed up");
  const wearing = await shown.getAttribute("src");
  await animals.getByRole("button", { name: "Try something else on" }).click();
  await expect(shown).not.toHaveAttribute("src", wearing!);
});

/** Presses something, and counts the frames in which its picture is missing. */
const gaps = (page: Page, picture: string, press: string) =>
  page.evaluate(
    async ([picture, press]) => {
      const shown = () => document.querySelector<HTMLImageElement>(picture!)!;
      const before = shown().currentSrc;
      document.querySelector<HTMLElement>(press!)!.click();
      const until = performance.now() + 4000;
      let missing = 0;
      while (shown().currentSrc === before || !shown().complete) {
        if (!shown().naturalWidth) missing++;
        if (performance.now() > until) return "it never changed";
        await new Promise(requestAnimationFrame);
      }
      return missing;
    },
    [picture, press],
  );

test("an animal stays until the next one can be drawn", async ({
  page,
}) => {
  // On a slow connection, pressed before the next pictures are there.
  await page.route("**/*.webp", async (route) => {
    await new Promise((done) => setTimeout(done, 400));
    await route.continue();
  });
  await page.goto(path);
  for (const [picture, press] of [
    [".hk-animals-stage img", "#animals label:nth-of-type(3) input"],
    [".hk-animals-stage img", ".hk-animals-stage button"],
  ] as const) {
    await page.locator(picture).scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        page
          .locator(picture)
          .evaluate((one) => (one as HTMLImageElement).naturalWidth),
      )
      .toBeGreaterThan(0);
    expect(await gaps(page, picture, press)).toBe(0);
    expect(await gaps(page, picture, press.replace("(3)", "(4)"))).toBe(0);
  }
});

test("every picture in the gallery is there", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(path);
  await page.getByRole("button", { name: /See \d+ more pictures/ }).click();
  const dialog = page.getByRole("dialog");
  const count = Number(
    (await dialog.locator(".gallery-dialog-count").textContent())!.replace(
      /^.* of /,
      "",
    ),
  );
  expect(count).toBe(18);
  for (let index = 0; index < count; index++) {
    const picture = dialog.locator("figure img, figure video").first();
    await expect(picture).toBeVisible();
    if (await dialog.locator("figure img").count())
      await expect
        .poll(() =>
          picture.evaluate((image: HTMLImageElement) => image.naturalWidth),
        )
        .toBe(1280);
    await page.keyboard.press("ArrowRight");
  }
  expect(errors).toEqual([]);
});

test("the studio's home page has it beside the other two", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await expect(page.locator(".home-crossing-walker")).toHaveCount(1);
  await expect(page.locator(".game-card")).toHaveCount(3);
  const card = page.locator(".game-card", {
    has: page.getByAltText("Haikona!"),
  });
  await expect(card).toContainText("In development");
  await card.getByRole("link", { name: /See the cards/ }).click();
  await expect(page).toHaveURL(path);
  await expect(page.locator(".transition-layer")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { level: 1, name: "Haikona!" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test.describe("with motion off", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("nothing plays by itself", async ({ page }) => {
    await page.goto("/");
    await page
      .locator(".game-card")
      .getByRole("link", { name: /Haikona!/ })
      .click();
    await expect(page).toHaveURL(path);
    await expect(page.locator(".transition-layer")).toHaveCount(0);
    await page.waitForTimeout(600);
    expect(
      await page
        .locator("video")
        .evaluateAll((videos) =>
          videos.every((video) => (video as HTMLVideoElement).paused),
        ),
    ).toBe(true);
  });
});

test("the page and the home page pass axe", async ({ page }) => {
  for (const where of ["/", path]) {
    await page.goto(where);
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) {
        window.scrollTo(0, y);
        await new Promise((done) => setTimeout(done, 40));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(900);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      results.violations.map(
        (violation) =>
          `${where} ${violation.id}: ${violation.nodes
            .slice(0, 3)
            .map((node) => node.target.join(" "))
            .join(" | ")}`,
      ),
    ).toEqual([]);
  }
});

for (const width of [320, 600, 820, 1024, 1920])
  test(`nothing sticks out sideways at ${width} px`, async ({ page }) => {
    test.skip(isMobile(page), "once is enough");
    await page.setViewportSize({ width, height: 900 });
    for (const where of ["/", path]) {
      await page.goto(where);
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        ),
        where,
      ).toBe(0);
    }
  });

test("the pig walks over the crossing as the page goes past", async ({
  page,
}) => {
  await page.goto("/");
  const at = (share: number) =>
    page.evaluate(async (share) => {
      const road = document.querySelector(".home-crossing")!;
      scrollTo({
        top: road.getBoundingClientRect().top + scrollY - innerHeight * share,
        behavior: "instant",
      });
      await new Promise((done) => setTimeout(done, 300));
      return [...road.children].map((one) => one.getBoundingClientRect().x);
    }, share);
  await at(0.8);
  const before = await at(0.8);
  const after = await at(0.2);
  expect(before).toHaveLength(3);
  before.forEach((x, i) =>
    expect(after[i]! - x).toBeGreaterThan(page.viewportSize()!.width * 0.1),
  );
});
