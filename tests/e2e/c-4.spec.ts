import { expect, test } from "@playwright/test";
import { PAGES_LIVE } from "../../src/components/SiteNav/navItems";

test.skip(!PAGES_LIVE.gallery, "gallery on hold");

test("the pit pass links to the board and the h1 takes focus", async ({
  page,
}) => {
  await page.goto("/#projects");
  const stage = page.locator("[data-gallery-stage]");
  await stage.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(stage).toBeFocused();

  await page.keyboard.press("Enter");
  await page.getByRole("link", { name: "Open exploded view" }).click();
  await expect(page).toHaveURL(/\/projects\/mafia-night$/);
  await expect(page.locator("h1")).toBeFocused();
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`a mobile card opens its board (motion: ${reducedMotion})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.locator('a[href="/projects/jarvis"]').click();
    await expect(page).toHaveURL(/\/projects\/jarvis$/);
    await expect(page.locator("h1")).toBeFocused();
  });
}

test("the card links cannot be focused above 768px", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await expect(
    page.locator('[data-feature-list] a[href="/projects/jarvis"]'),
  ).toBeHidden();
});
