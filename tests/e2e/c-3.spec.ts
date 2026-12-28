import { expect, test } from "@playwright/test";

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the Mafia Night layer names are readable", async ({ page }) => {
    const response = await page.goto("/projects/mafia-night");
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveText("Mafia Night, taken apart.");
    for (const name of ["Client connection", "Game engine", "Voice", "Vote"]) {
      await expect(
        page.getByRole("heading", { name, exact: true }),
      ).toBeVisible();
    }
    await expect(page.locator("body")).not.toContainText("TODO");
  });
});

test("no horizontal scroll at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects/mafia-night");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
