import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Work } from "@/components/Work/Work";

afterEach(cleanup);

const TITLES = ["Jarvis", "EcoTracker", "Mafia Night"];

const CASES: Array<[string, string[]]> = [
  ["All · 11", []],
  ["Full-stack · 5", ["Jarvis"]],
  ["AI · 2", ["EcoTracker", "Mafia Night"]],
  ["Web · 2", TITLES],
  ["Game · 2", TITLES],
];

function panelTitles(root: HTMLElement, selector: string) {
  return Array.from(root.querySelectorAll(selector)).map((el) =>
    el.getAttribute("data-title"),
  );
}

function cardTitles(root: HTMLElement, selector: string) {
  return Array.from(root.querySelectorAll(selector)).map(
    (el) => el.querySelector("h3")?.textContent,
  );
}

describe("filter chips dim the featured projects", () => {
  it("dims only the non-matching road panels and mobile cards", () => {
    const { container } = render(<Work />);

    // Ends on All again, so dimming is also shown to be cleared.
    for (const [label, dimmed] of [...CASES, CASES[0]!]) {
      fireEvent.click(screen.getByRole("button", { name: label }));

      const dimmedPanels = panelTitles(
        container,
        '[data-panel][data-dimmed="true"]',
      );
      expect(dimmedPanels.filter((t) => TITLES.includes(t!))).toEqual(dimmed);
      expect(
        cardTitles(container, '[data-feature-card][data-dimmed="true"]'),
      ).toEqual(dimmed);
      // Matching ones have no attribute at all, and nothing leaves the DOM.
      expect(container.querySelectorAll("[data-dimmed]")).toHaveLength(
        dimmed.length + dimmedPanels.length,
      );
      expect(panelTitles(container, "[data-panel]").slice(0, 3)).toEqual(
        TITLES,
      );
      expect(cardTitles(container, "[data-feature-card]")).toEqual(TITLES);
    }
  });

  it("keeps a dimmed road panel operable", () => {
    const { container } = render(<Work />);
    fireEvent.click(screen.getByRole("button", { name: "Game · 2" }));

    const jarvis = container.querySelector(
      '[data-panel][data-title="Jarvis"]',
    )!;
    fireEvent.click(jarvis);
    expect(jarvis.getAttribute("data-on")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "Open Jarvis" }));
    expect(screen.getByRole("dialog")).toBeTruthy();
  });
});
