import { expect, test, type Page } from "@playwright/test";

const game = "/once-upon-a-doodle/";

/**
 * Collects console errors, uncaught exceptions and failed requests (as
 * "404 /path"), so a test can insist there are none.
 */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (message) => {
    // Failed requests are reported below, with their address.
    if (
      message.type() === "error" &&
      !message.text().startsWith("Failed to load resource")
    )
      errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400)
      errors.push(`${response.status()} ${new URL(response.url()).pathname}`);
  });
  return errors;
}

const isMobile = (page: Page) => (page.viewportSize()?.width ?? 0) < 992;

test.describe("pages", () => {
  test("the studio home page introduces Once Upon a Doodle", async ({
    page,
  }) => {
    const errors = watchErrors(page);
    await page.goto("/");
    await expect(page).toHaveTitle(
      /^Broken Robot Studios \| .*Once Upon a Doodle/,
    );
    await expect(
      page.getByRole("heading", { level: 1, name: "Once Upon a Doodle" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Open the storybook" }).first(),
    ).toBeVisible();
    await expect(page.locator("#contact")).toContainText(
      "hello@brokenrobotstudio.co.za",
    );
    await expect(page.locator("body")).not.toContainText(
      /brickhold|fourward|coming soon/i,
    );
    expect(errors).toEqual([]);
  });

  test("the game page has every section, and no store button", async ({
    page,
  }) => {
    const errors = watchErrors(page);
    await page.goto(game);
    await expect(page).toHaveTitle(/^Once Upon a Doodle/);
    for (const id of [
      "story",
      "books",
      "how",
      "drawings",
      "doodle",
      "endings",
      "gallery",
      "get",
      "press",
      "contact",
    ])
      await expect(page.locator(`#${id}`), id).toBeAttached();
    await expect(
      page.getByRole("link", { name: /steam|wishlist|buy/i }),
    ).toHaveCount(0);
    await expect(page.locator("#get")).toContainText("no store page yet");
    await expect(page.locator("body")).not.toContainText(/brickhold|fourward/i);
    expect(errors).toEqual([]);
  });

  test("the prerendered HTML already holds the page", async ({ request }) => {
    const html = await (await request.get(game)).text();
    expect(html).toContain('data-path="once-upon-a-doodle/"');
    expect(html).toContain("storybooks on the shelf.");
    expect(html).toContain("Draw something else,");
    expect(html).toContain('<html lang="en-ZA" data-game="once-upon-a-doodle"');
  });

  test("a missing page says so, with a 404 status", async ({ page }) => {
    const errors = watchErrors(page);
    const response = await page.goto("/no-such-page/");
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: "This page has wandered off." }),
    ).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex",
    );
    await page.getByRole("link", { name: "Open Once Upon a Doodle" }).click();
    await expect(page).toHaveURL(game);
    await expect(
      page.getByRole("heading", { name: "Nine storybooks on the shelf." }),
    ).toBeVisible();
    expect(errors).toEqual(["404 /no-such-page/"]);
  });
});

test.describe("moving around", () => {
  test("opening the storybook turns the page into the game", async ({
    page,
  }) => {
    await page.goto("/");
    await page
      .getByRole("link", { name: "Open the storybook" })
      .first()
      .click();
    await expect(page.locator(".page-turn")).toBeVisible();
    await expect(page).toHaveURL(game);
    await expect(page.locator(".transition-layer")).toHaveCount(0);
    await expect(page).toHaveTitle(/^Once Upon a Doodle/);
    await expect(page.locator("#main")).toBeFocused();
    await page.goBack();
    await expect(page).toHaveURL("/");
    await expect(page).toHaveTitle(/^Broken Robot Studios/);
  });

  test("a section link from home lands on that section of the game page", async ({
    page,
  }) => {
    await page.goto("/");
    if (isMobile(page))
      await page.getByRole("button", { name: "Menu", exact: true }).click();
    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "Storybooks" })
      .click();
    await expect(page).toHaveURL(`${game}#books`);
    await expect(page.locator(".transition-layer")).toHaveCount(0);
    await expect(page.locator("#books")).toBeFocused();
    const top = await page
      .locator("#books")
      .evaluate((section) => section.getBoundingClientRect().top);
    expect(Math.abs(top - 80)).toBeLessThan(4);
  });

  test("an address with a #section opens at that section", async ({ page }) => {
    await page.goto(`${game}#doodle`);
    await expect(page.locator("#doodle")).toBeFocused();
    const top = await page
      .locator("#doodle")
      .evaluate((section) => section.getBoundingClientRect().top);
    expect(Math.abs(top - 80)).toBeLessThan(4);
  });

  test("the menu opens and closes on small screens", async ({ page }) => {
    test.skip(!isMobile(page), "small screens only");
    await page.goto(game);
    // Its name changes from "Menu" to "Close" as it opens.
    const toggle = page.locator(".studio-nav-toggle");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "Gallery" })
      .click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(page).toHaveURL(`${game}#gallery`);
  });
});

test.describe("things to try on the game page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(game);
  });

  test("the bookshelf moves with the arrow keys", async ({ page }) => {
    const books = page.locator(".shelf-book");
    await expect(books).toHaveCount(9);
    await books.first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(books.nth(1)).toBeFocused();
    await expect(books.nth(1)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".shelf-details-title")).toHaveText(
      "The Pirate Who Lost the Sea",
    );
    await page.keyboard.press("End");
    await expect(page.locator(".shelf-details-title")).toHaveText(
      "The Monster Under the Bed",
    );
  });

  test("a different drawing changes what Dad says", async ({ page }) => {
    await page.getByRole("radio", { name: "A banana" }).click();
    await expect(page.locator("#drawings")).toContainText(
      "A mighty banana. A weapon of potassium.",
    );
    await page.getByRole("radio", { name: "A pizza" }).click();
    await expect(page.locator("#drawings")).toContainText(
      "The blacksmith had stopped asking questions.",
    );
  });

  test("the sketchpad draws, undoes, saves and clears", async ({ page }) => {
    const canvas = page.locator(".sketch-canvas");
    const undo = page.getByRole("button", { name: "Undo", exact: true });
    await expect(undo).toBeDisabled();
    await canvas.evaluate((element) =>
      element.scrollIntoView({ block: "center" }),
    );
    const box = (await canvas.boundingBox())!;
    await page.mouse.move(box.x + 60, box.y + 60);
    await page.mouse.down();
    await page.mouse.move(box.x + 160, box.y + 120, { steps: 8 });
    await page.mouse.up();
    await expect(undo).toBeEnabled();
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Save picture" }).click(),
    ]);
    expect(download.suggestedFilename()).toBe("my-doodle.png");
    await undo.click();
    await expect(
      page.getByRole("button", { name: "Redo", exact: true }),
    ).toBeEnabled();
    // The keyboard can draw too.
    await canvas.focus();
    await page.keyboard.press("Space");
    for (let step = 0; step < 6; step++)
      await page.keyboard.press("Shift+ArrowRight");
    await page.keyboard.press("Space");
    await expect(undo).toBeEnabled();
  });

  test("the gallery opens a picture and gives focus back", async ({ page }) => {
    const third = page.locator(".gallery-item").nth(2);
    await third.click();
    const dialog = page.locator(".gallery-dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("3 of 12");
    await page.keyboard.press("ArrowRight");
    await expect(dialog).toContainText("4 of 12");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(third).toBeFocused();
  });

  test("the press kit is there to download", async ({ page, request }) => {
    const link = page.getByRole("link", { name: /Download the press kit/ });
    const href = await link.getAttribute("href");
    const response = await request.head(href!);
    expect(response.status()).toBe(200);
    expect(Number(response.headers()["content-length"])).toBeGreaterThan(
      1_000_000,
    );
  });
});

test.describe("motion", () => {
  test("reduced motion keeps the hero still and the page turn quiet", async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    await page.waitForTimeout(500);
    await expect(page.locator(".doodle-hero-media")).toHaveAttribute(
      "data-started",
      "false",
    );
    await page
      .getByRole("link", { name: "Open the storybook" })
      .first()
      .click();
    await expect(page).toHaveURL(game);
    await expect(page.locator(".transition-layer")).toHaveCount(0, {
      timeout: 2_000,
    });
    await context.close();
  });

  test("the pause button stops animation and is remembered", async ({
    page,
  }) => {
    await page.goto(game);
    await page
      .locator(".studio-footer")
      .getByRole("button", { name: /Pause animations/ })
      .click();
    await expect(page.locator("html")).toHaveAttribute(
      "data-motion-paused",
      "",
    );
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute(
      "data-motion-paused",
      "",
    );
    await expect(
      page
        .locator(".studio-footer")
        .getByRole("button", { name: /Play animations/ }),
    ).toBeVisible();
  });
});
