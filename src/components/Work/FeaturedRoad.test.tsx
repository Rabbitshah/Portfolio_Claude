import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { featuredProjects } from "@/lib/content";
import { featuredSchema, parseContent } from "@/lib/content/schemas";
import { FeaturedRoad } from "./FeaturedRoad";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function setup() {
  const view = render(
    <FeaturedRoad items={featuredProjects}>
      <button type="button">Example filter</button>
    </FeaturedRoad>,
  );
  const stage = view.getByLabelText(/^Featured projects\./);
  return { ...view, stage };
}

const ON = '[data-panel][data-on="true"]';

function selectedTitle(root: HTMLElement): string | null {
  const on = root.querySelector(ON);
  return on ? on.getAttribute("data-title") : null;
}

it("renders the heading, the eyebrow, the children and three panels", () => {
  const { container, stage } = setup();
  expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
    "Selected work",
  );
  expect(container.textContent).toContain("Chapter 03 / Gallery straight");
  expect(screen.getByRole("button", { name: "Example filter" })).toBeTruthy();
  expect(stage.getAttribute("tabindex")).toBe("0");
  expect(stage.getAttribute("aria-label")).toBe(
    "Featured projects. Use W A S D or arrow keys to move between projects, Enter to open, Escape to close.",
  );
  const panels = Array.from(container.querySelectorAll("[data-panel]"));
  expect(panels.map((p) => p.getAttribute("data-title"))).toEqual([
    "Jarvis",
    "EcoTracker",
    "Mafia Night",
  ]);
});

it("selects Mafia Night by default", () => {
  const { container } = setup();
  expect(selectedTitle(container)).toBe("Mafia Night");
  const on = container.querySelectorAll(ON);
  expect(on).toHaveLength(1);
  expect(container.querySelector("[data-selected]")?.textContent).toBe(
    "Mafia Night",
  );
});

it("refuses to move to the empty front-right slot", () => {
  const { container, stage } = setup();
  fireEvent.keyDown(stage, { key: "d" });
  expect(selectedTitle(container)).toBe("Mafia Night");
  fireEvent.keyDown(stage, { key: "ArrowRight" });
  expect(selectedTitle(container)).toBe("Mafia Night");
});

it("walks W D S A, never entering the empty slot", () => {
  const { container, stage } = setup();
  fireEvent.keyDown(stage, { key: "w" });
  expect(selectedTitle(container)).toBe("Jarvis");
  fireEvent.keyDown(stage, { key: "d" });
  expect(selectedTitle(container)).toBe("EcoTracker");
  fireEvent.keyDown(stage, { key: "s" });
  expect(selectedTitle(container)).toBe("EcoTracker");
  fireEvent.keyDown(stage, { key: "a" });
  expect(selectedTitle(container)).toBe("Jarvis");
  fireEvent.keyDown(stage, { key: "ArrowDown" });
  expect(selectedTitle(container)).toBe("Mafia Night");
  fireEvent.keyDown(stage, { key: "ArrowUp" });
  expect(selectedTitle(container)).toBe("Jarvis");
});

it("ignores keys that come from a button placed in the children", () => {
  const { container } = setup();
  fireEvent.keyDown(screen.getByRole("button", { name: "Example filter" }), {
    key: "w",
  });
  expect(selectedTitle(container)).toBe("Mafia Night");
  fireEvent.keyDown(screen.getByRole("button", { name: "Example filter" }), {
    key: "Enter",
  });
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("opens a dialog named after the project with Enter and returns focus to the stage on Escape", async () => {
  const { stage } = setup();
  stage.focus();
  fireEvent.keyDown(stage, { key: "w" });
  fireEvent.keyDown(stage, { key: "Enter" });
  const dialog = await screen.findByRole("dialog", { name: "Jarvis" });
  expect(dialog.textContent).toContain("Local voice assistant");
  expect(dialog.textContent).toContain("FastAPI");
  const link = screen.getByRole("link", { name: "Open exploded view" });
  expect(link.getAttribute("href")).toBe("/projects/jarvis");
  expect(dialog.textContent).not.toMatch(/pending|shipped|\[TO /i);

  // Keys do nothing while the dialog is open.
  fireEvent.keyDown(stage, { key: "d" });
  expect(selectedTitle(stage)).toBe("Jarvis");

  fireEvent.keyDown(dialog, { key: "Escape" });
  await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await vi.waitFor(() => expect(document.activeElement).toBe(stage));
});

it("opens with Space too", async () => {
  const { stage } = setup();
  fireEvent.keyDown(stage, { key: " " });
  const dialog = await screen.findByRole("dialog", { name: "Mafia Night" });
  expect(dialog).toBeTruthy();
});

function panel(root: HTMLElement, title: string): Element {
  const found = root.querySelector(`[data-panel][data-title="${title}"]`);
  if (!found) throw new Error(`no panel ${title}`);
  return found;
}

function stubMotion(reduce: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reduce && query === "(prefers-reduced-motion: reduce)",
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

it("flies to the project before the pit pass opens", async () => {
  stubMotion(false);
  const { stage } = setup();
  fireEvent.keyDown(stage, { key: "Enter" });
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(stage.textContent).toContain("Flying to project…");
  const dialog = await screen.findByRole(
    "dialog",
    { name: "Mafia Night" },
    { timeout: 2000 },
  );
  expect(dialog.textContent).toContain("P3 · left side");
});

it("cancels the flight with Escape", async () => {
  stubMotion(false);
  const { stage } = setup();
  fireEvent.keyDown(stage, { key: "Enter" });
  fireEvent.keyDown(stage, { key: "Escape" });
  expect(stage.textContent).not.toContain("Flying to project…");
  await new Promise((resolve) => setTimeout(resolve, 900));
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("opens and closes at once with reduced motion", () => {
  stubMotion(true);
  const { stage } = setup();
  fireEvent.keyDown(stage, { key: "Enter" });
  const dialog = screen.getByRole("dialog", { name: "Mafia Night" });
  fireEvent.keyDown(dialog, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("selects a panel on click and opens the dialog on a second click", async () => {
  const { container } = setup();
  fireEvent.click(panel(container, "Jarvis"));
  expect(selectedTitle(container)).toBe("Jarvis");
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent.click(panel(container, "Jarvis"));
  expect(await screen.findByRole("dialog", { name: "Jarvis" })).toBeTruthy();
});

it("has a real Open button in the pill, outside anything aria-hidden", async () => {
  const { container, stage } = setup();
  const button = screen.getByRole("button", { name: "Open Mafia Night" });
  expect(button.tagName).toBe("BUTTON");
  expect(button.getAttribute("type")).toBe("button");
  expect(button.closest('[aria-hidden="true"]')).toBeNull();
  expect(container.querySelector("[data-selected]")?.textContent).toBe(
    "Mafia Night",
  );

  fireEvent.click(button);
  const dialog = await screen.findByRole("dialog", { name: "Mafia Night" });
  fireEvent.keyDown(dialog, { key: "Escape" });
  await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await vi.waitFor(() => expect(document.activeElement).toBe(stage));
});

it("leaves ctrl, meta and alt shortcuts to the browser", () => {
  const { container, stage } = setup();
  for (const modifier of ["ctrlKey", "metaKey", "altKey"]) {
    for (const key of ["w", "ArrowUp", "Enter", " "]) {
      // fireEvent returns false when preventDefault was called.
      expect(fireEvent.keyDown(stage, { key, [modifier]: true })).toBe(true);
    }
  }
  expect(selectedTitle(container)).toBe("Mafia Night");
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("is not a keyboard stop and ignores keys at 768px and below", () => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query === "(max-width: 768px)",
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  const { container } = render(<FeaturedRoad items={featuredProjects} />);
  const stage = container.querySelector("[data-gallery-stage]");
  if (!stage) throw new Error("no stage");
  expect(stage.hasAttribute("tabindex")).toBe(false);
  expect(stage.hasAttribute("aria-label")).toBe(false);
  for (const key of ["w", "Enter", " "]) {
    expect(fireEvent.keyDown(stage, { key })).toBe(true);
  }
  expect(selectedTitle(container)).toBe("Mafia Night");
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("adds no keydown listener to window or document", () => {
  const onWindow = vi.spyOn(window, "addEventListener");
  const onDocument = vi.spyOn(document, "addEventListener");
  setup();
  const keydown = (calls: unknown[][]) =>
    calls.filter((call) => call[0] === "keydown");
  expect(keydown(onWindow.mock.calls)).toEqual([]);
  expect(keydown(onDocument.mock.calls)).toEqual([]);
});

it("rejects featured data with two projects in the same slot", () => {
  const [first, second] = featuredProjects;
  if (!first || !second) throw new Error("missing featured projects");
  const clash = [first, { ...second, side: first.side, depth: first.depth }];
  const parse = () => parseContent("featured", "x", featuredSchema, clash);
  expect(parse).toThrow(/Duplicate/);
});
