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
  await page
    .getByRole("navigation", { name: "Mobile" })
    .getByRole("link", { name: PAGES_LIVE.gallery ? "Projects" : "Certs" })
    .click();
  await expect
    .poll(() => page.evaluate(() => location.hash))
    .toBe(`#${target}`);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(1500);
  const y = await settledTop(page, target);
  expect(y).toBeGreaterThanOrEqual(56);
  expect(y).toBeLessThanOrEqual(76);
  await page.waitForTimeout(700); // a late focus-return scroll would show up here
  const again = await settledTop(page, target);
  expect(again).toBeGreaterThanOrEqual(56);
  expect(again).toBeLessThanOrEqual(76);
});
