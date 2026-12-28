import { expect, test } from "@playwright/test";
import { expectNoSidewaysScroll } from "./helpers/noSidewaysScroll";

test("/lab/id-tag: noindex, one h1, no sideways scroll", async ({ page }) => {
  await expectNoSidewaysScroll(page, [390, 1100, 1440], "/lab/id-tag");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
});

test("the smash button swaps the headline", async ({ page }) => {
  await page.goto("/lab/id-tag");
  await page.getByRole("button", { name: /Smash it/ }).click();
  await expect(page.locator("h1")).toHaveAttribute(
    "aria-label",
    /production-ready/,
  );
});

test("reduced motion has no smash button", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/lab/id-tag");
  await expect(
    page.getByRole("button", { name: "Show the other line" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /Smash it/ })).toHaveCount(0);
});
