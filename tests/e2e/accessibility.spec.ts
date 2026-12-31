import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Automated accessibility checks (WCAG 2.2 A and AA rules) on every page.
// They catch a share of problems, not all: keyboard and screen reader use is
// covered by site.spec.ts and by hand.
for (const [name, path] of [
  ["home", "/"],
  ["Once Upon a Doodle", "/once-upon-a-doodle/"],
  ["Go Fetch!", "/go-fetch/"],
  ["privacy", "/privacy/"],
  ["not found", "/404.html"],
] as const) {
  test(`the ${name} page passes axe`, async ({ page }) => {
    await page.goto(path);
    // Past every entrance, so that everything has arrived, and back.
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
    const problems = results.violations.map(
      (violation) =>
        `${violation.id} (${violation.impact}): ${violation.nodes
          .slice(0, 3)
          .map((node) => node.target.join(" "))
          .join(" | ")}`,
    );
    expect(problems).toEqual([]);
  });
}
