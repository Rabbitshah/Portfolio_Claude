import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import DrivePage, { metadata } from "@/app/drive/page";
import { site } from "@/lib/content";

let frames: Map<number, FrameRequestCallback>;
let nextFrame = 0;
let now = 0;

// Runs the fake clock: one animation frame and about 17 ms per turn.
function run(count: number) {
  for (let i = 0; i < count; i++) {
    act(() => {
      now += 17;
      vi.advanceTimersByTime(17);
      const due = [...frames.values()];
      frames.clear();
      for (const frame of due) frame(now);
    });
  }
}

function stubPointer(coarse: boolean) {
  vi.stubGlobal("matchMedia", () => ({
    matches: coarse,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

const canvas = () => screen.getByLabelText(/Race track game/);
const press = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  frames = new Map();
  now = 0;
  localStorage.clear();
  vi.useFakeTimers();
  vi.spyOn(performance, "now").mockImplementation(() => now);
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
    frames.set(++nextFrame, cb);
    return nextFrame;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
  stubPointer(false);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("/drive page", () => {
  it("shows one h1 inside main, the track buttons and no developer note", () => {
    render(<DrivePage />);
    const h1 = screen.getAllByRole("heading", { level: 1 });
    expect(h1).toHaveLength(1);
    expect(h1[0]?.textContent).toBe("Take a lap. Don't touch the wall.");
    expect(screen.getByRole("main").contains(h1[0]!)).toBe(true);
    for (const name of ["Rookie Oval", "Hairpin GP", "The Esses"]) {
      expect(screen.getByRole("button", { name })).toBeTruthy();
    }
    press("Hairpin GP");
    expect(
      screen
        .getByRole("button", { name: "Hairpin GP" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    const text = document.body.textContent ?? "";
    expect(text).toContain("Scores stay in your browser.");
    expect(text).not.toMatch(/backend/i);
    expect(screen.queryByRole("button", { name: "Throttle" })).toBeNull();
  });

  it("takes keys only on the canvas and Escape returns to the menu", () => {
    render(<DrivePage />);
    press("Start engine");
    expect(document.activeElement).toBe(canvas());
    expect(fireEvent.keyDown(document.body, { key: "ArrowUp" })).toBe(true);
    expect(fireEvent.keyDown(canvas(), { key: "ArrowUp" })).toBe(false);
    expect(fireEvent.keyDown(canvas(), { key: "Tab" })).toBe(true);
    fireEvent.keyDown(canvas(), { key: "Escape" });
    expect(screen.getByRole("button", { name: "Start engine" })).toBeTruthy();
    expect(frames.size).toBe(0);
  });

  it("ends the race at the wall and posts a cleaned name to the board", () => {
    render(<DrivePage />);
    press("Start engine");
    fireEvent.keyDown(canvas(), { key: "w" });
    run(600);
    expect(screen.getAllByText(/Wall contact/)).toHaveLength(1);
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "<Test> Driver!!" },
    });
    expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe(
      "Test Driver",
    );
    press("Post to board");
    expect(screen.getByRole("listitem").textContent).toContain("Test Driver");
    expect(screen.queryByRole("textbox")).toBeNull();
    press("Change track");
    expect(screen.getByRole("button", { name: "Start engine" })).toBeTruthy();
  });

  it("makes Exit drive mode a link to the home page", () => {
    render(<DrivePage />);
    const exit = screen.getByRole("link", { name: /Exit drive mode/ });
    expect(exit.getAttribute("href")).toBe("/");
    expect(
      screen.queryByRole("button", { name: /Exit drive mode/ }),
    ).toBeNull();
  });

  it("keeps Esc out of the exit link and in the help panel", () => {
    render(<DrivePage />);
    const exit = screen.getByRole("link", { name: "Exit drive mode" });
    expect(exit.querySelector("kbd")).toBeNull();
    expect(document.body.textContent).toContain("Esc back to menu");
  });

  it("has its own share preview", () => {
    const description = metadata.description;
    expect(metadata.openGraph).toEqual({
      type: "website",
      url: "/drive",
      siteName: site.name,
      title: "Drive mode",
      description,
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${site.name}, ${site.role}`,
        },
      ],
    });
    expect(metadata.twitter).toEqual({
      card: "summary_large_image",
      title: "Drive mode",
      description,
      images: ["/opengraph-image"],
    });
  });

  it("narrows the score table on small screens", () => {
    const css = readFileSync("src/components/Drive/Drive.module.css", "utf8");
    const small = css.slice(css.indexOf("@media (max-width: 420px)"));
    expect(css.indexOf("@media (max-width: 420px)")).toBeGreaterThan(
      css.indexOf(".row {"),
    );
    expect(small).toContain(
      "grid-template-columns: 26px minmax(0, 1fr) 46px 30px;",
    );
    expect(small).toContain("font-size: 12px;");
  });

  it("stops the animation frame on unmount", () => {
    const { unmount } = render(<DrivePage />);
    press("Start engine");
    expect(frames.size).toBe(1);
    unmount();
    expect(frames.size).toBe(0);
  });

  it("adds hold buttons for a coarse pointer", () => {
    stubPointer(true);
    render(<DrivePage />);
    for (const name of ["Throttle", "Brake", "Steer left", "Steer right"]) {
      expect(screen.getByRole("button", { name })).toBeTruthy();
    }
    press("Start engine");
    fireEvent.pointerDown(screen.getByRole("button", { name: "Throttle" }));
    run(600);
    expect(screen.getAllByText(/Wall contact/)).toHaveLength(1);
  });
});
