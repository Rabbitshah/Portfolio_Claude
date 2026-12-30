import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MobileMenu } from "./MobileMenu";
import { VISIBLE_NAV_ITEMS } from "@/components/SiteNav/navItems";

afterEach(() => {
  cleanup();
  delete document.documentElement.dataset.theme;
});

describe("MobileMenu", () => {
  it("shows a home tab and one tab for every nav item", () => {
    render(<MobileMenu />);
    const links = screen.getAllByRole("link");
    expect(links.map((a) => a.getAttribute("href"))).toEqual([
      "/#top",
      ...VISIBLE_NAV_ITEMS.map((item) => item.href),
    ]);
  });

  it("opens the tapped tab to show its name", () => {
    render(<MobileMenu />);
    const skills = screen.getByRole("link", { name: "Skills" });
    expect(skills.textContent).toBe("");
    fireEvent.click(skills);
    expect(skills.textContent).toBe("Skills");
    expect(skills.getAttribute("aria-current")).toBe("page");
  });

  it("switches the theme from the cord with the keyboard", () => {
    render(<MobileMenu />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "Pull down to switch day and night theme",
      }),
      { detail: 0 },
    );
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("switches the theme on a pull, and not on a small tug", () => {
    render(<MobileMenu />);
    const cord = screen.getByRole("button", {
      name: "Pull down to switch day and night theme",
    });
    const pull = (distance: number) => {
      fireEvent.pointerDown(cord, { pointerId: 1, clientY: 10 });
      fireEvent.pointerMove(cord, { pointerId: 1, clientY: 10 + distance });
      fireEvent.pointerUp(cord, { pointerId: 1 });
    };
    pull(10);
    expect(document.documentElement.dataset.theme).toBeUndefined();
    pull(60);
    expect(document.documentElement.dataset.theme).toBe("light");
  });
});
