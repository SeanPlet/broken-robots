import { expect, type Page } from "@playwright/test";

/**
 * Collects console errors, uncaught exceptions and failed requests (as
 * "404 /path"), so a test can insist there are none.
 */
export function watchErrors(page: Page) {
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

export const isMobile = (page: Page) => (page.viewportSize()?.width ?? 0) < 992;

/** Waits for the page's own fonts, before anything is measured. */
export const fontsLoaded = (page: Page) =>
  page.evaluate(async () => {
    await document.fonts.ready;
  });

/** Where a section's top sits in the window: just below the navigation. */
export async function expectSectionAtTop(page: Page, id: string) {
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
