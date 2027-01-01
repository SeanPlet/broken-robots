import { expect, test, type Page } from "@playwright/test";
import { isMobile, watchErrors } from "./support/page.ts";

const path = "/go-fetch/";

test("tells the whole game, as one you can play", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(path);
  await expect(page).toHaveTitle(/^Go Fetch!/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Go Fetch!" }),
  ).toBeVisible();
  await expect(
    page.getByText("Come for the fetch. Stay for your dog."),
  ).toBeVisible();
  for (const id of [
    "play",
    "dogs",
    "care",
    "road",
    "upgrades",
    "looks",
    "achievements",
    "gallery",
    "get",
    "press",
    "contact",
  ])
    await expect(page.locator(`#${id}`), id).toBeAttached();
  await expect(page.locator(".gf-steps > li")).toHaveCount(4);
  await expect(page.locator("#achievements").getByRole("listitem")).toHaveCount(
    19,
  );
  await expect(page.locator("body")).not.toContainText(
    /anzu|\biOS\b|App Store|brickhold|fourward|—/i,
  );
  expect(errors).toEqual([]);
});

test("says where to get it before anything else", async ({ page }) => {
  await page.goto(path);
  const stores = page.locator(".gf-hero .platform-badges > li");
  await expect(stores).toHaveText([
    "Steam",
    "Google Play",
    "Huawei AppGallery",
  ]);
  // Seen without scrolling, and switched off until there is an address.
  for (const store of await stores.all()) {
    await expect(store).toBeInViewport({ ratio: 1 });
    await expect(store.getByRole("link")).toBeDisabled();
  }
  await expect(
    page.locator(".gf-hero").getByRole("link", { name: /discord/i }),
  ).toHaveCount(0);
});

test("shows its languages, each by its flag and in its own words", async ({
  page,
}) => {
  await page.goto(path);
  const languages = page.locator("#get .language-list li");
  await expect(languages).toHaveCount(8);
  await expect(languages.locator('[lang="ko"]')).toHaveText("한국어");
  await languages.first().scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      languages
        .locator("img")
        .evaluateAll(
          (flags) =>
            flags.filter((flag) => (flag as HTMLImageElement).naturalWidth)
              .length,
        ),
    )
    .toBe(8);
});

test("stays a page you can read in one sitting", async ({ page }) => {
  await page.goto(path);
  const height = await page.evaluate(
    () => document.documentElement.scrollHeight,
  );
  expect(height).toBeLessThan(isMobile(page) ? 14_000 : 11_500);
});

test("choosing a dog brings it into the yard, and names stick", async ({
  page,
}) => {
  await page.goto(path);
  const dogs = page.locator("#dogs");
  const about = dogs.locator(".gf-dogs-about");
  await expect(about.getByRole("heading")).toHaveText("Golden Retriever");
  const name = dogs.getByRole("textbox");
  await name.fill("Biscuit");
  await dogs.getByText("Husky", { exact: true }).first().click();
  await expect(about.getByRole("heading")).toHaveText("Husky");
  await expect(about).toContainText("2,000");
  await expect(name).toHaveValue("");
  await expect(dogs.locator(".sitting-dog")).toBeVisible();
  await dogs.getByText("Golden Retriever", { exact: true }).first().click();
  await expect(name).toHaveValue("Biscuit");
  // The keyboard chooses too.
  await dogs.getByRole("radio").first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(about.getByRole("heading")).toHaveText("Corgi");
});

test("the four kinds of care are tabs", async ({ page }) => {
  await page.goto(path);
  const tabs = page.locator("#care").getByRole("tab");
  await expect(tabs).toHaveCount(4);
  await tabs.nth(2).click();
  await expect(page.locator("#care").getByRole("tabpanel")).toContainText(
    "Pop all the bubbles",
  );
  await page.keyboard.press("ArrowRight");
  await expect(tabs.nth(3)).toBeFocused();
  await expect(tabs.nth(3)).toHaveAttribute("aria-selected", "true");
});

test("the road sets off by itself, and goes where it is told", async ({
  page,
}) => {
  await page.goto(path);
  const road = page.locator("#road");
  const places = road.getByRole("tab");
  const sign = road.getByRole("tabpanel");
  const read = async () =>
    Number(
      (await road.locator(".gf-road-distance").textContent())!.replace(
        /\D/g,
        "",
      ),
    );
  await expect(places).toHaveCount(8);
  await expect(sign.getByRole("heading")).toHaveText("Backyard");
  expect(await read()).toBe(0);
  await road
    .locator(".gf-road-view")
    .evaluate((view) => view.scrollIntoView({ block: "center" }));
  await expect(sign.getByRole("heading")).toHaveText("Dog Park", {
    timeout: 9000,
  });
  expect(await read()).toBeGreaterThanOrEqual(40);
  // Once a place is chosen it stays there.
  await places.nth(7).click();
  await expect(sign.getByRole("heading")).toHaveText("Great Fetch Festival");
  expect(await read()).toBe(2200);
  await page.keyboard.press("ArrowLeft");
  await expect(places.nth(6)).toBeFocused();
  await expect(sign.getByRole("heading")).toHaveText("Coast");
  await page.waitForTimeout(5200);
  await expect(sign.getByRole("heading")).toHaveText("Coast");
});

test("unlocking upgrades throws the ball further", async ({ page }) => {
  await page.goto(path);
  const board = page.locator("#upgrades");
  const status = board.getByRole("status");
  await expect(status).toContainText("115");
  for (const name of [
    "Arc Control",
    "Launcher Unlock",
    "Spin and Roll",
    "Super Launcher",
  ])
    await board
      .getByRole("button", { name: new RegExp(`Unlock ${name}`) })
      .click();
  await expect(status).toContainText("3,400");
  // Only as far as the dog can run.
  await expect(status).toContainText("which gets you to the Dog Park.");
  await expect(
    board.getByRole("button", { name: "All unlocked in Throw Power" }),
  ).toBeVisible();
});

test("the achievements drift past, and can be moved by hand", async ({
  page,
}) => {
  await page.goto(path);
  const row = page.getByRole("group", { name: "All the achievements" });
  const left = () => row.evaluate((element) => element.scrollLeft);
  await row.scrollIntoViewIfNeeded();
  const start = await left();
  await expect.poll(left).toBeGreaterThan(start + 20);
  // Starts again without a seam: never further than one list along.
  await row.evaluate((element) => {
    element.scrollLeft = element.scrollWidth;
  });
  const list = await row
    .locator("ul")
    .first()
    .evaluate((element) => element.clientWidth);
  if (isMobile(page)) return;
  // It waits for the pointer, and can be dragged.
  await row.hover();
  await page.waitForTimeout(100);
  const held = await left();
  await page.waitForTimeout(500);
  expect(await left()).toBe(held);
  const box = (await row.boundingBox())!;
  await page.mouse.move(box.x + 700, box.y + 60);
  await page.mouse.down();
  await page.mouse.move(box.x + 500, box.y + 60, { steps: 8 });
  await page.mouse.up();
  const moved = (await left()) - held;
  expect(((moved % list) + list) % list).toBeCloseTo(200, -1);
});

test("a dog changes its clothes", async ({ page }) => {
  await page.goto(path);
  const corgi = page.locator(".gf-pack button").nth(1);
  await expect(corgi).toContainText("Change clothes");
  await expect(corgi.locator("img")).toHaveAttribute("alt", /hero cape/);
  await corgi.click();
  await expect(corgi.locator("img")).toHaveAttribute("alt", /party hat/);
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

test("a dog stays until the next one can be drawn", async ({ page }) => {
  // On a slow connection, pressed before the next pictures are there.
  await page.route("**/*.webp", async (route) => {
    await new Promise((done) => setTimeout(done, 400));
    await route.continue();
  });
  await page.goto(path);
  for (const [picture, press] of [
    ["#dogs .sitting-dog > img", "#dogs label:nth-of-type(3) input"],
    [".gf-pack li:nth-child(2) img", ".gf-pack li:nth-child(2) button"],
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

test("the film and the screenshots open, and the press kit is there", async ({
  page,
  request,
}) => {
  await page.goto(path);
  const first = page.locator(".gallery-item").first();
  await first.click();
  const dialog = page.locator(".gallery-dialog");
  await expect(dialog.locator("video")).toBeVisible();
  await expect(dialog).toContainText("1 of 21");
  await page.keyboard.press("ArrowRight");
  await expect(dialog.locator("video")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(first).toBeFocused();
  // The pictures that are not on the page are in the larger view.
  await expect(page.locator(".gallery-item")).toHaveCount(5);
  await page.getByRole("button", { name: "See 16 more pictures" }).click();
  await expect(dialog).toContainText("6 of 21");
  await page.keyboard.press("Escape");
  const href = await page
    .getByRole("link", { name: /Download the press kit/ })
    .getAttribute("href");
  const response = await request.head(href!);
  expect(response.status()).toBe(200);
  expect(Number(response.headers()["content-length"])).toBeGreaterThan(
    1_000_000,
  );
});

test("the dogs sit and move by themselves, whatever the pointer does", async ({
  page,
}) => {
  await page.goto(path);
  for (const place of [".gf-hero", "#dogs"]) {
    const dog = page.locator(`${place} .sitting-dog`);
    await dog.scrollIntoViewIfNeeded();
    // The loop has taken over from the picture, and goes on.
    await expect(dog.locator(".sitting-dog-loop[data-playing]")).toBeVisible();
    const time = () =>
      dog
        .locator("video")
        .evaluate((video) => (video as HTMLVideoElement).currentTime);
    const before = await time();
    await expect.poll(time).not.toBe(before);
    // Stroking it still sends up hearts.
    await dog.click();
    await expect(dog.locator(".sitting-dog-hearts img").first()).toBeAttached();
  }
});

test("the ball can be thrown, and comes back", async ({ page }) => {
  await page.goto(path);
  const ball = page.getByRole("button", { name: "Throw the ball" });
  await expect(ball).toBeVisible();
  // The dog moves once the page's script runs; before that nothing is thrown.
  await expect(
    page.locator(".gf-hero .sitting-dog-loop[data-playing]"),
  ).toBeVisible();
  const lift = () =>
    ball.evaluate(
      (element) => new DOMMatrix(getComputedStyle(element).transform).f,
    );
  await ball.focus();
  await page.keyboard.press("Enter");
  await expect.poll(lift, { intervals: [30] }).toBeLessThan(-40);
  await expect
    .poll(
      () =>
        ball.evaluate((element) =>
          Math.abs(new DOMMatrix(getComputedStyle(element).transform).e),
        ),
      { timeout: 20_000 },
    )
    .toBeLessThan(1);
});

test("with reduced motion nothing moves and nothing is missing", async ({
  browser,
}, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "once is enough");
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(path);
  await expect(
    page.getByRole("button", { name: "Throw the ball" }),
  ).toHaveCount(0);
  await expect(page.locator(".sitting-dog img")).toHaveCount(2);
  await expect(page.locator(".sitting-dog-loop[data-playing]")).toHaveCount(0);
  // The road stays where it is until a place is chosen.
  const road = page.locator("#road");
  await road.locator(".gf-road-view").scrollIntoViewIfNeeded();
  await page.waitForTimeout(5200);
  await expect(road.getByRole("tabpanel")).toContainText("Backyard");
  await road.getByRole("tab", { name: "Woodland" }).click();
  await expect(road.getByRole("tabpanel")).toContainText("tall trees");
  // No clip plays.
  await page.locator("#play").scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  expect(
    await page.evaluate(() =>
      [...document.querySelectorAll("video")].every((video) => video.paused),
    ),
  ).toBe(true);
  await context.close();
});

test("only nearby footage is downloaded", async ({ page }) => {
  test.skip(isMobile(page), "once is enough");
  const clips = new Set<string>();
  page.on("request", (request) => {
    const name = new URL(request.url()).pathname;
    if (/\.(webm|mp4)$/.test(name)) clips.add(name);
  });
  await page.goto(path);
  await page.waitForTimeout(1500);
  // The dog in the hero, in one format, and none of the footage below.
  expect([...clips].join()).toMatch(/^[^,]*\/golden-retriever[^,/]*$/);
});
