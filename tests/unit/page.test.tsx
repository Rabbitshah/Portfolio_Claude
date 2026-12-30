import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it } from "vitest";
import Home from "@/app/page";
import { PAGES_LIVE } from "@/components/SiteNav/navItems";

beforeEach(() => {
  // jsdom has no matchMedia; Hero uses it through useFinePointer.
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }) as unknown as MediaQueryList;
});

afterEach(cleanup);

const ANCHORS = [
  "about",
  "experience",
  "projects",
  "certifications",
  "skills",
  "contact",
] as const;

it("renders exactly one h1", () => {
  render(<Home />);
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
});

const FILLED = ["about", "experience", "projects", "certifications", "skills"];

it("renders the five sections inside main#top, all of them filled", () => {
  const { container } = render(<Home />);
  const main = container.querySelector("main#top");
  expect(main).not.toBeNull();
  for (const id of ANCHORS.filter((a) => a !== "contact")) {
    const section = main?.querySelector(`section#${id}`);
    if (id === "projects" && !PAGES_LIVE.gallery) {
      expect(section, id).toBeNull();
      continue;
    }
    expect(section, id).not.toBeNull();
    expect(section?.getAttribute("aria-label"), id).toBeTruthy();
    if (FILLED.includes(id)) {
      expect(section?.children.length, id).toBeGreaterThan(0);
    } else {
      expect(section?.children.length, id).toBe(0);
    }
  }
  expect(main?.querySelector("#contact")).toBeNull();
});

it("links to #projects only while the gallery is live", () => {
  const { container } = render(<Home />);
  const links = container.querySelectorAll('a[href$="#projects"]');
  if (PAGES_LIVE.gallery) expect(links.length).toBeGreaterThan(0);
  else expect(links).toHaveLength(0);
});

it("renders footer#contact outside main, with an aria-label, holding the Footer", () => {
  const { container } = render(<Home />);
  const main = container.querySelector("main#top");
  const footer = container.querySelector("footer#contact");
  expect(footer).not.toBeNull();
  expect(footer?.getAttribute("aria-label")).toBeTruthy();
  expect(main?.contains(footer)).toBe(false);
  expect(footer?.querySelector("[data-finish]")).not.toBeNull();
  expect(container.querySelectorAll("footer")).toHaveLength(1);
});

it("renders the About section with an h2 inside #about", () => {
  const { container } = render(<Home />);
  const heading = container.querySelector("section#about h2");
  expect(heading?.textContent).toContain("Systems that run");
});

it("renders the Experience section with an h2 inside #experience", () => {
  const { container } = render(<Home />);
  const heading = container.querySelector("section#experience h2");
  expect(heading?.textContent).toContain("Where I have");
  expect(container.querySelectorAll("section#experience article")).toHaveLength(
    5,
  );
});

it.skipIf(!PAGES_LIVE.gallery)(
  "renders the featured road with every project on the road inside #projects",
  () => {
    const { container } = render(<Home />);
    expect(container.querySelector("section#projects h2")?.textContent).toBe(
      "Selected work",
    );
    expect(
      container.querySelectorAll("section#projects [data-panel]"),
    ).toHaveLength(11);
  },
);

it("renders the Certifications and Skills sections with their h2", () => {
  const { container } = render(<Home />);
  expect(
    container.querySelector("section#certifications h2")?.textContent,
  ).toContain("Proof,");
  expect(
    container.querySelectorAll("section#certifications ul > li"),
  ).toHaveLength(5);
  expect(container.querySelector("section#skills h2")?.textContent).toContain(
    "The toolbox.",
  );
  expect(container.querySelectorAll("section#skills dl > div")).toHaveLength(8);
});

it("renders the Contact section with its h2 and three links inside #contact", () => {
  const { container } = render(<Home />);
  expect(container.querySelector("footer#contact h2")?.textContent).toBe(
    "You made it to the end. Say hi.",
  );
  expect(container.querySelectorAll("footer#contact a")).toHaveLength(3);
});

it("does not render the old Understory sections", () => {
  const { container } = render(<Home />);
  for (const id of ["work", "research", "highlights", "log", "faq"]) {
    expect(container.querySelector(`#${id}`), id).toBeNull();
  }
  expect(
    screen.queryByRole("list", { name: "Technologies I work with" }),
  ).toBeNull();
  expect(screen.queryByLabelText("Technologies I work with")).toBeNull();
});
