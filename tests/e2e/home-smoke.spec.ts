import { expect, test } from "@playwright/test";
import { PAGES_LIVE } from "../../src/components/SiteNav/navItems";

const ANCHORS = [
  "about",
  "experience",
  "projects",
  "certifications",
  "skills",
  "contact",
];

test("home page serves the new build", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });

  await page.setViewportSize({ width: 1440, height: 900 });
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);

  await expect(page.locator("h1")).toHaveCount(1);
  for (const id of ANCHORS) {
    const count = id === "projects" && !PAGES_LIVE.gallery ? 0 : 1;
    await expect(page.locator(`#${id}`)).toHaveCount(count);
  }
  await expect(
    page.getByRole("navigation", { name: "Primary" }).getByRole("link", {
      name: /^(ABOUT|EXPERIENCE|PROJECTS|CERTIFICATIONS|SKILLS|CONTACT)$/,
    }),
  ).toHaveCount(PAGES_LIVE.gallery ? 6 : 5);

  const noOverflow1440 = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(noOverflow1440).toBe(true);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  const noOverflow390 = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(noOverflow390).toBe(true);

  expect(errors).toEqual([]);
});
