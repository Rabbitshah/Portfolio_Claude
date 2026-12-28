import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { THEME_STORAGE_KEY } from "@/lib/theme";
import { SiteNav } from "./SiteNav";
import { NAV_ITEMS, GITHUB_URL, LINKEDIN_URL, PAGES_LIVE } from "./navItems";
import type { NavId } from "./navItems";

beforeEach(() => {
  delete document.documentElement.dataset.theme;
  localStorage.clear();
});
afterEach(cleanup);

const css = readFileSync(
  join(process.cwd(), "src/components/SiteNav/SiteNav.module.css"),
  "utf8",
);

describe("SiteNav breakpoints", () => {
  it("hides the desktop bar below 1100px, not below 768px", () => {
    expect(css).toMatch(
      /@media \(max-width: 1099px\)\s*\{\s*\.nav\s*\{\s*display: none;/,
    );
    expect(css).not.toContain("767px");
  });

  it("sets the link gap and letter-spacing in three steps, not inline", () => {
    expect(css).toMatch(
      /@media \(min-width: 1440px\)[\s\S]*?gap: 48px;[\s\S]*?letter-spacing: 0\.2em/,
    );
    expect(css).toMatch(
      /@media \(min-width: 1280px\) and \(max-width: 1439px\)[\s\S]*?gap: 32px;[\s\S]*?letter-spacing: 0\.16em/,
    );
    expect(css).toMatch(
      /@media \(min-width: 1100px\) and \(max-width: 1279px\)[\s\S]*?gap: 16px;[\s\S]*?letter-spacing: 0\.12em/,
    );
  });

  it("has no inline gap on the link group", () => {
    render(<SiteNav />);
    const group = screen.getByText("ABOUT").parentElement;
    expect(group).not.toBeNull();
    expect(group?.style.gap).toBe("");
  });
});

describe("SiteNav", () => {
  it("keeps RESEARCH in NAV_ITEMS so flipping the flag restores it", () => {
    expect(NAV_ITEMS.map((i) => i.label)).toContain("RESEARCH");
    expect(PAGES_LIVE.research).toBe(true);
    expect(PAGES_LIVE.drive).toBe(true);
  });

  it("keeps PROJECTS in NAV_ITEMS so flipping the flag restores it", () => {
    expect(NAV_ITEMS.map((i) => i.label)).toContain("PROJECTS");
  });

  it("renders the primary nav links in order, PROJECTS only with the gallery", () => {
    render(<SiteNav />);
    const nav = screen.getByRole("navigation", { name: "Primary" });
    expect(nav.style.height).toBe("76px");
    const shown = NAV_ITEMS.filter(
      (i) => i.id !== "projects" || PAGES_LIVE.gallery,
    );
    const labels = shown.map((i) => i.label);
    expect(labels).toEqual([
      "ABOUT",
      "EXPERIENCE",
      ...(PAGES_LIVE.gallery ? ["PROJECTS"] : []),
      "RESEARCH",
      "CERTIFICATIONS",
      "SKILLS",
      "CONTACT",
    ]);
    expect(nav.querySelectorAll('a[href="/#projects"]')).toHaveLength(
      PAGES_LIVE.gallery ? 1 : 0,
    );
    const links = labels.map((l) => screen.getByText(l));
    links.forEach((a, i) => {
      expect(a.getAttribute("href")).toBe(shown[i]?.href); // ? guards noUncheckedIndexedAccess
      expect(a.style.height).toBe("44px");
    });
    const all = Array.from(nav.querySelectorAll("a")).slice(0, shown.length);
    expect(all.map((a) => a.textContent)).toEqual(labels);
    expect(nav.querySelector('a[href="/research"]')).toBeTruthy();
  });

  it("marks only the active link with aria-current", () => {
    render(<SiteNav active="about" />);
    const current = document.querySelectorAll('[aria-current="page"]');
    expect(current).toHaveLength(1);
    expect(current[0]?.textContent) // ? guards noUncheckedIndexedAccess
      .toBe("ABOUT");
  });

  it("marks PROJECTS as active only while the gallery shows it", () => {
    render(<SiteNav active="projects" />);
    const current = document.querySelectorAll('[aria-current="page"]');
    expect(current).toHaveLength(PAGES_LIVE.gallery ? 1 : 0);
    expect(current[0]?.textContent).toBe(
      PAGES_LIVE.gallery ? "PROJECTS" : undefined,
    );
  });

  it("marks nothing for a missing or unknown active value", () => {
    const { unmount } = render(<SiteNav />);
    expect(document.querySelectorAll("[aria-current]")).toHaveLength(0);
    unmount();
    render(<SiteNav active={"nope" as NavId} />);
    expect(document.querySelectorAll("[aria-current]")).toHaveLength(0);
  });

  it("has social links, with inline sizes", () => {
    render(<SiteNav />);
    const gh = screen.getByLabelText("GitHub");
    const li = screen.getByLabelText("LinkedIn");
    expect(gh.getAttribute("href")).toBe(GITHUB_URL);
    expect(li.getAttribute("href")).toBe(LINKEDIN_URL);
    for (const el of [gh, li]) {
      expect(el.style.height).toBe("44px");
      expect(el.style.width).toBe("44px");
    }
  });

  it("toggles the theme from the unset (night) state and saves it", () => {
    render(<SiteNav />);
    const btn = screen.getByRole("button", {
      name: "Toggle day and night theme",
    });
    expect(btn.style.height).toBe("44px");
    fireEvent.click(btn);
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    fireEvent.click(btn);
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });

  it("renders [GET_CV] as a disabled button while there is no CV", () => {
    render(<SiteNav />);
    const cv = screen.getByText("[GET_CV]") as HTMLButtonElement;
    expect(cv.tagName).toBe("BUTTON");
    expect(cv.type).toBe("button");
    expect(cv.disabled).toBe(true);
    expect(cv.title).toBe("CV coming soon");
    expect(cv.style.height).toBe("44px");
  });

  it("does not crash without IntersectionObserver and marks nothing", () => {
    expect(typeof IntersectionObserver).toBe("undefined");
    render(<SiteNav />);
    expect(document.querySelectorAll("[aria-current]")).toHaveLength(0);
  });
});
