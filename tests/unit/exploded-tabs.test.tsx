import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ExplodedBoard } from "@/components/Exploded/ExplodedBoard";
import { explodedBoards } from "@/lib/content";

const board = explodedBoards.find((entry) => entry.slug === "jarvis")!;

afterEach(cleanup);

const tabs = (list: "View" | "Layers") =>
  within(screen.getByRole("tablist", { name: list })).getAllByRole("tab");

/** Presses a key on the focused tab. False means preventDefault was called. */
function press(key: string, init: KeyboardEventInit = {}) {
  return fireEvent.keyDown(document.activeElement!, { key, ...init });
}

function expectSelected(list: "View" | "Layers", index: number) {
  const all = tabs(list);
  const flags = all.map((_, i) => i === index);
  expect(all.map((t) => t.getAttribute("aria-selected") === "true")).toEqual(
    flags,
  );
  expect(all.map((t) => t.tabIndex)).toEqual(flags.map((on) => (on ? 0 : -1)));
  expect(document.activeElement).toBe(all[index]);
}

describe("exploded board tab keyboard support", () => {
  it("moves through the View tabs with arrows, Home and End, wrapping", () => {
    render(<ExplodedBoard board={board} />);
    tabs("View")[0]!.focus();
    for (const [key, index] of [
      ["ArrowRight", 1],
      ["ArrowRight", 0],
      ["ArrowLeft", 1],
      ["ArrowLeft", 0],
      ["End", 1],
      ["Home", 0],
    ] as const) {
      expect(press(key)).toBe(false);
      expectSelected("View", index);
    }
  });

  it("moves through the Layers tabs with arrows, Home and End, wrapping", () => {
    render(<ExplodedBoard board={board} />);
    const last = board.arch.length - 1;
    tabs("Layers")[0]!.focus();
    for (const [key, index] of [
      ["ArrowRight", 1],
      ["ArrowLeft", 0],
      ["ArrowLeft", last],
      ["ArrowRight", 0],
      ["End", last],
      ["Home", 0],
    ] as const) {
      expect(press(key)).toBe(false);
      expectSelected("Layers", index);
    }
  });

  it("gives the first layer tab the tab stop when no layer is selected", () => {
    render(<ExplodedBoard board={board} />);
    const all = tabs("Layers");
    expect(all.map((t) => t.tabIndex)).toEqual(
      all.map((_, i) => (i === 0 ? 0 : -1)),
    );
    expect(all.some((t) => t.getAttribute("aria-selected") === "true")).toBe(
      false,
    );
  });

  it("never deselects a layer with a key, though a click still toggles", () => {
    render(<ExplodedBoard board={board} />);
    const first = tabs("Layers")[0]!;
    first.focus();
    press("Home");
    press("Home");
    expectSelected("Layers", 0);
    press("End");
    press("End");
    expectSelected("Layers", board.arch.length - 1);
    press("Home");
    fireEvent.click(first);
    expect(first.getAttribute("aria-selected")).toBe("false");
  });

  it("keeps the selected layer when a key lands on the current view", () => {
    render(<ExplodedBoard board={board} />);
    fireEvent.click(tabs("Layers")[1]!);
    tabs("View")[0]!.focus();
    press("Home");
    expect(tabs("Layers")[1]!.getAttribute("aria-selected")).toBe("true");
  });

  it("stops the trace when a key lands on the layer it is showing", () => {
    render(<ExplodedBoard board={board} />);
    const count = board.arch.length;
    const shown = board.steps[0]![0];
    fireEvent.click(screen.getByRole("button", { name: "Trace a question" }));
    tabs("Layers")[(shown + 1) % count]!.focus();
    press("ArrowLeft");
    expectSelected("Layers", shown);
    expect(screen.queryByRole("button", { name: "Next step" })).toBeNull();
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("leaves other keys and modified arrows to the browser", () => {
    render(<ExplodedBoard board={board} />);
    for (const list of ["View", "Layers"] as const) {
      tabs(list)[0]!.focus();
      for (const key of ["Tab", "Enter", " ", "ArrowDown", "a"]) {
        expect(press(key)).toBe(true);
      }
      expect(press("ArrowLeft", { altKey: true })).toBe(true);
      expect(document.activeElement).toBe(tabs(list)[0]);
    }
  });
});
