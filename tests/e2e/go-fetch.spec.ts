import { expect, test } from "@playwright/test";
import { isMobile, watchErrors } from "./support/page.ts";

const path = "/go-fetch/";

test("tells the whole game, honestly", async ({ page }) => {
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
  await expect(page.locator(".gf-badges li")).toHaveCount(19);
  await expect(page.locator("#get")).toContainText(
    "There is no store page yet",
  );
  await expect(page.locator("#achievements")).toContainText(
    "Steam achievements and Steam Cloud saves are planned",
  );
  await expect(
    page.getByRole("link", { name: /steam|wishlist|buy|google play|huawei/i }),
  ).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText(
    /anzu|\biOS\b|App Store|brickhold|fourward|—/i,
  );
  expect(errors).toEqual([]);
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
  await expect(dogs.locator(".live-dog")).toBeVisible();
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

test("the road changes as you scroll it, from the yard to the festival", async ({
  page,
}) => {
  await page.goto(path);
  const signs = page.locator(".gf-road-signs > li");
  const distance = page.locator(".gf-road-distance");
  await expect(signs).toHaveCount(8);
  const read = async () =>
    Number((await distance.textContent())!.replace(/\D/g, ""));
  const go = (index: number) =>
    signs
      .nth(index)
      .evaluate((sign) =>
        window.scrollTo(
          0,
          sign.getBoundingClientRect().top + window.scrollY - 200,
        ),
      );
  await go(0);
  await expect(signs.nth(0)).toHaveAttribute("data-on");
  await expect.poll(read).toBeLessThan(40);
  await go(4);
  await expect(signs.nth(4)).toHaveAttribute("data-on");
  await expect.poll(read).toBeGreaterThan(650);
  await go(7);
  await expect(signs.nth(7)).toHaveAttribute("data-on");
  await expect.poll(read).toBeGreaterThan(2200);
});

test("buying upgrades throws the ball further", async ({ page }) => {
  await page.goto(path);
  const board = page.locator("#upgrades");
  const status = board.getByRole("status");
  await expect(status).toContainText("115");
  const last = board.getByRole("button", { name: "Super Launcher" });
  await last.click();
  await expect(last).toHaveAttribute("aria-pressed", "true");
  await expect(status).toContainText("3,400");
  // Pressing the newest one again puts it back.
  await last.click();
  await expect(last).toHaveAttribute("aria-pressed", "false");
  await expect(status).toContainText("1,750");
});

test("a dog changes its clothes", async ({ page }) => {
  await page.goto(path);
  const corgi = page.locator(".gf-pack button").nth(1);
  await expect(corgi).toContainText("Change clothes");
  await expect(corgi.locator("img")).toHaveAttribute("alt", /hero cape/);
  await corgi.click();
  await expect(corgi.locator("img")).toHaveAttribute("alt", /party hat/);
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
  const href = await page
    .getByRole("link", { name: /Download the press kit/ })
    .getAttribute("href");
  const response = await request.head(href!);
  expect(response.status()).toBe(200);
  expect(Number(response.headers()["content-length"])).toBeGreaterThan(
    1_000_000,
  );
});

test("the ball can be thrown, and comes back", async ({ page }) => {
  await page.goto(path);
  const ball = page.getByRole("button", { name: "Throw the ball" });
  await expect(ball).toBeVisible();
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
  // The road is a list with a picture for each place.
  await expect(page.locator(".gf-road-view")).toBeHidden();
  for (const picture of await page.locator(".gf-road-still").all())
    await expect(picture).toBeVisible();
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
  expect([...clips]).toEqual([]);
});
