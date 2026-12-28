import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { featuredProjects, visibleProjects } from "@/lib/content";
import type { Project } from "@/lib/content";
import { FeaturedList } from "./FeaturedList";
import { PitLane } from "./PitLane";
import { toPitCards } from "./pitCards";
import { Work } from "./Work";

afterEach(cleanup);

const rest = visibleProjects.filter((p) => !p.featured);
const offset = featuredProjects.length;

const example: Project = {
  slug: "example",
  title: "Example",
  subtitle: "Example subtitle",
  window: "example.app",
  status: "shipped",
  visible: true,
  order: 1,
  short: "Short",
  deep: "Deep",
  features: [],
  stack: ["One", "Two"],
  visual: "bars",
  links: {},
};

const card = (patch: Partial<Project>) =>
  toPitCards([{ ...example, ...patch }], 0)[0];

describe("toPitCards", () => {
  it("turns a project into plain fields with a two-digit number", () => {
    expect(toPitCards([example], 3)).toEqual([
      {
        slug: "example",
        title: "Example",
        file: "example.app",
        subtitle: "Example subtitle",
        stack: "One · Two",
        href: undefined,
        meta: undefined,
        note: undefined,
        number: "04 / 04",
      },
    ]);
  });

  it("picks the link and label as live, then code, then paper", () => {
    const live = "https://example.com/live";
    const code = "https://example.com/code";
    const paper = "https://example.com/paper";
    expect(card({ links: { live, code, paper } })).toMatchObject({
      href: live,
      meta: "Live ↗",
    });
    expect(card({ links: { code, paper } })).toMatchObject({
      href: code,
      meta: "Code ↗",
    });
    expect(card({ links: { paper } })).toMatchObject({
      href: paper,
      meta: "Paper ↗",
    });
  });

  it("says In progress only for an unfinished project with no link", () => {
    expect(card({ status: "in-progress" })?.meta).toBe("In progress");
    expect(card({ status: "shipped" })?.meta).toBeUndefined();
  });
});

describe("PitLane", () => {
  const cards = toPitCards(rest, offset);

  it("shows the divider and the eight pit lane projects in order", () => {
    const { container } = render(<PitLane cards={cards} />);
    expect(container.textContent).toContain("The pit lane · 8 more projects");
    const titles = Array.from(
      container.querySelectorAll("[data-pit-card]"),
    ).map((el) => el.getAttribute("data-title"));
    expect(titles).toEqual([
      "Study Tracker",
      "ProFolio",
      "MindCraft",
      "AI Mental Health Chatbot",
      "NexGen Pharma Website",
      "AI Society Official Website",
      "2D Platformer Game",
      "2D Shooter Game",
    ]);
    expect(container.textContent).toContain("04 / 11");
    expect(container.textContent).toContain("11 / 11");
  });

  it("uses the count prop in the divider", () => {
    const { container } = render(<PitLane cards={cards} count={2} />);
    expect(container.textContent).toContain("The pit lane · 2 more projects");
  });

  it("links only cards with a real URL, never '#'", () => {
    const { container } = render(<PitLane cards={cards} />);
    const all = Array.from(container.querySelectorAll("[data-pit-card]"));
    for (const [index, el] of all.entries()) {
      const href = cards[index]?.href;
      if (href) {
        expect(el.tagName).toBe("A");
        expect(el.getAttribute("href")).toBe(href);
        expect(el.getAttribute("target")).toBe("_blank");
        expect(el.getAttribute("rel")).toBe("noopener noreferrer");
      } else {
        expect(el.tagName).toBe("ARTICLE");
        expect(el.querySelector("a")).toBeNull();
      }
    }
    expect(container.querySelectorAll("a")).toHaveLength(2);
    expect(container.querySelector('a[href="#"]')).toBeNull();
  });

  it("shows no case study label or unconfirmed note", () => {
    const { container } = render(<PitLane cards={cards} />);
    expect(container.textContent).toContain("Co-developer");
    expect(container.textContent).not.toMatch(/case study|\[TO |pending/i);
  });
});

describe("FeaturedList", () => {
  it("renders three cards with numbers, each linking to its page", () => {
    const { container } = render(
      <FeaturedList items={featuredProjects} total={11} />,
    );
    expect(container.querySelector("[data-feature-list]")).not.toBeNull();
    expect(container.querySelectorAll("[data-feature-card]")).toHaveLength(3);
    expect(container.textContent).toContain("01 / 11");
    expect(container.textContent).toContain("03 / 11");
    expect(
      Array.from(container.querySelectorAll("a"), (a) =>
        a.getAttribute("href"),
      ),
    ).toEqual(featuredProjects.map((p) => `/projects/${p.slug}`));
  });
});

describe("Work", () => {
  it("places the featured list between the road and the pit lane", () => {
    const { container } = render(<Work />);
    const found = Array.from(
      container.querySelectorAll(
        "[data-gallery-stage], [data-feature-list], [data-pit-card]",
      ),
    );
    expect(found[0]?.hasAttribute("data-gallery-stage")).toBe(true);
    expect(found[1]?.hasAttribute("data-feature-list")).toBe(true);
    expect(found).toHaveLength(2 + rest.length);
  });
});
