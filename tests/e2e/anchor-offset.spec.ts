import { expect, test, type Page } from "@playwright/test";
import { settledTop, TALL } from "./helpers/settle";
import { PAGES_LIVE } from "../../src/components/SiteNav/navItems";

// One offset mechanism: desktop (1100px and up) lands a section right under the 76px sticky bar,
// below 1100px the bar is not sticky, so a section lands at the top of the screen.
const DESKTOP_MIN = 56;
const DESKTOP_MAX = 96;

// The only way a test opens the page. ANCHOR_BREAK=1 removes the Hero's two links,
// so the Hero tests must fail while the About tests still pass.
async function openHome(page: Page) {
  await page.goto("/");
  await page.addStyleTag({ content: TALL });
  if (process.env.ANCHOR_BREAK === "1") {
    await page.evaluate(() => {
      const names = ["See projects", "Say hi"];
      document.querySelectorAll(".hero-snap a").forEach((a) => {
        const text = (a.textContent ?? "").replace("→", "").trim();
        if (names.includes(text)) a.remove();
      });
    });
  }
}

test.describe("desktop 1440x900", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("nav link PROJECTS lands under the bar", async ({ page }) => {
    test.skip(!PAGES_LIVE.gallery, "gallery on hold");
    await openHome(page);
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: "PROJECTS" })
      .click();
    const y = await settledTop(page, "projects");
    expect(y).toBeGreaterThanOrEqual(DESKTOP_MIN);
    expect(y).toBeLessThanOrEqual(DESKTOP_MAX);
  });
  test("hero button Say hi lands under the bar", async ({ page }) => {
    await openHome(page);
    await page
      .locator(".hero-snap")
      .getByRole("link", { name: "Say hi", exact: true })
      .click();
    const y = await settledTop(page, "contact");
    expect(y).toBeGreaterThanOrEqual(DESKTOP_MIN);
    expect(y).toBeLessThanOrEqual(DESKTOP_MAX);
  });
  test("about button See projects lands under the bar", async ({ page }) => {
    test.skip(!PAGES_LIVE.gallery, "gallery on hold");
    await openHome(page);
    await page
      .locator("#about")
      .getByRole("link", { name: "See projects", exact: true })
      .click();
    const y = await settledTop(page, "projects");
    expect(y).toBeGreaterThanOrEqual(DESKTOP_MIN);
    expect(y).toBeLessThanOrEqual(DESKTOP_MAX);
  });
  test("about button Say hi lands under the bar", async ({ page }) => {
    await openHome(page);
    await page
      .locator("#about")
      .getByRole("link", { name: "Say hi", exact: true })
      .click();
    const y = await settledTop(page, "contact");
    expect(y).toBeGreaterThanOrEqual(DESKTOP_MIN);
    expect(y).toBeLessThanOrEqual(DESKTOP_MAX);
  });
});

test.describe("mobile 390x844", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("mobile menu link lands at the top of the screen", async ({ page }) => {
    await openHome(page);
    await page.getByRole("button", { name: "Open menu" }).click();
    await page
      .getByRole("dialog")
      .getByRole("link", { name: /CERTIFICATIONS/ })
      .click();
    await expect(page.getByRole("dialog")).toBeHidden();
    const y = await settledTop(page, "certifications");
    expect(y).toBeGreaterThanOrEqual(0);
    expect(y).toBeLessThanOrEqual(20);
  });
  test("hero button Say hi lands at the top of the screen", async ({
    page,
  }) => {
    await openHome(page);
    await page
      .locator(".hero-snap")
      .getByRole("link", { name: "Say hi", exact: true })
      .click();
    const y = await settledTop(page, "contact");
    expect(y).toBeGreaterThanOrEqual(0);
    expect(y).toBeLessThanOrEqual(20);
  });
  test("about button Say hi lands at the top of the screen", async ({
    page,
  }) => {
    await openHome(page);
    await page
      .locator("#about")
      .getByRole("link", { name: "Say hi", exact: true })
      .click();
    const y = await settledTop(page, "contact");
    expect(y).toBeGreaterThanOrEqual(0);
    expect(y).toBeLessThanOrEqual(20);
  });
  test("about button See projects lands at the top of the screen", async ({
    page,
  }) => {
    test.skip(!PAGES_LIVE.gallery, "gallery on hold");
    await openHome(page);
    await page
      .locator("#about")
      .getByRole("link", { name: "See projects", exact: true })
      .click();
    const y = await settledTop(page, "projects");
    expect(y).toBeGreaterThanOrEqual(0);
    expect(y).toBeLessThanOrEqual(20);
  });
});
