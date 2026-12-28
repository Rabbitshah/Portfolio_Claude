import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Research } from "@/components/Research/Research";
import { explodedBoards, papers } from "@/lib/content";

const boardOf = (slug: string) =>
  explodedBoards.find((entry) => entry.slug === slug)!;
const layer = (slug: string, view: "arch" | "screen", name: string) =>
  boardOf(slug)[view].find((entry) => entry.name === name)!;

afterEach(cleanup);

describe("exploded board facts", () => {
  it("shows the current Mafia Night test count", () => {
    expect(boardOf("mafia-night").chips).toContain("128 tests");
    expect(boardOf("mafia-night").chips).not.toContain("123 tests");
  });

  it("claims no unsupported Jarvis numbers", () => {
    const text = JSON.stringify(boardOf("jarvis"));
    expect(text).not.toMatch(/400|4000|two examples?|two example questions/);
    expect(layer("jarvis", "screen", "Composer").what).toContain(
      "A character counter appears near the limit.",
    );
    expect(layer("jarvis", "screen", "Empty state").short).toBe(
      '"How can I help?" + examples',
    );
    expect(layer("jarvis", "screen", "Empty state").what).toContain(
      "offers example questions you can click",
    );
  });

  it("breaks down the Jarvis model download size", () => {
    expect(layer("jarvis", "arch", "Local model").note).toBe(
      "Setup is about 5 GB: chat model 4.7 GB, embedding model 0.3 GB; voice adds about 480 MB for Whisper small plus voice and wake models. Models download once.",
    );
  });

  it("says the EcoTracker reports screen uses demo data", () => {
    expect(layer("ecotracker", "screen", "Reports").tech).toEqual([
      "Shown with demo data",
    ]);
  });
});

describe("research copy", () => {
  it("claims no generation count or network size", () => {
    const paper = papers.find((p) => p.slug === "neat-autonomous-car")!;
    const { container } = render(<Research paper={paper} />);
    expect(container.textContent).toContain("early generations");
    expect(container.textContent).toContain("later generations");
    expect(container.textContent).not.toMatch(/gen (1|50)/);
    expect(
      screen.getByRole("img", { hidden: true }).getAttribute("aria-label"),
    ).toBe(
      "Small evolved neural network: sensor inputs, hidden nodes, outputs for steering and throttle",
    );
  });
});
