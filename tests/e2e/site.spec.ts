import { expect, test } from "@playwright/test";
import { expectSectionAtTop, isMobile, watchErrors } from "./support/page.ts";

const discord = "https://discord.gg/Djedac2bMb";

test.describe("the studio's home page", () => {
  test("shows the studio and both games, out now", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/");
    await expect(page).toHaveTitle("Broken Robot Studios");
    await expect(
      page.getByRole("heading", { level: 1, name: "Broken Robot Studios" }),
    ).toBeVisible();
    const cards = page.locator(".game-card");
    await expect(cards).toHaveCount(2);
    for (const [index, name] of ["Once Upon a Doodle", "Go Fetch!"].entries()) {
      const card = cards.nth(index);
      await expect(
        card.getByRole("heading", { level: 3, name }),
      ).toBeAttached();
      const light = card.locator(".status-light").first();
      await expect(light).toHaveText("In development");
      await expect(light).toHaveAttribute("data-lamp", "amber");
      await expect(card.locator(".platform-badge")).toHaveCount(3);
      // Badges only open something once there is a store page.
      await expect(card.locator("a.platform-badge[href]")).toHaveCount(0);
    }
    for (const id of ["games", "story", "community", "contact"])
      await expect(page.locator(`#${id}`), id).toBeAttached();
    await expect(page.locator("#story")).toContainText("South Africa");
    await expect(page.locator("#story")).toContainText("full-time career");
    expect(await page.locator(`a[href="${discord}"]`).count()).toBeGreaterThan(
      2,
    );
    // Only what has been announced.
    await expect(page.locator("body")).not.toContainText(
      /brickhold|fourward|\biOS\b|App Store/i,
    );
    expect(errors).toEqual([]);
  });

  test("says no more about waiting than the yellow light and where it comes to", async ({
    page,
  }) => {
    for (const path of [
      "/",
      "/once-upon-a-doodle/",
      "/go-fetch/",
      "/privacy/",
    ]) {
      await page.goto(path);
      expect(await page.locator("body").textContent(), path).not.toMatch(
        /being made|being explored|\bplanned\b|coming soon|release date|store page yet|isn’t out|when it’s out/i,
      );
    }
  });

  test("the robot's lights can be pressed, and it answers", async ({
    page,
  }) => {
    await page.goto("/");
    const says = page.locator(".home-robot-says");
    await expect(says).toContainText("pressing my lights");
    await page.getByRole("button", { name: "Press the green light" }).click();
    await expect(says).toContainText("Green means go!");
    await expect(
      page.locator('.home-robot-lamp[data-lamp="red"]'),
    ).not.toHaveAttribute("data-lit");
  });

  test("no page says a game can be had before it is out", async ({ page }) => {
    for (const path of ["go-fetch/", "once-upon-a-doodle/"]) {
      await page.goto(`./${path}`);
      const main = page.locator("main");
      await expect(
        main.getByRole("heading", { level: 2, name: /^Coming to PC/ }),
      ).toBeVisible();
      await expect(page.locator("#get")).toContainText("is coming to Steam");
      await expect(page.locator("body")).not.toContainText(
        /out now|get it for|is on steam/i,
      );
    }
  });

  test("the name, the line and the sign line up in any window", async ({
    page,
  }) => {
    for (const [width, height] of [
      [1346, 579],
      [1440, 900],
      [1024, 768],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto("./");
      const box = async (selector: string) => {
        const found = await page.locator(selector).boundingBox();
        if (!found) throw new Error(`${selector} is not on the page`);
        return { left: found.x, right: found.x + found.width };
      };
      const words = await box(".home-hero-words");
      const centre = (words.left + words.right) / 2;
      for (const part of [".home-hero-line", ".home-sign"]) {
        const { left, right } = await box(part);
        expect(Math.abs((left + right) / 2 - centre)).toBeLessThan(1);
      }
      // The letters end where the block does, give or take the empty edge.
      const [broken, robot] = [
        await box(".home-word-broken"),
        await box(".home-word-robot"),
      ];
      expect(Math.abs(broken.left - words.left)).toBeLessThan(6);
      expect(Math.abs(robot.right - words.right)).toBeLessThan(6);
    }
  });

  test("the robot sits by itself on the pavement", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator(".home-hero");
    await expect(hero.getByRole("img", { name: /retriever|dog/i })).toHaveCount(
      0,
    );
    const robot = (await hero.locator(".home-robot").boundingBox())!;
    const pavement = (await hero.locator(".home-kerb").boundingBox())!;
    // What it sits on is at 0.944 of its picture, and its feet are at the end.
    expect(robot.y + robot.height * 0.94).toBeGreaterThan(pavement.y);
    expect(robot.y + robot.height * 0.99).toBeLessThan(
      pavement.y + pavement.height,
    );
  });

  test("one sign leads to every game, however many there are", async ({
    page,
  }) => {
    await page.goto("/");
    const sign = page.locator(".home-hero").getByRole("link");
    await expect(sign).toHaveCount(1);
    await expect(sign).toBeInViewport();
    await sign.click();
    await expect(
      page.getByRole("heading", { name: "The games", exact: true }),
    ).toBeInViewport();
    await expect(page).toHaveURL("/#games");
  });

  test("they walk over the crossing as the page goes past", async ({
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
    expect(before).toHaveLength(2);
    before.forEach((x, i) =>
      expect(after[i]! - x).toBeGreaterThan(page.viewportSize()!.width * 0.1),
    );
  });

  test("the robot's lights take turns until one is pressed", async ({
    page,
  }) => {
    await page.goto("/");
    const lit = page.locator(".home-robot-lamp[data-lit]");
    await expect(lit).toHaveCount(1);
    await expect(lit).toHaveAttribute("data-lamp", "green");
    await expect(lit).toHaveAttribute("data-lamp", "amber", {
      timeout: 8_000,
    });
    // With motion off they are simply all on.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(lit).toHaveCount(3);
  });

  test("a card leads into its game, with that game's own way in", async ({
    page,
  }) => {
    const errors = watchErrors(page);
    await page.goto("/");
    await page.getByRole("link", { name: /^Meet the dogs/ }).click();
    await expect(page.locator(".gf-fetch")).toBeVisible();
    await expect(page).toHaveURL("/go-fetch/");
    await expect(page.locator(".transition-layer")).toHaveCount(0);
    await expect(page.locator("html")).toHaveAttribute("data-game", "go-fetch");
    await expect(page).toHaveTitle(/^Go Fetch!/);
    await expect(page.locator("#main")).toBeFocused();
    await page.goBack();
    await expect(page.locator(".transition-layer")).toHaveCount(0);
    await expect(page.locator("html")).toHaveAttribute("data-game", "studio");
    await expect(page).toHaveTitle("Broken Robot Studios");
    expect(errors).toEqual([]);
  });

  test("the prerendered HTML already holds the page and its data", async ({
    request,
  }) => {
    const html = await (await request.get("/")).text();
    expect(html).toContain('data-path=""');
    expect(html).toContain('<html lang="en-ZA" data-game="studio"');
    expect(html).toContain("The story behind the studio");
    const data = await (await request.get("/games.json")).json();
    expect(data.games.map((game: { id: string }) => game.id)).toEqual([
      "once-upon-a-doodle",
      "go-fetch",
    ]);
    expect(JSON.stringify(data)).not.toMatch(/brickhold|fourward/i);
  });
});

test.describe("old addresses", () => {
  // The home page used to be Once Upon a Doodle's own page.
  for (const id of [
    "books",
    "how",
    "drawings",
    "doodle",
    "endings",
    "gallery",
    "get",
    "press",
  ])
    test(`/#${id} goes on to Once Upon a Doodle`, async ({ page }) => {
      await page.goto(`/#${id}`);
      await expect(page).toHaveURL(`/once-upon-a-doodle/#${id}`);
      await expect(page.locator(`#${id}`)).toBeInViewport();
    });

  test("/#story is the studio's story", async ({ page }) => {
    await page.goto("/#story");
    await expect(page).toHaveURL("/#story");
    await expect(
      page.getByRole("heading", { name: "The story behind the studio" }),
    ).toBeInViewport();
    await expectSectionAtTop(page, "story");
  });

  test("addresses without the last slash still open", async ({ page }) => {
    for (const path of ["/go-fetch", "/once-upon-a-doodle", "/privacy"]) {
      await page.goto(path);
      await expect(page.locator("h1")).toBeAttached();
      await expect(page.locator(".not-found")).toHaveCount(0);
    }
  });
});

test.describe("moving between games", () => {
  test("the games menu goes from one game to the other", async ({ page }) => {
    await page.goto("/once-upon-a-doodle/");
    if (isMobile(page))
      await page.getByRole("button", { name: "Menu", exact: true }).click();
    const list = page.locator(".game-switcher-list");
    await expect(list).toBeHidden();
    const toggle = page.locator(".game-switcher-toggle");
    await toggle.click();
    await expect(list).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(list).toBeHidden();
    await toggle.click();
    await list.getByRole("link", { name: /Go Fetch!/ }).click();
    await expect(page).toHaveURL("/go-fetch/");
    await expect(page.locator(".transition-layer")).toHaveCount(0);
    await expect(
      page.getByRole("heading", { level: 1, name: "Go Fetch!" }),
    ).toBeVisible();
  });

  test("a game's page leads back to the studio's story", async ({ page }) => {
    await page.goto("/go-fetch/");
    await page.getByRole("link", { name: "Read the studio’s story" }).click();
    await expect(page).toHaveURL("/#story");
    await expect(page.locator(".transition-layer")).toHaveCount(0);
    await expectSectionAtTop(page, "story");
  });

  test("every internal link leads somewhere", async ({ page, request }) => {
    for (const path of [
      "/",
      "/once-upon-a-doodle/",
      "/go-fetch/",
      "/privacy/",
    ]) {
      await page.goto(path);
      const links = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLAnchorElement>("a[href]")]
          .map((link) => new URL(link.href))
          .filter((url) => url.origin === location.origin)
          .map((url) => ({ page: url.pathname, id: url.hash.slice(1) })),
      );
      expect(links.length).toBeGreaterThan(5);
      const seen = new Map<string, string>();
      for (const link of links) {
        if (!seen.has(link.page)) {
          const response = await request.get(link.page);
          expect(response.status(), link.page).toBe(200);
          seen.set(
            link.page,
            /\/$/.test(link.page) ? await response.text() : "",
          );
        }
        if (link.id)
          expect(
            seen.get(link.page),
            `${path} links to ${link.page}#${link.id}`,
          ).toContain(`id="${link.id}"`);
      }
    }
  });
});

test("the privacy page says what is kept, and nothing is", async ({
  page,
  context,
}) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Footer" })
    .getByRole("link", { name: "Privacy" })
    .click();
  await expect(page).toHaveURL("/privacy/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Privacy, in plain words" }),
  ).toBeVisible();
  await expect(page.locator(".privacy")).toContainText("Go Fetch!");
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
  expect(errors).toEqual([]);
});

test("a game that is not released is not here", async ({ page, request }) => {
  expect((await request.get("/haikona/")).status()).toBe(404);
  for (const path of ["/", "/privacy/", "/go-fetch/", "/games.json"]) {
    const response = await request.get(path);
    expect(await response.text(), path).not.toMatch(/haikona/i);
  }
  await page.goto("/");
  await expect(page.locator(".game-card")).toHaveCount(2);
});

test("nothing is loaded from other websites", async ({ page }) => {
  const others: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (/^http/.test(url.protocol) && url.hostname !== "127.0.0.1")
      others.push(url.href);
  });
  for (const path of ["/", "/once-upon-a-doodle/", "/go-fetch/"]) {
    await page.goto(path);
    await page.waitForLoadState("load");
  }
  expect(others).toEqual([]);
});

test.describe("on every screen", () => {
  for (const width of [320, 600, 820, 1024, 1920])
    test(`nothing sticks out sideways at ${width} px`, async ({ page }) => {
      test.skip(isMobile(page), "once is enough");
      await page.setViewportSize({ width, height: 900 });
      for (const path of [
        "/",
        "/once-upon-a-doodle/",
        "/go-fetch/",
        "/privacy/",
        "/404.html",
      ]) {
        await page.goto(path);
        expect(
          await page.evaluate(
            () =>
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth,
          ),
          path,
        ).toBe(0);
      }
    });
});
