import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { site } from "@/lib/content";
import { Hero } from "./Hero";

const html = renderToStaticMarkup(<Hero />);

describe("Hero", () => {
  it("has one h1 that is the site headline, readable before any interaction", () => {
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain(`aria-label="${site.headline}"`);
    expect(html).toContain('id="hero-title"');
  });

  it("has one Say hi link, the card, and no track or preview controls", () => {
    expect(html.match(/href="\/#contact"/g)).toHaveLength(1);
    expect(html).toContain("Say hi");
    expect(html).toContain("Pull-cord ID tag");
    expect(html).not.toMatch(/data-car|now\.tsx|Smash it|Scroll ↓|Just read/);
  });
});
