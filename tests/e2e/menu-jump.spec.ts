import { expect, test } from "@playwright/test";
import { settledTop, TALL } from "./helpers/settle";
import { PAGES_LIVE } from "../../src/components/SiteNav/navItems";

test.use({ viewport: { width: 390, height: 844 } });

// There is no #projects section while the gallery is on hold.
const target = PAGES_LIVE.gallery ? "projects" : "certifications";

test("picking a link scrolls to the section and stays there", async ({
  page,
}) => {
  await page.goto("/");
  await page.addStyleTag({ content: TALL });
  await page.getByRole("button", { name: "Open menu" }).click();
  const dialog = page.getByRole("dialog");
  await dialog
    .getByRole("link", { name: new RegExp(target.toUpperCase()) })
    .click();
  await expect(dialog).toBeHidden();
  await expect
    .poll(() => page.evaluate(() => location.hash))
    .toBe(`#${target}`);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(1500);
  const y = await settledTop(page, target);
  expect(y).toBeGreaterThanOrEqual(0);
  expect(y).toBeLessThanOrEqual(20);
  await page.waitForTimeout(700); // a late focus-return scroll would show up here
  const again = await settledTop(page, target);
  expect(again).toBeGreaterThanOrEqual(0);
  expect(again).toBeLessThanOrEqual(20);
});
test("Escape closes the menu and returns focus to the button", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
});
test("the close button works", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Close menu" })
    .click();
  await expect(page.getByRole("dialog")).toBeHidden();
});
