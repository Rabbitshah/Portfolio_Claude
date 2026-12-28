import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { Footer } from "./Footer";
import { site } from "@/lib/content";

const html = renderToStaticMarkup(<Footer />);
const css = readFileSync(
  join(process.cwd(), "src/components/Footer/Footer.module.css"),
  "utf8",
);

const count = (haystack: string, needle: string) =>
  haystack.split(needle).length - 1;

afterEach(cleanup);

describe("Footer copy", () => {
  it("has the canvas eyebrow, one h2 and no h1", () => {
    expect(html).toContain("Chapter 07 / Finish line");
    expect(count(html, "<h2")).toBe(1);
    expect(count(html, "<h1")).toBe(0);
    const h2 = html.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)?.[1] ?? "";
    expect(h2).toBe("You made it to the end. Say hi.");
  });

  it("has the hint and the copyright line from the content files", () => {
    expect(html).toContain(
      "Move your mouse across the grid: tyre marks in pixels",
    );
    expect(html).toContain(`© ${site.name} · ${site.location.city}, IN`);
    // the page owns the one contentinfo landmark, so the component has no <footer>
    expect(count(html, "<footer")).toBe(0);
  });
});

describe("Footer links", () => {
  it("has four pill links with the right hrefs and labels", () => {
    const links = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
    expect(links).toHaveLength(4);
    expect(links[3]?.[1]).toContain('href="#drive"');
    expect(links[3]?.[2]).toBe("Drive mode");
    expect(links[0]?.[1]).toContain(`href="mailto:${site.contact.email}"`);
    expect(links[0]?.[2]).toBe("Email me");
    expect(links[1]?.[1]).toContain(`href="${site.links.github}"`);
    expect(links[1]?.[2]).toBe("GitHub ↗");
    expect(links[2]?.[1]).toContain(
      'href="https://www.linkedin.com/in/maanav-shah-64217424a"',
    );
    expect(links[2]?.[2]).toBe("LinkedIn ↗");
  });

  it("opens only the two external links in a new tab, safely", () => {
    const links = [...html.matchAll(/<a\b([^>]*)>/g)].map((m) => m[1] ?? "");
    expect(links[0]).not.toContain("target=");
    for (const attrs of links.slice(1, 3)) {
      expect(attrs).toContain('target="_blank"');
      expect(attrs).toContain('rel="noopener noreferrer"');
    }
  });
});

describe("Footer structure", () => {
  it("has the car, the eyes, the strip and the trail", () => {
    expect(html).toMatch(/<div[^>]*data-finish-car[^>]*aria-hidden="true"/);
    expect(count(html, "data-eye")).toBe(2);
    expect(html).toMatch(/<div[^>]*data-strip[^>]*aria-hidden="true"/);
    const between = html.slice(
      html.indexOf("data-strip"),
      html.indexOf("data-trail"),
    );
    // the eight strip children, plus the opening tag of the trail div itself
    expect(count(between, "<div")).toBe(9);
    expect(html).toMatch(/<div[^>]*data-trail/);
    expect(html).toMatch(/<canvas[^>]*aria-hidden="true"/);
  });

  it("has four cars on the road and a button that pauses them", () => {
    window.matchMedia = () =>
      ({
        matches: false,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList;
    const { container } = render(<Footer />);
    const road = container.querySelector<HTMLElement>("[data-traffic]")!;
    expect(road.children).toHaveLength(4);
    expect(road.getAttribute("aria-hidden")).toBe("true");
    fireEvent.click(container.querySelector("button")!);
    expect(road.dataset.traffic).toBe("paused");
    expect(container.querySelector("button")!.textContent).toBe("Play traffic");
  });

  it("puts the pills in their own row below the headline, as in the canvas", () => {
    const rule = (selector: string) =>
      css.match(new RegExp(`\\n${selector} \\{([^}]*)\\}`))?.[1] ?? "";
    const heading = rule("\\.heading");
    expect(heading).toContain("left: var(--pad)");
    expect(heading).toContain("top: 36px");
    const links = rule("\\.links");
    expect(links).toContain("left: var(--pad)");
    expect(links).toContain("top: 124px");
    expect(links).toContain("gap: 12px");
    expect(links).not.toContain("right:");
    expect(css).not.toMatch(/right:\s*var\(--pad\);\s*top:\s*60px/);
    expect(css).toMatch(/\.primary,\s*\.outline \{[^}]*height: 52px/);
  });

  it("takes its colours from variables only", () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).not.toMatch(/\brgba?\(/);
    // a variable name such as --eye-white is fine; the colour keyword is not
    const withoutVars = css.replace(/var\(--[\w-]+\)/g, "");
    expect(withoutVars).not.toMatch(/\bwhite\b/);
    expect(css).toContain("font: 800 44px/1 var(--font-heading)");
  });

  it("never contains a phone number", () => {
    const text = html.replace(/<[^>]*>/g, " ");
    expect(text).not.toMatch(/\+?\d[\d\s-]{8,}\d/);
    expect(html).not.toContain("tel:");
  });
});

describe("Eyes", () => {
  it("moves both pupils with the pointer on a fine pointer", () => {
    window.matchMedia = (query: string) =>
      ({
        matches: query.includes("hover: hover"),
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList;
    const { container } = render(<Footer />);
    const pupils = container.querySelectorAll<HTMLElement>("[data-eye]");
    expect(pupils).toHaveLength(2);
    fireEvent.mouseMove(window, {
      clientX: window.innerWidth,
      clientY: 270,
    });
    for (const pupil of pupils) {
      expect(pupil.style.transform.replace(/\s+/g, "")).toMatch(
        /^translate\(5(\.0+)?px,4(\.0+)?px\)$/,
      );
    }
  });
});
