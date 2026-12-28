import { expect, test, type Page } from "@playwright/test";

// The headline and the three pill links in footer#contact must not overlap, and each pill must be
// a 44px tap target. With B2_FOOTER_BREAK=1 the old layout (pills pinned top right, beside the
// headline) is put back first, so these same assertions have to fail.

const viewports = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
] as const;

type Box = { x: number; y: number; width: number; height: number };

const intersects = (a: Box, b: Box) =>
  a.x < b.x + b.width &&
  b.x < a.x + a.width &&
  a.y < b.y + b.height &&
  b.y < a.y + a.height;

const BREAK_STYLE = "position:absolute;right:80px;top:60px;left:auto";

async function boxes(page: Page) {
  await page.goto("/");
  const footer = page.locator("footer#contact");
  await footer.scrollIntoViewIfNeeded();
  if (process.env.B2_FOOTER_BREAK === "1") {
    const email = footer.getByRole("link", { name: "Email me" });
    await email.evaluate((link, style) => {
      link.parentElement?.setAttribute("style", style);
    }, BREAK_STYLE);
  }
  const heading = footer.getByRole("heading", {
    name: "You made it to the end. Say hi.",
  });
  const names = ["Email me", "GitHub", "LinkedIn"];
  const locators = [
    heading,
    ...names.map((name) => footer.getByRole("link", { name })),
  ];
  const all: Box[] = [];
  for (const locator of locators) {
    const box = await locator.boundingBox();
    if (!box) throw new Error("footer element not rendered");
    all.push(box);
  }
  return all;
}

for (const viewport of viewports) {
  const label = `${viewport.width}x${viewport.height}`;
  test.describe(`footer header at ${label}`, () => {
    test.use({ viewport });

    test("headline and pills do not overlap", async ({ page }) => {
      const all = await boxes(page);
      for (let i = 0; i < all.length; i++) {
        for (let j = i + 1; j < all.length; j++) {
          expect(
            intersects(all[i] as Box, all[j] as Box),
            `boxes ${i} and ${j} overlap`,
          ).toBe(false);
        }
      }
    });

    test("each pill is at least 44px high", async ({ page }) => {
      const [heading, ...pills] = await boxes(page);
      // also require the pills row to sit below the heading
      for (const pill of pills) {
        expect(pill.height).toBeGreaterThanOrEqual(44);
        expect(pill.y).toBeGreaterThanOrEqual(
          (heading as Box).y + (heading as Box).height,
        );
      }
    });
  });
}
