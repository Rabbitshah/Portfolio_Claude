import { expect, test } from "@playwright/test";

const ALL = [360, 390, 768, 1024, 1099, 1100, 1280, 1440];
const DESKTOP = [1100, 1280, 1440];
const MOBILE = [360, 390, 768, 1024, 1099];

for (const w of ALL) {
  test(`no sideways scroll at ${w}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 800 });
    await page.goto("/");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  });
}
for (const w of DESKTOP) {
  test(`desktop bar fits and does not wrap at ${w}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 800 });
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Primary" });
    await expect(nav).toBeVisible();
    await expect(page.getByRole("button", { name: "Open menu" })).toBeHidden();
    const boxes = await nav.locator("a, button").evaluateAll((els) =>
      els.map((e) => {
        const r = e.getBoundingClientRect();
        return {
          l: r.left,
          r: r.right,
          h: r.height,
          t: (e.textContent || e.getAttribute("aria-label") || "").trim(),
        };
      }),
    );
    expect(boxes.length).toBeGreaterThanOrEqual(9);
    for (const b of boxes) {
      expect(b.l, b.t).toBeGreaterThanOrEqual(0);
      expect(b.r, b.t).toBeLessThanOrEqual(w);
      expect(b.h, b.t).toBeLessThanOrEqual(52);
    }
    const bar = await nav.boundingBox();
    expect(Math.round(bar!.height)).toBe(76);
  });
}
for (const w of MOBILE) {
  test(`mobile bar has 20px side padding at ${w}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 800 });
    await page.goto("/");
    await expect(
      page.getByRole("navigation", { name: "Primary" }),
    ).toBeHidden();
    const logo = await page
      .getByRole("link", { name: "Maanav Shah, home" })
      .first()
      .boundingBox();
    const menu = await page
      .getByRole("button", { name: "Open menu" })
      .boundingBox();
    expect(Math.abs(logo!.x - 20)).toBeLessThanOrEqual(1);
    expect(Math.abs(menu!.x + menu!.width - (w - 20))).toBeLessThanOrEqual(1);
    expect(logo!.y).toBeGreaterThanOrEqual(19);
  });
}
