import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { featuredProjects } from "@/lib/content";
import { go } from "./arrival";
import { FeaturedList } from "./FeaturedList";

// jsdom cannot navigate.
vi.mock("./arrival", async (original) => ({
  ...(await original<typeof import("./arrival")>()),
  go: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  window.sessionStorage.clear();
});

it("renders one card per featured project with its number and data", () => {
  const { container } = render(
    <FeaturedList items={featuredProjects} total={11} />,
  );
  const cards = Array.from(container.querySelectorAll("[data-feature-card]"));
  expect(cards).toHaveLength(3);
  for (const [index, item] of featuredProjects.entries()) {
    const text = cards[index]?.textContent;
    expect(text).toContain(`0${index + 1} / 11`);
    expect(text).toContain(item.title);
    expect(text).toContain(item.subtitle);
    expect(text).toContain(item.stack.join(" · "));
  }
});

it("is a named list of three items, each linking to its page", () => {
  render(<FeaturedList items={featuredProjects} total={11} />);
  const list = screen.getByRole("list", { name: "Featured projects" });
  expect(within(list).getAllByRole("listitem")).toHaveLength(3);
  for (const item of featuredProjects) {
    const link = within(list).getByRole("link", { name: item.title });
    expect(link.getAttribute("href")).toBe(`/projects/${item.slug}`);
  }
  expect(list.querySelector("button, input, [tabindex]")).toBeNull();
});

function stubMotion(reduce: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches: reduce }));
}

it("opens from the card, then navigates", () => {
  vi.useFakeTimers();
  stubMotion(false);
  const { container } = render(
    <FeaturedList items={featuredProjects} total={11} />,
  );
  // false: the native navigation was prevented.
  expect(fireEvent.click(screen.getByRole("link", { name: "Jarvis" }))).toBe(
    false,
  );
  expect(container.querySelector("[data-open-transition]")).not.toBeNull();
  expect(container.querySelector("h1")).toBeNull();
  expect(go).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(650));
  expect(go).toHaveBeenCalledWith("/projects/jarvis");
  expect(window.sessionStorage.getItem("arrival")).toBe("jarvis");
});

it("navigates natively, with no overlay, when motion is reduced", () => {
  stubMotion(true);
  const { container } = render(
    <FeaturedList items={featuredProjects} total={11} />,
  );
  expect(fireEvent.click(screen.getByRole("link", { name: "Jarvis" }))).toBe(
    true,
  );
  expect(container.querySelector("[data-open-transition]")).toBeNull();
  expect(window.sessionStorage.getItem("arrival")).toBe("jarvis");
});

it("leaves a modified click to the browser", () => {
  stubMotion(false);
  render(<FeaturedList items={featuredProjects} total={11} />);
  expect(
    fireEvent.click(screen.getByRole("link", { name: "Jarvis" }), {
      metaKey: true,
    }),
  ).toBe(true);
  expect(window.sessionStorage.getItem("arrival")).toBeNull();
});

it("is visually hidden, not removed, above 899px", () => {
  const css = readFileSync(
    join(process.cwd(), "src/components/Work/FeaturedList.module.css"),
    "utf8",
  );
  const base = css.match(/\n\.featureList \{([^}]*)\}/)?.[1] ?? "";
  expect(base).toContain("clip-path: inset(50%)");
  expect(base).not.toMatch(/display:\s*none|visibility:\s*hidden/);
  // Only the links are removed there, so the keyboard cannot reach them.
  expect(css).toMatch(
    /@media not all and \(max-width: 899px\) \{\s*\.link \{\s*display: none;/,
  );
});

it("has no meta label and no placeholder words", () => {
  const { container } = render(
    <FeaturedList items={featuredProjects} total={11} />,
  );
  expect(container.textContent).not.toMatch(
    /exploded view|case study|pending|\[TO/i,
  );
});
