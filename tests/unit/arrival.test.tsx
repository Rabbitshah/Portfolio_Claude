import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ExplodedBoard } from "@/components/Exploded/ExplodedBoard";
import { markArrival } from "@/components/Work/arrival";
import { explodedBoards } from "@/lib/content";

const board = explodedBoards.find((entry) => entry.slug === "jarvis")!;

afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
});

describe("arriving on a board", () => {
  it("focuses the h1 after an entry point, once", () => {
    markArrival("jarvis");
    render(<ExplodedBoard board={board} />);
    expect(document.activeElement).toBe(
      screen.getByRole("heading", { level: 1 }),
    );
    cleanup();
    render(<ExplodedBoard board={board} />);
    expect(document.activeElement).toBe(document.body);
  });

  it("leaves focus alone on a direct visit or a mark for another board", () => {
    render(<ExplodedBoard board={board} />);
    expect(document.activeElement).toBe(document.body);
    cleanup();
    markArrival("ecotracker");
    render(<ExplodedBoard board={board} />);
    expect(document.activeElement).toBe(document.body);
  });
});
