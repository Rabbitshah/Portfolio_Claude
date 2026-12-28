import { expect, type Page } from "@playwright/test";

/** Fails when the page scrolls sideways at any of the given widths. */
export async function expectNoSidewaysScroll(
  page: Page,
  widths: number[],
  url: string | null = "/",
): Promise<void> {
  for (const width of widths) {
    await page.setViewportSize({ width, height: 800 });
    if (url !== null) {
      await page.goto(url);
    }
    const m = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(
      m.scrollWidth,
      `sideways scroll at width ${width}: scrollWidth ${m.scrollWidth} > innerWidth ${m.innerWidth}`,
    ).toBeLessThanOrEqual(m.innerWidth);
  }
}
