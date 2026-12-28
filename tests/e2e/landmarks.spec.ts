import { expect, test } from "@playwright/test";

// One main and one contentinfo, and the footer is not inside main.
// LANDMARK_BREAK=1 moves the footer into main first (the old structure), so these asserts must fail.
const VIEWPORTS = [
  { name: "desktop 1440x900", width: 1440, height: 900 },
  { name: "mobile 390x844", width: 390, height: 844 },
] as const;

for (const vp of VIEWPORTS) {
  test.describe(vp.name, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test("has one main, one contentinfo outside main, holding the closing heading", async ({
      page,
    }) => {
      await page.goto("/");
      if (process.env.LANDMARK_BREAK === "1") {
        await page.evaluate(() => {
          const footer = document.querySelector("footer#contact");
          const main = document.querySelector("main");
          if (footer && main) main.appendChild(footer);
        });
      }
      await expect(page.getByRole("main")).toHaveCount(1);
      await expect(page.getByRole("contentinfo")).toHaveCount(1);
      await expect(page.locator("main >> role=contentinfo")).toHaveCount(0);
      await expect(
        page
          .getByRole("contentinfo")
          .getByRole("heading", { name: "You made it to the end. Say hi." }),
      ).toHaveCount(1);
    });
  });
}
