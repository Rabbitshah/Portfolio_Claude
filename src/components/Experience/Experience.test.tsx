import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { experience } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { Experience } from "./Experience";

afterEach(cleanup);

function expectedDate(start: string, end: string | null): string {
  const to = end === null ? "PRESENT" : formatDate(end).toUpperCase();
  return `${formatDate(start).toUpperCase()} - ${to}`;
}

it("shows the canvas heading copy", () => {
  const { container } = render(<Experience />);
  const h2 = screen.getByRole("heading", { level: 2 });
  expect(h2.textContent).toBe("Where I have shipped.");
  expect(h2.querySelector("span")?.textContent).toBe("shipped.");
  expect(container.textContent).toContain("03 / Experience");
  expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
});

it("has no links to break (the section holds none)", () => {
  const { container } = render(<Experience />);
  for (const link of Array.from(container.querySelectorAll("a"))) {
    expect(link.getAttribute("href")).toBeTruthy();
  }
  expect(container.querySelector('a[href^="tel:"]')).toBeNull();
});

it("renders one article per entry, as direct siblings, newest first", () => {
  const { container } = render(<Experience />);
  const articles = Array.from(container.querySelectorAll("article"));
  expect(articles).toHaveLength(experience.length);
  expect(experience).toHaveLength(5);
  const parent = articles[0]?.parentElement;
  for (const article of articles) {
    expect(article.parentElement).toBe(parent);
  }
  articles.forEach((article, index) => {
    const entry = experience[index];
    if (!entry) throw new Error("missing entry");
    const time = article.querySelector("time");
    expect(time?.getAttribute("datetime")).toBe(entry.start);
    expect(time?.textContent).toBe(expectedDate(entry.start, entry.end));
    const h3 = article.querySelector("h3");
    const title = entry.team ? `${entry.role}, ${entry.team}` : entry.role;
    expect(h3?.textContent).toBe(title);
    const org = h3?.nextElementSibling;
    expect(org?.tagName).toBe("P");
    expect(org?.textContent).toBe(
      `${entry.org}, ${entry.location.split(",")[0]?.trim()}`,
    );
    expect(h3?.parentElement?.querySelector(":scope > ul")).not.toBeNull();
    const items = Array.from(article.querySelectorAll("li")).map(
      (li) => li.textContent,
    );
    expect(items).toEqual(entry.bullets);
  });
});

it("writes the example dates in the canvas form", () => {
  const { container } = render(<Experience />);
  const dates = Array.from(container.querySelectorAll("time")).map(
    (time) => time.textContent,
  );
  expect(dates[0]).toBe("JUL 2026 - PRESENT");
  expect(dates[1]).toBe("JAN 2026 - JUL 2026");
});

it("never shows a phone number", () => {
  const { container } = render(<Experience />);
  const text = container.textContent ?? "";
  expect(text).not.toMatch(/\+\d/);
  expect(text).not.toMatch(/\(\d{3}\)/);
  expect(text).not.toMatch(/\b\d{3}[ -]\d{3,4}[ -]\d{4}\b/);
  expect(text).not.toMatch(/\b\d{10}\b/);
  expect(container.querySelector('a[href^="tel:"]')).toBeNull();
});
