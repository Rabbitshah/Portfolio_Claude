import { expect, test } from "@playwright/test";

test("an unknown project slug is a 404", async ({ page }) => {
  const response = await page.goto("/projects/not-a-project");
  expect(response?.status()).toBe(404);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the layer names are readable", async ({ page }) => {
    const response = await page.goto("/projects/jarvis");
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveText("Jarvis, taken apart.");
    for (const name of ["Interfaces", "Local model", "Composer"]) {
      await expect(
        page.getByRole("heading", { name, exact: true }),
      ).toBeVisible();
    }
  });
});

test("no horizontal scroll at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects/jarvis");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
