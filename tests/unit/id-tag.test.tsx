import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import IdTagPage, { metadata } from "@/app/lab/id-tag/page";
import sitemap from "@/app/sitemap";
import { NAV_ITEMS } from "@/components/SiteNav/navItems";

vi.mock("@/env", () => ({
  env: {
    SITE_INDEXABLE: true,
    NEXT_PUBLIC_SITE_URL: "https://example.com",
  },
}));

const LINE_A = "SOFTWARE DEVELOPMENT ENGINEER.";
const LINE_B =
  "I build software products that are fast, intelligent, and production-ready.";

function reduceMotion() {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("prefers-reduced-motion"),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

function headline() {
  const all = screen.getAllByRole("heading", { level: 1 });
  expect(all).toHaveLength(1);
  return all[0]!.getAttribute("aria-label");
}

const button = (name: string | RegExp) => screen.getByRole("button", { name });

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  delete document.documentElement.dataset.theme;
  localStorage.clear();
});

describe("/lab/id-tag preview", () => {
  it("is noindex and is in neither the nav nor the sitemap", () => {
    expect(metadata.robots).toEqual({ index: false });
    expect(JSON.stringify(sitemap())).not.toContain("/lab");
    expect(JSON.stringify(NAV_ITEMS)).not.toContain("/lab");
  });

  it("has one h1 and no placeholder words or canvas demo toggles", () => {
    const { container } = render(<IdTagPage />);
    expect(headline()).toBe(LINE_A);
    expect(container.textContent).not.toMatch(/\[(TO|CONFIRM|DOI|screenshot)/);
    expect(container.textContent).not.toMatch(/Dark mode:|Reduced motion:/);
    expect(container.querySelector("img")).toBeNull();
  });

  it("has no canvas notes on the page", () => {
    const { container } = render(<IdTagPage />);
    expect(container.textContent).not.toMatch(/Hero · v2\.5|\(button\)/);
    expect(button("Smash it")).toBeTruthy();
  });

  it("keeps the name and the barcode in the same column, so they cannot overlap", () => {
    const { container } = render(<IdTagPage />);
    const name = container.querySelector("[data-tag-name]")!;
    const barcode = container.querySelector("[data-tag-barcode]")!;
    expect(name.textContent).toBe("MAANAV SHAH");
    expect(barcode).toBeTruthy();
    const css = readFileSync(
      join(process.cwd(), "src/components/IdTag/IdTag.module.css"),
      "utf8",
    );
    const rule = (selector: string) =>
      css.match(new RegExp(`\\n\\.${selector} \\{([^}]*)\\}`))![1]!;
    expect(rule("face")).toMatch(/flex-direction: column;/);
    expect(rule("barcode")).not.toMatch(/position: absolute/);
  });

  it("cannot focus the card once it is lifted off screen", () => {
    render(<IdTagPage />);
    const card = button(/Pull-cord ID tag/);
    expect(card.hasAttribute("inert")).toBe(false);
    for (let i = 0; i < 3; i++) fireEvent.click(button("Scroll ↓"));
    expect(card.hasAttribute("inert")).toBe(true);
    fireEvent.click(button("Scroll ↑"));
    expect(card.hasAttribute("inert")).toBe(false);
  });

  it("flips the card with the scroll buttons and stops at both ends", () => {
    const { container } = render(<IdTagPage />);
    const flip = container.querySelector<HTMLElement>("[data-flip]")!;
    fireEvent.click(button("Scroll ↑"));
    expect(screen.getByText("Section 1 · card front")).toBeTruthy();
    fireEvent.click(button("Scroll ↓"));
    expect(flip.style.transform).toBe("rotateY(180deg)");
    for (let i = 0; i < 5; i++) fireEvent.click(button("Scroll ↓"));
    expect(screen.getByText("Past section 2 · card hidden")).toBeTruthy();
    expect(flip.style.transform).toBe("rotateY(360deg)");
  });

  it("smashes the glass, swaps the line, then clears", () => {
    vi.useFakeTimers();
    const { container } = render(<IdTagPage />);
    const glass = container.querySelector("[data-glass]")!;
    fireEvent.click(button(/Smash it/));
    expect(glass.querySelectorAll("polygon")).toHaveLength(60);
    expect(headline()).toBe(LINE_A);
    // A second press while the glass is breaking is ignored.
    fireEvent.click(button(/Smash it/));
    act(() => void vi.advanceTimersByTime(600));
    expect(headline()).toBe(LINE_B);
    act(() => void vi.advanceTimersByTime(2000));
    expect(glass.querySelector("polygon")).toBeNull();
    expect(headline()).toBe(LINE_B);
  });

  it("switches the theme from the card by keyboard, not by a pointer click", () => {
    render(<IdTagPage />);
    const card = button(/Pull-cord ID tag/);
    fireEvent.click(card, { detail: 1 });
    expect(document.documentElement.dataset.theme).toBeUndefined();
    fireEvent.click(card);
    expect(document.documentElement.dataset.theme).toBe("light");
    fireEvent.click(card);
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("with reduced motion has no smash button and swaps the line by button", () => {
    reduceMotion();
    const { container } = render(<IdTagPage />);
    expect(screen.queryByRole("button", { name: /Smash it/ })).toBeNull();
    fireEvent.click(button("Show the other line"));
    expect(headline()).toBe(LINE_B);
    expect(container.querySelector("polygon")).toBeNull();
  });
});
