import type { Page } from "@playwright/test";

// Tall sections, so the six empty anchors can scroll to the top of the screen.
export const TALL =
  "#about,#experience,#projects,#certifications,#skills,#contact{display:block;min-height:1800px}";

// Top edge of a section once smooth scrolling has stopped (two equal reads in a row).
export async function settledTop(page: Page, id: string): Promise<number> {
  let last = Number.NaN;
  for (let i = 0; i < 40; i++) {
    const y = await page.evaluate(
      (sel) => document.querySelector(sel)!.getBoundingClientRect().top,
      "#" + id,
    );
    if (Math.abs(y - last) < 0.5) return y;
    last = y;
    await page.waitForTimeout(150);
  }
  throw new Error(`#${id} never stopped moving (last top ${last})`);
}
