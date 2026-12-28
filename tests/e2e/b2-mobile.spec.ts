import { expect, test, type Page } from "@playwright/test";
import { PAGES_LIVE } from "../../src/components/SiteNav/navItems";

test.skip(!PAGES_LIVE.gallery, "gallery on hold");

// The mobile gallery at 390x844. B2_MOBILE_BREAK=wide adds a 600px wide block and
// B2_MOBILE_BREAK=extra clones a pit lane card, so these same tests have to fail.

test.use({ viewport: { width: 390, height: 844 } });

async function open(page: Page) {
  await page.goto("/");
  // Change the page only after it has settled, so hydration cannot undo the change.
  await page.waitForLoadState("networkidle");
  const projects = page.locator("#projects");
  if (process.env.B2_MOBILE_BREAK === "wide") {
    await projects.evaluate((section) => {
      const block = document.createElement("div");
      block.style.width = "600px";
      block.style.height = "10px";
      section.appendChild(block);
    });
  }
  if (process.env.B2_MOBILE_BREAK === "extra") {
    await projects
      .locator("[data-pit-card]")
      .first()
      .evaluate((card) => card.after(card.cloneNode(true)));
  }
  return projects;
}

test("there is no horizontal scroll", async ({ page }) => {
  await open(page);
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(390);
});

test("shows 3 featured cards, 8 pit cards and no road panels", async ({
  page,
}) => {
  const projects = await open(page);
  await expect(
    projects.locator("[data-feature-card]").filter({ visible: true }),
  ).toHaveCount(3);
  await expect(
    projects.locator("[data-pit-card]").filter({ visible: true }),
  ).toHaveCount(8);
  await expect(
    projects.locator("[data-panel]").filter({ visible: true }),
  ).toHaveCount(0);
});

test("every link in the gallery is at least 44px high", async ({ page }) => {
  const projects = await open(page);
  const links = await projects.locator("a").all();
  expect(links.length).toBeGreaterThan(0);
  for (const link of links) {
    const box = await link.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  }
});

test("shows the card numbers and the pit lane divider", async ({ page }) => {
  const projects = await open(page);
  for (const text of ["01 / 11", "11 / 11", "The pit lane · 8 more"]) {
    await expect(projects.getByText(text)).toBeVisible();
  }
});

test("shows no placeholder words", async ({ page }) => {
  const projects = await open(page);
  const text = await projects.textContent();
  expect(text).not.toContain("[screenshot pending]");
  expect(text).not.toContain("[TO");
});
