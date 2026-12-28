import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FilterChips, type Chip } from "./FilterChips";
import { Work } from "./Work";

afterEach(cleanup);

function getChips() {
  const group = screen.getByRole("group", { name: "Filter projects" });
  return Array.from(group.querySelectorAll("button"));
}

describe("FilterChips", () => {
  it("renders button elements and calls onSelect with the clicked value", () => {
    const onSelect = vi.fn();
    const chips: Chip[] = [
      { value: "All", label: "All", count: 3 },
      { value: "AI", label: "AI", count: 1 },
    ];
    render(<FilterChips chips={chips} active="All" onSelect={onSelect} />);

    const buttons = getChips();
    expect(buttons).toHaveLength(2);
    for (const button of buttons) {
      expect(button.getAttribute("type")).toBe("button");
    }
    expect(buttons[0]?.getAttribute("aria-pressed")).toBe("true");
    expect(buttons[1]?.getAttribute("aria-pressed")).toBe("false");

    fireEvent.click(screen.getByRole("button", { name: "AI · 1" }));
    expect(onSelect).toHaveBeenCalledWith("AI");
  });
});

describe("Work filtering", () => {
  it("renders five chips under the heading with computed counts and All pressed", () => {
    const { container } = render(<Work />);
    const heading = screen.getByRole("heading", {
      level: 2,
      name: "Selected work",
    });
    const group = screen.getByRole("group", { name: "Filter projects" });
    expect(heading.parentElement?.contains(group)).toBe(true);

    const buttons = getChips();
    expect(buttons.map((b) => b.textContent)).toEqual([
      "All · 11",
      "Full-stack · 5",
      "AI · 2",
      "Web · 2",
      "Game · 2",
    ]);
    expect(buttons.map((b) => b.getAttribute("aria-pressed"))).toEqual([
      "true",
      "false",
      "false",
      "false",
      "false",
    ]);
    expect(container.querySelectorAll("[data-pit-card]")).toHaveLength(8);
  });

  it("filters pit-lane cards per category while keeping one chip pressed", () => {
    const { container } = render(<Work />);

    const cases: Array<[string, string[]]> = [
      ["Full-stack · 5", ["Study Tracker", "ProFolio", "MindCraft"]],
      ["AI · 2", ["AI Mental Health Chatbot"]],
      ["Web · 2", ["NexGen Pharma Website", "AI Society Official Website"]],
      ["Game · 2", ["2D Platformer Game", "2D Shooter Game"]],
    ];

    for (const [label, expectedTitles] of cases) {
      const target = screen.getByRole("button", { name: label });
      fireEvent.click(target);

      const pressed = getChips().filter(
        (b) => b.getAttribute("aria-pressed") === "true",
      );
      expect(pressed).toEqual([target]);

      const titles = Array.from(
        container.querySelectorAll("[data-pit-card]"),
      ).map((el) => el.getAttribute("data-title"));
      expect(titles).toEqual(expectedTitles);
    }
  });

  it("keeps the featured road panels, pit lane divider count, and card numbers fixed", () => {
    const { container } = render(<Work />);
    fireEvent.click(screen.getByRole("button", { name: "Game · 2" }));

    expect(container.querySelectorAll("[data-panel]")).toHaveLength(11);
    expect(container.textContent).toContain("The pit lane · 8 more projects");
    expect(container.textContent).toContain("10 / 11");
    expect(container.textContent).toContain("11 / 11");
  });

  it("restores all eight pit-lane cards when All is clicked again", () => {
    const { container } = render(<Work />);
    fireEvent.click(screen.getByRole("button", { name: "AI · 2" }));
    expect(container.querySelectorAll("[data-pit-card]")).toHaveLength(1);

    const allChip = screen.getByRole("button", { name: "All · 11" });
    fireEvent.click(allChip);

    expect(allChip.getAttribute("aria-pressed")).toBe("true");
    expect(container.querySelectorAll("[data-pit-card]")).toHaveLength(8);
  });

  it("does not trigger FeaturedRoad keyboard shortcuts from a filter chip", () => {
    const { container } = render(<Work />);
    const aiChip = screen.getByRole("button", { name: "AI · 2" });
    fireEvent.keyDown(aiChip, { key: "w" });
    fireEvent.keyDown(aiChip, { key: "Enter" });

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(container.querySelector("[data-selected]")?.textContent).toBe(
      "Mafia Night",
    );
  });
});
