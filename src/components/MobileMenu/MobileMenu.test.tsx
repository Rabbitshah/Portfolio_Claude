import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { MobileMenu } from "./MobileMenu";
import {
  CV_URL,
  GITHUB_URL,
  LINKEDIN_URL,
  NAV_ITEMS,
  PAGES_LIVE,
} from "@/components/SiteNav/navItems";

afterEach(cleanup);

function px(value: string): number {
  return Number.parseFloat(value);
}

// A menu link that is shown in both states of the gallery switch.
const PICK = PAGES_LIVE.gallery ? "PROJECTS" : "ABOUT";

function openMenu() {
  const trigger = screen.getByRole("button", { name: "Open menu" });
  fireEvent.click(trigger);
  return trigger;
}

const css = readFileSync(
  join(process.cwd(), "src/components/MobileMenu/MobileMenu.module.css"),
  "utf8",
);

describe("MobileMenu css", () => {
  it("hides the bar and dialog from 1100px up, not 768px", () => {
    expect(css).toMatch(
      /@media \(min-width: 1100px\)\s*\{\s*\.bar,\s*\.dialog\s*\{\s*display: none;/,
    );
    expect(css).not.toContain("768px");
  });

  it("pads the top bar 20px 20px 0", () => {
    expect(css).toMatch(/\.bar\s*\{[^}]*padding: 20px 20px 0;/);
  });
});

describe("MobileMenu", () => {
  it("renders the top bar with a home link and a trigger, dialog closed", () => {
    render(<MobileMenu />);
    const home = screen.getByRole("link", { name: "Maanav Shah, home" });
    expect(home.getAttribute("href")).toBe("/#top");
    expect(home.textContent).toBe("MS");
    const trigger = screen.getByRole("button", { name: "Open menu" });
    expect(px(home.style.height)).toBeGreaterThanOrEqual(44);
    expect(px(trigger.style.height)).toBeGreaterThanOrEqual(44);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("opens a modal dialog with a hidden title and a close button", () => {
    render(<MobileMenu />);
    openMenu();
    const dialog = screen.getByRole("dialog", { name: "Site menu" });
    expect(dialog).toBeTruthy();
    const close = within(dialog).getByRole("button", { name: "Close menu" });
    expect(px(close.style.height)).toBeGreaterThanOrEqual(44);
    expect(
      within(dialog).getByRole("link", { name: "Maanav Shah, home" }),
    ).toBeTruthy();
  });

  it("lists the live links in NAV_ITEMS order, min-height 60px", () => {
    render(<MobileMenu />);
    openMenu();
    const nav = screen.getByRole("navigation", { name: "Mobile" });
    const links = Array.from(nav.querySelectorAll("a"));
    const shown = NAV_ITEMS.filter(
      (i) => i.id !== "projects" || PAGES_LIVE.gallery,
    );
    expect(PAGES_LIVE.research).toBe(true);
    expect(links).toHaveLength(PAGES_LIVE.gallery ? 7 : 6);
    expect(within(nav).queryAllByText("PROJECTS")).toHaveLength(
      PAGES_LIVE.gallery ? 1 : 0,
    );
    expect(nav.querySelectorAll('a[href="/#projects"]')).toHaveLength(
      PAGES_LIVE.gallery ? 1 : 0,
    );
    expect(links.map((a) => a.textContent?.replace("→", ""))).toEqual(
      shown.map((i) => i.label),
    );
    expect(within(nav).getByText("RESEARCH")).toBeTruthy();
    links.forEach((a, i) => {
      expect(a.getAttribute("href")).toBe(shown[i]?.href); // ? guards noUncheckedIndexedAccess
      expect(a.style.minHeight).toBe("60px");
      expect(a.querySelector('[aria-hidden="true"]')).toBeTruthy();
    });
  });

  it("has GitHub, LinkedIn and a disabled [GET_CV] with 44px+ heights", () => {
    render(<MobileMenu />);
    openMenu();
    const dialog = screen.getByRole("dialog");
    const gh = within(dialog).getByLabelText("GitHub");
    const li = within(dialog).getByLabelText("LinkedIn");
    expect(gh.getAttribute("href")).toBe(GITHUB_URL);
    expect(li.getAttribute("href")).toBe(LINKEDIN_URL);
    expect(px(gh.style.height)).toBeGreaterThanOrEqual(44);
    expect(px(li.style.height)).toBeGreaterThanOrEqual(44);
    const cv = within(dialog).getByText("[GET_CV]") as HTMLButtonElement;
    expect(CV_URL).toBeNull();
    expect(cv.tagName).toBe("BUTTON");
    expect(cv.disabled).toBe(true);
    expect(cv.title).toBe("CV coming soon");
    expect(cv.style.height).toBe("52px");
  });

  it("closes when a link is chosen", async () => {
    render(<MobileMenu />);
    openMenu();
    const nav = screen.getByRole("navigation", { name: "Mobile" });
    fireEvent.click(within(nav).getByText(PICK));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("closes when the MS logo inside the menu is clicked, and keeps href /#top", async () => {
    render(<MobileMenu />);
    const trigger = openMenu();
    const dialog = screen.getByRole("dialog");
    const logo = within(dialog).getByRole("link", {
      name: "Maanav Shah, home",
    });
    expect(logo.getAttribute("href")).toBe("/#top");
    fireEvent.click(logo);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(document.activeElement).not.toBe(trigger);
  });

  it("makes the dialog scroll and contain overscroll", () => {
    expect(css).toMatch(/\.dialog\s*\{[^}]*overflow-y: auto;/);
    expect(css).toMatch(/\.dialog\s*\{[^}]*overscroll-behavior: contain;/);
    expect(css).not.toMatch(/\.dialog\s*\{[^}]*overflow: hidden;/);
  });

  it("does not force focus back onto the trigger after a link is chosen", async () => {
    render(<MobileMenu />);
    const trigger = openMenu();
    const nav = screen.getByRole("navigation", { name: "Mobile" });
    fireEvent.click(within(nav).getByText(PICK));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(document.activeElement).not.toBe(trigger);
  });

  it("leaves scrolling to the browser: no manual scroll after a link is chosen", async () => {
    const spy = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    try {
      render(<MobileMenu />);
      openMenu();
      const nav = screen.getByRole("navigation", { name: "Mobile" });
      fireEvent.click(within(nav).getByText(PICK));
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
      await new Promise((resolve) => setTimeout(resolve, 200));
      expect(spy).not.toHaveBeenCalled();
    } finally {
      spy.mockRestore();
    }
  });

  it("source has no hand-written scrolling", () => {
    const src = readFileSync(
      join(process.cwd(), "src/components/MobileMenu/MobileMenu.tsx"),
      "utf8",
    );
    expect(src).not.toContain("scrollTo");
    expect(src).not.toContain("getComputedStyle");
    expect(src).not.toContain("requestAnimationFrame");
    expect(src).not.toContain("setTimeout");
  });

  it("closes with the close button and returns focus to the trigger", async () => {
    render(<MobileMenu />);
    const trigger = openMenu();
    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it("closes with the close button", async () => {
    render(<MobileMenu />);
    openMenu();
    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    render(<MobileMenu />);
    const trigger = openMenu();
    expect(screen.getByRole("dialog")).toBeTruthy();
    fireEvent.keyDown(document.activeElement ?? document.body, {
      key: "Escape",
      code: "Escape",
    });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it("never gives a nav link a height under 44px", () => {
    render(<MobileMenu />);
    openMenu();
    const all = document.querySelectorAll<HTMLElement>("a, button");
    all.forEach((el) => {
      const h = px(el.style.height || el.style.minHeight);
      expect(h).toBeGreaterThanOrEqual(44);
    });
  });
});
