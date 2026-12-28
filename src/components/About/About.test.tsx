import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { PAGES_LIVE } from "@/components/SiteNav/navItems";
import { experience, site } from "@/lib/content";
import { About } from "./About";

afterEach(cleanup);

it("shows the canvas copy", () => {
  const { container } = render(<About />);
  const h2 = screen.getByRole("heading", { level: 2 });
  expect(h2.textContent).toBe("Systems that run clean at speed.");
  expect(h2.querySelector("span")?.textContent).toBe("clean at speed.");
  expect(container.textContent).toContain("02 / About");
  expect(container.textContent).toContain(
    `${site.role} from ${site.location.city}.`,
  );
  expect(container.textContent).not.toMatch(/cars|sports/i);
  expect(container.textContent).toContain(
    "I finished my B.Tech in Computer Science at Parul University in 2026. Today I work on backend and integrations at Praverse Tech.",
  );
  expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
});

it("links to contact, and to projects only with the gallery", () => {
  const { container } = render(<About />);
  const sayHi = screen.getByRole("link", { name: /Say hi/ });
  const projects = screen.queryByRole("link", { name: "See projects" });
  expect(sayHi.getAttribute("href")).toBe("/#contact");
  expect(projects?.getAttribute("href")).toBe(
    PAGES_LIVE.gallery ? "/#projects" : undefined,
  );
  expect(container.querySelectorAll("a")).toHaveLength(
    PAGES_LIVE.gallery ? 2 : 1,
  );
  expect(sayHi.querySelector("span")?.getAttribute("aria-hidden")).toBe("true");
});

it("has a picture slot and one definition list of six rows", () => {
  const { container } = render(<About />);
  const slot = container.querySelector("[data-picture-slot]");
  expect(slot?.textContent).toBe("Portrait: add a photo");
  const lists = container.querySelectorAll("dl");
  expect(lists).toHaveLength(1);
  const rows = lists[0]?.querySelectorAll(":scope > div") ?? [];
  expect(rows).toHaveLength(6);
  const labels = Array.from(rows).map((row) =>
    row.querySelector("dt")?.textContent?.trim(),
  );
  expect(labels).toEqual([
    "LOCATION",
    "EDUCATION",
    "NOW",
    "BEFORE",
    "INTERESTS",
    "SAY",
  ]);
  for (const row of Array.from(rows)) {
    expect(row.querySelectorAll("dt")).toHaveLength(1);
    expect(row.querySelectorAll("dd")).toHaveLength(1);
  }
});

it("reads the card values from the content files", () => {
  const { container } = render(<About />);
  const values = Array.from(container.querySelectorAll("dd")).map(
    (dd) => dd.textContent,
  );
  expect(values).toEqual([
    "Vadodara, Gujarat, India",
    "B.Tech CSE, Parul University, 2022 - 2026",
    "Software Development Engineer, Praverse Tech",
    "Software Development Intern, NexGen Pharma Solutions",
    "To be added",
    site.availability.label,
  ]);
  expect(experience[0]?.role).toBe("Software Development Engineer");
});

it("never shows a phone number", () => {
  const { container } = render(<About />);
  const text = container.textContent ?? "";
  expect(text).not.toMatch(/\+\d/);
  expect(text).not.toMatch(/\(\d{3}\)/);
  expect(text).not.toMatch(/\b\d{3}[ -]\d{3,4}[ -]\d{4}\b/);
  expect(text).not.toMatch(/\b\d{10}\b/);
  expect(container.querySelector('a[href^="tel:"]')).toBeNull();
});
