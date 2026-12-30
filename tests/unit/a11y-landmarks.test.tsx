import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import NotFound from "@/app/not-found";
import { MobileMenu } from "@/components/MobileMenu/MobileMenu";

afterEach(cleanup);

describe("landmarks", () => {
  it("keeps the mobile bar's home link and cord inside a header", () => {
    render(<MobileMenu />);
    const banner = screen.getByRole("banner");
    expect(
      within(banner).getByRole("link", { name: "Maanav Shah, home" }),
    ).toBeTruthy();
    expect(
      within(banner).getByRole("button", {
        name: "Pull down to switch day and night theme",
      }),
    ).toBeTruthy();
  });

  it("gives the 404 page a main, one h1 and a link home", () => {
    render(<NotFound />);
    const main = screen.getByRole("main");
    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]!.textContent).toBe("Page not found");
    expect(main.contains(headings[0]!)).toBe(true);
    const home = within(main).getByRole("link", { name: "Back to home" });
    expect(home.getAttribute("href")).toBe("/");
  });
});
