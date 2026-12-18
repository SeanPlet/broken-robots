import { expect, test, type Page } from "@playwright/test";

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

/** Waits for the page's own fonts, before anything is measured. */
const fontsLoaded = (page: Page) =>
  page.evaluate(async () => {
    await document.fonts.ready;
  });

/** Where a section's top sits in the window: just below the navigation. */
async function expectSectionAtTop(page: Page, id: string) {
  await expect
    .poll(() =>
      page
        .locator(`#${id}`)
        .evaluate((section) => Math.round(section.getBoundingClientRect().top)),
    )
    .toBeGreaterThanOrEqual(76);
  await expect
    .poll(() =>
      page
        .locator(`#${id}`)
        .evaluate((section) => Math.round(section.getBoundingClientRect().top)),
    )
    .toBeLessThanOrEqual(84);
}

test.describe("the page", () => {
  test("is one page: the studio presents Once Upon a Doodle, top to bottom", async ({
    page,
  }) => {
    const errors = watchErrors(page);
    await page.goto("/");
    await expect(page).toHaveTitle("Broken Robot Studios");
    await expect(
      page.getByRole("heading", { level: 1, name: "Once Upon a Doodle" }),
    ).toBeVisible();
    await expect(page.getByText("Broken Robot Studios presents")).toBeVisible();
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
    await expect(page.locator("#contact")).toContainText(
      "hello@brokenrobotstudio.co.za",
    );
    await expect(
      page.getByRole("link", { name: /steam|wishlist|buy/i }),
    ).toHaveCount(0);
    await expect(page.locator("#get")).toContainText("no store page yet");
    await expect(page.locator("body")).not.toContainText(
      /brickhold|fourward|coming soon/i,
    );
    expect(errors).toEqual([]);
  });

  test("lists the game's languages, each by its flag and in its own words", async ({
    page,
  }) => {
    await page.goto("/");
    const languages = page.locator(".get-languages-list li");
    await expect(languages).toHaveCount(18);
    await expect(page.locator(".get-languages-count")).toHaveText("18");
    await expect(languages.first()).toHaveText("English");
    await expect(languages.locator('[lang="ja"]')).toHaveText("日本語");
    await expect(languages.locator('[lang="ar"][dir="rtl"]')).toHaveText(
      "العربية",
    );
    // English names for anyone who can't read the others, by ear.
    await expect(languages.nth(1)).toContainText("Simplified Chinese");
    await languages.first().scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        page
          .locator(".get-flag img")
          .evaluateAll(
            (flags) =>
              flags.filter((flag) => (flag as HTMLImageElement).naturalWidth)
                .length,
          ),
      )
      .toBe(18);
    await expect(page.locator(".press-facts")).toContainText(
      "18: English, Simplified Chinese, Traditional Chinese, Spanish (Spain)",
    );
  });

  test("the prerendered HTML already holds the whole page", async ({
    request,
  }) => {
    const html = await (await request.get("/")).text();
    expect(html).toContain('data-path=""');
    expect(html).toContain("storybooks on the shelf.");
    expect(html).toContain("Draw something else,");
    expect(html).toContain("Say hello");
    expect(html).toContain('<html lang="en-ZA" data-game="once-upon-a-doodle"');
  });

  test("there is no second page for the game", async ({ request }) => {
    expect((await request.get("/once-upon-a-doodle/")).status()).toBe(404);
  });

  test("a missing page says so, and turns the page back to the storybook", async ({
    page,
  }) => {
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
    await page
      .getByRole("link", { name: "Back to Once Upon a Doodle" })
      .click();
    await expect(page.locator(".page-turn")).toBeVisible();
    await expect(page).toHaveURL("/");
    await expect(page.locator(".transition-layer")).toHaveCount(0);
    await expect(page).toHaveTitle(/^Broken Robot Studios/);
    await expect(page.locator("#main")).toBeFocused();
    await expect(
      page.getByRole("heading", { name: "Nine storybooks on the shelf." }),
    ).toBeAttached();
    expect(errors).toEqual(["404 /no-such-page/"]);
  });
});

test.describe("moving around", () => {
  test("the navigation scrolls to a section on the same page", async ({
    page,
  }) => {
    await page.goto("/");
    if (isMobile(page))
      await page.getByRole("button", { name: "Menu", exact: true }).click();
    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "Storybooks" })
      .click();
    await expect(page).toHaveURL("/#books");
    // Same page: no transition plays.
    await expect(page.locator(".transition-layer")).toHaveCount(0);
    await expect(page.locator("#books")).toBeFocused();
    await expectSectionAtTop(page, "books");
  });

  test("the hero's buttons scroll down the page", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Try a doodle" }).first().click();
    await expect(page).toHaveURL("/#doodle");
    await expectSectionAtTop(page, "doodle");
  });

  test("an address with a #section opens at that section", async ({ page }) => {
    await page.goto("/#doodle");
    await expect(page.locator("#doodle")).toBeFocused();
    await expectSectionAtTop(page, "doodle");
  });

  test("the menu opens and closes on small screens", async ({ page }) => {
    test.skip(!isMobile(page), "small screens only");
    await page.goto("/");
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
    await expect(page).toHaveURL("/#gallery");
  });
});

test.describe("things to try", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("the bookshelf moves with the arrow keys, and nothing jumps", async ({
    page,
  }) => {
    const books = page.locator(".shelf-book");
    const title = page.locator(
      '.shelf-details .shelf-entry[data-shown="true"] h3',
    );
    // Where the panel's rows sit, measured from the section's heading.
    const layout = () =>
      page.evaluate(() => {
        const top = (selector: string) =>
          Math.round(
            document.querySelector(selector)!.getBoundingClientRect().top,
          );
        const panel = document.querySelector(".shelf-details")!;
        return {
          panel: top(".shelf-details") - top("#books-heading"),
          height: Math.round(panel.getBoundingClientRect().height),
          length:
            top('.shelf-entry[data-shown="true"] .shelf-details-length') -
            top(".shelf-details"),
        };
      });
    await expect(books).toHaveCount(9);
    await expect(title).toHaveText("The Knight and the Green Dragon");
    await fontsLoaded(page);
    const before = await layout();
    await books.first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(books.nth(1)).toBeFocused();
    await expect(books.nth(1)).toHaveAttribute("aria-pressed", "true");
    await expect(title).toHaveText("The Pirate Who Lost the Sea");
    expect(await layout()).toEqual(before);
    await page.keyboard.press("End");
    await expect(title).toHaveText("The Monster Under the Bed");
    expect(await layout()).toEqual(before);
  });

  test("a night's steps turn without moving the buttons", async ({ page }) => {
    const next = page.getByRole("button", { name: "Next step" });
    const title = page.locator('.how-words[data-shown="true"] .how-title');
    // The buttons' row (a button lifts a little under the pointer).
    const where = () =>
      page.locator(".how-turn").evaluate((turn) => {
        const own = turn.getBoundingClientRect();
        const pages = turn.closest(".how-pages")!.getBoundingClientRect();
        return [
          Math.round(own.top - pages.top),
          Math.round(own.left - pages.left),
        ];
      });
    await expect(title).toHaveText("Choose tonight’s story");
    await fontsLoaded(page);
    const before = await where();
    for (let step = 2; step <= 5; step++) {
      await next.click();
      await expect(page.locator(".how-count")).toHaveText(`Step ${step} of 5`);
      expect(await where()).toEqual(before);
    }
    await expect(title).toHaveText("Keep the storybook");
  });

  test("a different drawing changes what Dad says, and nothing jumps", async ({
    page,
  }) => {
    const choices = page
      .getByRole("radiogroup", { name: "What was drawn" })
      .getByRole("radio");
    const said = page.locator('#drawings .compare-said[data-shown="true"]');
    const height = () =>
      page
        .locator(".compare")
        .evaluate((element) =>
          Math.round(element.getBoundingClientRect().height),
        );
    // The page as Dad first reads it comes first, and is where it starts.
    await expect(choices).toHaveCount(4);
    await expect(choices.first()).toHaveAccessibleName("Nothing yet");
    await expect(choices.first()).toHaveAttribute("aria-checked", "true");
    await expect(said).toContainText(
      "The knight was armed with an enormous sword.",
    );
    await fontsLoaded(page);
    const before = await height();
    await page.getByRole("radio", { name: "A banana" }).click();
    await expect(said).toContainText("A mighty banana. A weapon of potassium.");
    await page.getByRole("radio", { name: "A pizza" }).click();
    await expect(said).toContainText(
      "The blacksmith had stopped asking questions.",
    );
    expect(await height()).toBe(before);
  });

  test("the bedtime film starts from anywhere on its poster", async ({
    page,
  }) => {
    const film = page.locator(".bedtime-film video");
    await expect(film).not.toHaveAttribute("controls");
    await page.getByRole("button", { name: "Watch one night" }).click();
    await expect(
      page.getByRole("button", { name: "Watch one night" }),
    ).toHaveCount(0);
    await expect(film).toHaveAttribute("controls");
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

  test("the sketchpad's paint fills a drawn shape, and undoes", async ({
    page,
  }) => {
    const canvas = page.locator(".sketch-canvas");
    // Where a point of the page is on the screen, with the page in view.
    const at = async (x: number, y: number) => {
      await canvas.evaluate((element) =>
        element.scrollIntoView({ block: "center" }),
      );
      const box = (await canvas.boundingBox())!;
      return [box.x + box.width * x, box.y + box.height * y] as const;
    };
    // How much of the middle of the page the paint covers.
    const painted = () =>
      canvas
        .locator("canvas")
        .first()
        .evaluate((element) => {
          const paint = element as HTMLCanvasElement;
          const { width, height } = paint;
          const middle = paint
            .getContext("2d")!
            .getImageData(
              width * 0.4,
              height * 0.4,
              width * 0.2,
              height * 0.2,
            ).data;
          let covered = 0;
          for (let index = 3; index < middle.length; index += 4)
            if (middle[index] > 0) covered++;
          return covered / (middle.length / 4);
        });

    // A closed square, in crayon.
    await page.mouse.move(...(await at(0.3, 0.3)));
    await page.mouse.down();
    for (const [x, y] of [
      [0.7, 0.3],
      [0.7, 0.7],
      [0.3, 0.7],
      [0.3, 0.3],
    ])
      await page.mouse.move(...(await at(x, y)), { steps: 12 });
    await page.mouse.up();
    // No mark is left in the middle of the page by a pointer.
    await expect(page.locator(".sketch-cursor")).toHaveCount(0);

    await page.getByRole("button", { name: "Paint", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Paint", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await page.mouse.click(...(await at(0.5, 0.5)));
    await expect.poll(painted).toBe(1);
    await page.getByRole("button", { name: "Undo", exact: true }).click();
    await expect.poll(painted).toBe(0);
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

test.describe("speech bubbles", () => {
  test("Dad's and the child's faces sit beside their own words", async ({
    page,
  }) => {
    await page.goto("/");
    // Every line on show: the bedtime talk, the chosen book, the drawing.
    const bubbles = await page.locator(".doodle-bubble:visible").all();
    const seen = new Set<string>();
    for (const bubble of bubbles) {
      const speaker = await bubble
        .locator(".doodle-bubble-speaker")
        .textContent();
      const face = bubble.locator(".doodle-bubble-face");
      await expect(face).toHaveAttribute("alt", "");
      await expect(face).toHaveAttribute(
        "src",
        speaker === "Dad" ? /dad-face/ : /child-face/,
      );
      await bubble.scrollIntoViewIfNeeded();
      // The picture the browser took (its width is in its name) is the size
      // it is drawn at, or a little bigger: never one shrunk a long way, which
      // blurs it. naturalWidth will not do: with srcset it is the drawn size.
      await expect
        .poll(() => face.evaluate((img: HTMLImageElement) => img.complete))
        .toBe(true);
      const { file, drawn } = await face.evaluate((img: HTMLImageElement) => ({
        file: Number(img.currentSrc.match(/-face-(\d+)-/)?.[1]),
        drawn: img.clientWidth * devicePixelRatio,
      }));
      expect(file / drawn).toBeGreaterThanOrEqual(1);
      expect(file / drawn).toBeLessThan(1.5);
      const words = (await bubble.boundingBox())!;
      const portrait = (await face.boundingBox())!;
      if (speaker === "Dad")
        expect(portrait.x + portrait.width).toBeLessThanOrEqual(words.x);
      else expect(portrait.x).toBeGreaterThanOrEqual(words.x + words.width);
      seen.add(speaker!);
    }
    expect([...seen].sort()).toEqual(["Child", "Dad"]);
  });
});

test.describe("writing to the studio", () => {
  const address = "hello@brokenrobotstudio.co.za";
  const clipboard = (page: Page) =>
    page.evaluate(() => navigator.clipboard.readText());

  // The email links are cancelled here, so a test never hands an address to
  // the computer it runs on; the page reacts to the click all the same.
  test.beforeEach(async ({ context, page }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await context.addInitScript(() => {
      window.addEventListener(
        "click",
        (event) => {
          if ((event.target as Element).closest?.('a[href^="mailto:"]'))
            event.preventDefault();
        },
        true,
      );
    });
    await page.goto("/");
  });

  test("both email buttons write to the studio, and copy the address when no email app opens", async ({
    page,
  }) => {
    const send = page.getByRole("link", { name: "Send an email" });
    const ask = page.getByRole("link", { name: "Ask to hear when it’s out" });
    await expect(send).toHaveAttribute("href", `mailto:${address}`);
    await expect(ask).toHaveAttribute(
      "href",
      new RegExp(`^mailto:${address.replace(/\./g, "\\.")}\\?subject=`),
    );
    for (const [link, note] of [
      [send, page.locator(".studio-contact-status")],
      [ask, page.locator(".get-note")],
    ] as const) {
      await page.evaluate(() => navigator.clipboard.writeText(""));
      await link.click();
      await expect(note).toHaveText("No email app? Address copied.");
      expect(await clipboard(page)).toBe(address);
    }
    await expect(page.locator(".studio-contact-actions button")).toHaveText(
      "Copied",
    );
  });

  test("an email app that opens is left to it", async ({ page }) => {
    await page.evaluate(() => navigator.clipboard.writeText("kept"));
    await page.getByRole("link", { name: "Send an email" }).click();
    // What the page sees when an email app opens: it loses the focus.
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    await page.waitForTimeout(1500);
    await expect(page.locator(".studio-contact-status")).toHaveText("");
    expect(await clipboard(page)).toBe("kept");
  });
});

/** A picture of what the hero's dust and sparks look like right now. */
const heroLife = (page: Page) =>
  page
    .locator(".doodle-hero canvas.room-life")
    .evaluate((canvas) => (canvas as HTMLCanvasElement).toDataURL());

test.describe("motion", () => {
  test("dust drifts and sparks rise in the hero", async ({ page }) => {
    await page.goto("/");
    const first = await heroLife(page);
    await expect.poll(() => heroLife(page)).not.toBe(first);
  });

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
    // Nothing drifts or rises.
    const first = await heroLife(page);
    await page.waitForTimeout(500);
    expect(await heroLife(page)).toBe(first);
    await page.goto("/no-such-page/");
    await page
      .getByRole("link", { name: "Back to Once Upon a Doodle" })
      .click();
    await expect(page).toHaveURL("/");
    await expect(page.locator(".transition-layer")).toHaveCount(0, {
      timeout: 2_000,
    });
    await context.close();
  });

  test("the footer's pause button stops animation and is remembered", async ({
    page,
  }) => {
    await page.goto("/");
    // The only pause control: the hero has none.
    await expect(
      page.getByRole("button", { name: /Pause animations/ }),
    ).toHaveCount(1);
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
