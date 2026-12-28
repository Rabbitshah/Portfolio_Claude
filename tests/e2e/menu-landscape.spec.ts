import { expect, test } from "@playwright/test";
import { PAGES_LIVE } from "../../src/components/SiteNav/navItems";

const LINKS = [
  "ABOUT",
  "EXPERIENCE",
  ...(PAGES_LIVE.gallery ? ["PROJECTS"] : []),
  "CERTIFICATIONS",
  "SKILLS",
  "CONTACT",
];

test.describe("landscape phone 844x390", () => {
  test.use({ viewport: { width: 844, height: 390 } });

  test("every link and control in the menu can be reached by scrolling", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const scrolls = await dialog.evaluate((root) =>
      [root, ...Array.from(root.querySelectorAll("*"))].some((e) => {
        const o = getComputedStyle(e).overflowY;
        return (
          (o === "auto" || o === "scroll") && e.scrollHeight > e.clientHeight
        );
      }),
    );
    expect(
      scrolls,
      "the menu must scroll when it is taller than the screen",
    ).toBe(true);
    const targets = [
      ...LINKS.map((n) => dialog.getByRole("link", { name: n })),
      dialog.getByRole("link", { name: "GitHub" }),
      dialog.getByRole("link", { name: "LinkedIn" }),
      dialog.getByText("[GET_CV]"),
    ];
    for (const t of targets) {
      await t.scrollIntoViewIfNeeded();
      const b = await t.boundingBox();
      const label = await t.evaluate(
        (e) => e.textContent || e.getAttribute("aria-label") || "",
      );
      expect(b, label).not.toBeNull();
      expect(b!.y, label).toBeGreaterThanOrEqual(0);
      expect(b!.y + b!.height, label).toBeLessThanOrEqual(390);
    }
  });
});

for (const vp of [
  { width: 390, height: 844 },
  { width: 844, height: 390 },
]) {
  test(`the MS logo closes the open menu at ${vp.width}x${vp.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(vp);
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByRole("link", { name: "Maanav Shah, home" }).click();
    await expect(dialog).toBeHidden();
  });
}
