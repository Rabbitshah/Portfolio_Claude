import { expect, test } from "@playwright/test";

test("fonts measured in the browser at 1440x900", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await page.evaluate(() => document.fonts.ready);

  const m = await page.evaluate(() => {
    const style = (el: Element | null) => {
      if (!el) return null;
      const s = getComputedStyle(el);
      return {
        family: s.fontFamily,
        weight: s.fontWeight,
        size: s.fontSize,
        spacing: s.letterSpacing,
      };
    };
    const link = document.querySelector('nav[aria-label="Primary"] a');
    const loaded = Array.from(document.fonts)
      .filter((f) => f.status === "loaded")
      .map((f) => f.family);
    return {
      h1: style(document.querySelector("h1")),
      link: style(link),
      loaded,
    };
  });

  expect(m.h1).not.toBeNull();
  expect(m.h1?.family).toContain("Syne");
  expect(m.h1?.weight).toBe("600");
  expect(m.h1?.size).toBe("60px");

  expect(m.link).not.toBeNull();
  expect(m.link?.family).toContain("JetBrains Mono");
  expect(m.link?.weight).toBe("500");
  expect(m.link?.size).toBe("14px");
  expect(m.link?.spacing).toBe("2.8px");

  for (const name of ["Syne", "JetBrains Mono"]) {
    expect(
      m.loaded.some((f) => f.includes(name)),
      `font face ${name} not loaded`,
    ).toBe(true);
  }
});
