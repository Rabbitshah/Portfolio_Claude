import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { skillGroups } from "@/lib/content";
import { Skills } from "./Skills";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("waits for the board to be on screen, then pins the chips in order", () => {
  let show: (on: boolean) => void = () => {};
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(fn: (entries: { isIntersecting: boolean }[]) => void) {
        show = (on) => fn([{ isIntersecting: on }]);
      }
      observe() {}
      disconnect() {}
    },
  );
  const { container } = render(<Skills />);
  const board = container.querySelector("dl")!.parentElement!;
  expect(board.dataset.pin).toBeUndefined();
  act(() => show(false));
  expect(board.dataset.pin).toBe("wait");
  act(() => show(true));
  expect(board.dataset.pin).toBe("go");
  const order = [...container.querySelectorAll<HTMLElement>("dd li")].map(
    (li) => Number(li.style.getPropertyValue("--i")),
  );
  expect(order).toEqual(order.map((_, i) => i));
});

it("shows the canvas heading copy", () => {
  const { container } = render(<Skills />);
  const h2 = screen.getByRole("heading", { level: 2 });
  expect(h2.textContent).toBe("The toolbox.");
  expect(h2.querySelector("span")?.textContent).toBe("toolbox.");
  expect(container.textContent).toContain("06 / Skills");
  expect(container.textContent).toContain("skills.json");
  expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
});

it("has no links to break (the section holds none)", () => {
  const { container } = render(<Skills />);
  for (const link of Array.from(container.querySelectorAll("a"))) {
    expect(link.getAttribute("href")).toBeTruthy();
  }
  expect(container.querySelector('a[href^="tel:"]')).toBeNull();
});

it("renders one row per group with the label and the chips", () => {
  const { container } = render(<Skills />);
  const rows = Array.from(container.querySelectorAll("dl > div"));
  expect(skillGroups).toHaveLength(8);
  expect(rows).toHaveLength(skillGroups.length);
  rows.forEach((row, index) => {
    const group = skillGroups[index];
    if (!group) throw new Error("missing group");
    expect(row.querySelector("dt")?.textContent).toBe(
      group.category.replace(/&/g, "AND").toUpperCase(),
    );
    const chips = Array.from(row.querySelectorAll("dd > ul > li")).map(
      (li) => li.textContent,
    );
    expect(chips).toEqual(group.items);
  });
});

it("has 54 chips, with the five owner-approved Frontend extras after Figma", () => {
  const { container } = render(<Skills />);
  expect(container.querySelectorAll("dd li")).toHaveLength(54);
  const frontend = skillGroups.find((group) => group.category === "Frontend");
  expect(frontend?.items.slice(4)).toEqual([
    "Figma",
    "Vite",
    "Framer Motion",
    "MUI",
    "Redux Toolkit",
    "TanStack Query",
  ]);
  const labels = Array.from(container.querySelectorAll("dt")).map(
    (dt) => dt.textContent,
  );
  expect(labels).toContain("BACKEND AND APIS");
});

it("never shows a phone number", () => {
  const { container } = render(<Skills />);
  const text = container.textContent ?? "";
  expect(text).not.toMatch(/\+\d/);
  expect(text).not.toMatch(/\(\d{3}\)/);
  expect(text).not.toMatch(/\b\d{3}[ -]\d{3,4}[ -]\d{4}\b/);
  expect(text).not.toMatch(/\b\d{10}\b/);
  expect(container.querySelector('a[href^="tel:"]')).toBeNull();
});
