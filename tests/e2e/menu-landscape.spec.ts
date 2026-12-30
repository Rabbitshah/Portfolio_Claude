import { expect, test } from "@playwright/test";

for (const vp of [
  { width: 390, height: 844 },
  { width: 844, height: 390 },
]) {
  test(`every tab fits on screen at ${vp.width}x${vp.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(vp);
    await page.goto("/");
    const tabs = page.getByRole("navigation", { name: "Mobile" });
    for (const link of await tabs.getByRole("link").all()) {
      const box = (await link.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(vp.width);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
  });
}
