import { expect, test } from "@playwright/test";

for (const width of [390, 1100, 1440]) {
  test(`/research at ${width}px: one h1, no sideways scroll`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/research");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText(
      "A car that learns the track on its own",
    );
    const scroll = await page.evaluate(
      () => document.documentElement.scrollWidth,
    );
    expect(scroll).toBeLessThanOrEqual(width);
  });
}

test("the RESEARCH link is current and the slider works by keyboard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/research");
  await expect(page.getByRole("link", { name: "RESEARCH" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  const slider = page.getByLabel("Replay generations");
  await slider.focus();
  await page.keyboard.press("Home");
  await expect(slider).toHaveValue("1");
});
