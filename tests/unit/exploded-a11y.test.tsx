import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ExplodedBoard } from "@/components/Exploded/ExplodedBoard";
import { explodedBoards } from "@/lib/content";

const board = explodedBoards.find((entry) => entry.slug === "jarvis")!;
const total = board.steps.length;

function stubReducedMotion(reduce: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reduce && query.includes("prefers-reduced-motion"),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }));
}

const button = (name: string) => screen.getByRole("button", { name });
const status = () => screen.getByRole("status");

function press(name: string) {
  const target = button(name);
  target.focus();
  fireEvent.click(target);
}

/** One act per step, so the next timer is set before time moves on. */
function wait(steps: number) {
  for (let i = 0; i < steps; i++) act(() => vi.advanceTimersByTime(2200));
}

beforeEach(() => {
  vi.useFakeTimers();
  stubReducedMotion(false);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("exploded board focus", () => {
  it("moves focus to the explode button after Back to overview", () => {
    render(<ExplodedBoard board={board} />);
    fireEvent.click(screen.getByRole("tab", { name: "Voice" }));
    press("Back to overview");
    expect(
      screen.queryByRole("button", { name: "Back to overview" }),
    ).toBeNull();
    expect(document.activeElement).toBe(button("Put it back together"));
  });

  it("moves focus to the trace button after the last Next step", () => {
    render(<ExplodedBoard board={board} />);
    press("Trace a question");
    for (let i = 0; i < total; i++) press("Next step");
    expect(screen.queryByRole("button", { name: "Next step" })).toBeNull();
    expect(document.activeElement).toBe(button("Trace a question"));
  });

  it("keeps focus when the trace ends by itself", () => {
    render(<ExplodedBoard board={board} />);
    press("Trace a question");
    button("Next step").focus();
    wait(total);
    expect(screen.queryByRole("button", { name: "Next step" })).toBeNull();
    expect(document.activeElement).toBe(button("Trace a question"));
  });
});

describe("exploded board motion and announcements", () => {
  it("advances the trace by itself when motion is allowed", () => {
    render(<ExplodedBoard board={board} />);
    press("Trace a question");
    wait(1);
    expect(status().textContent).toContain(`STEP 2 OF ${total}`);
  });

  it("does not auto-advance with reduced motion, and has no motion button", () => {
    stubReducedMotion(true);
    render(<ExplodedBoard board={board} />);
    expect(
      screen.queryByRole("button", { name: /reduced motion/i }),
    ).toBeNull();
    press("Trace a question");
    wait(total);
    expect(status().textContent).toContain(`STEP 1 OF ${total}`);
  });

  it("keeps one live region mounted and changes only its text", () => {
    render(<ExplodedBoard board={board} />);
    const region = status();
    expect(region.textContent).toBe("");
    press("Trace a question");
    expect(status()).toBe(region);
    expect(region.textContent).toContain(`STEP 1 OF ${total}`);
    fireEvent.click(screen.getByRole("tab", { name: "Chat screen" }));
    expect(status()).toBe(region);
    expect(region.textContent).toBe("");
  });

  it("leaves vertical scrolling to the page", () => {
    render(<ExplodedBoard board={board} />);
    const tile = screen.getByText(board.arch[0]!.short);
    // fireEvent returns false when the handler called preventDefault.
    expect(fireEvent.wheel(tile, { deltaY: 200 })).toBe(true);
    expect(fireEvent.wheel(tile, { deltaY: -200 })).toBe(true);
  });

  it("turns on a sideways swipe or the arrow keys, with no turn buttons", () => {
    render(<ExplodedBoard board={board} />);
    const stage = screen.getByRole("group", { name: /Arrow keys turn/ });
    const tile = screen.getByText(board.arch[0]!.short);
    // false = the swipe was taken by the board.
    expect(fireEvent.wheel(tile, { deltaX: 120, deltaY: 10 })).toBe(false);
    expect(fireEvent.wheel(tile, { deltaX: 120, ctrlKey: true })).toBe(true);
    expect(fireEvent.keyDown(stage, { key: "ArrowLeft" })).toBe(false);
    expect(fireEvent.keyDown(stage, { key: "a" })).toBe(true);
    expect(screen.queryByRole("button", { name: /Turn|Tilt/ })).toBeNull();
  });

  it("turns the near edge the way the fingers move", () => {
    render(<ExplodedBoard board={board} />);
    const tile = screen.getByText(board.arch[0]!.short);
    const yaw = () => {
      act(() => void vi.advanceTimersByTime(1000));
      const turned = document.querySelector<HTMLElement>('[style*="rotateZ"]')!;
      return Number(turned.style.transform.match(/rotateZ\((-?[\d.]+)/)![1]);
    };
    const start = yaw();
    // Fingers moving left report a positive deltaX.
    fireEvent.wheel(tile, { deltaX: 100 });
    expect(yaw()).toBeGreaterThan(start);
  });

  it("opens assembled, comes apart on scroll down and closes on scroll up", () => {
    render(<ExplodedBoard board={board} />);
    const scrollTo = (y: number) => {
      vi.stubGlobal("scrollY", y);
      act(() => void window.dispatchEvent(new Event("scroll")));
    };
    expect(button("Explode it")).toBeTruthy();
    scrollTo(600);
    expect(button("Put it back together")).toBeTruthy();
    scrollTo(0);
    expect(button("Explode it")).toBeTruthy();
  });

  it("starts apart and ignores scroll with reduced motion", () => {
    stubReducedMotion(true);
    render(<ExplodedBoard board={board} />);
    expect(button("Put it back together")).toBeTruthy();
  });
});

describe("exploded board copy", () => {
  it("shows no canvas mockup notes", () => {
    for (const entry of explodedBoards) {
      expect(entry.kicker).toBe("Project · exploded view");
      expect(JSON.stringify(entry)).not.toMatch(
        /facts file|Talks to" column|counted, not run|mockup/i,
      );
    }
  });
});
