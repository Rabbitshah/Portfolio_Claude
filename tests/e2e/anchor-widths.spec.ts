import { expect, test } from "@playwright/test";
import { settledTop, TALL } from "./helpers/settle";
import { PAGES_LIVE } from "../../src/components/SiteNav/navItems";

// Every nav anchor lands under the bar at 1280px (inline nav) and under the tab bar at 390px.
const ANCHORS = [
  { id: "about", name: "ABOUT" },
  { id: "experience", name: "EXPERIENCE" },
  { id: "projects", name: "PROJECTS" },
  { id: "certifications", name: "CERTIFICATIONS" },
  { id: "skills", name: "SKILLS" },
  { id: "contact", name: "CONTACT" },
];

test.describe("1280x800", () => {
  test.use({ viewport: { width: 1280, height: 800 } });
  for (const a of ANCHORS) {
    test(`nav ${a.name} lands under the bar`, async ({ page }) => {
      if (a.id === "projects")
        test.skip(!PAGES_LIVE.gallery, "gallery on hold");
      await page.goto("/");
      await page.addStyleTag({ content: TALL });
      await page
        .getByRole("navigation", { name: "Primary" })
        .getByRole("link", { name: a.name })
        .click();
      const y = await settledTop(page, a.id);
      expect(y).toBeGreaterThanOrEqual(56);
      expect(y).toBeLessThanOrEqual(96);
    });
  }
});

test.describe("390x844", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  for (const a of ANCHORS) {
    test(`menu ${a.name} lands under the tab bar`, async ({ page }) => {
      if (a.id === "projects")
        test.skip(!PAGES_LIVE.gallery, "gallery on hold");
      await page.goto("/");
      await page.addStyleTag({ content: TALL });
      await page
        .getByRole("navigation", { name: "Mobile" })
        .getByRole("link", {
          name: {
            about: "About",
            experience: "Work",
            projects: "Projects",
            certifications: "Certs",
            skills: "Skills",
            contact: "Contact",
          }[a.id],
        })
        .click();
      const y = await settledTop(page, a.id);
      expect(y).toBeGreaterThanOrEqual(56);
      expect(y).toBeLessThanOrEqual(76);
    });
  }
});
