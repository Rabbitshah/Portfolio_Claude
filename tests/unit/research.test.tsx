import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import ResearchPage, { metadata } from "@/app/research/page";
import sitemap from "@/app/sitemap";
import { SiteNav } from "@/components/SiteNav/SiteNav";
import { papers, site } from "@/lib/content";

const nav = vi.hoisted(() => ({ pathname: "/research" }));
vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
  notFound: () => {
    throw new Error("notFound");
  },
}));
vi.mock("@/env", () => ({
  env: {
    SITE_INDEXABLE: true,
    NEXT_PUBLIC_SITE_URL: "https://example.com",
  },
}));

afterEach(() => {
  cleanup();
  nav.pathname = "/research";
});

const neat = papers.find((p) => p.slug === "neat-autonomous-car")!;

describe("/research page", () => {
  it("has one h1 with the canvas headline and the NEAT venue", () => {
    render(<ResearchPage />);
    const h1 = screen.getAllByRole("heading", { level: 1 });
    expect(h1).toHaveLength(1);
    expect(h1[0]?.textContent).toBe("A car that learns the track on its own");
    expect(screen.getByText(neat.venueShort)).toBeTruthy();
  });

  it("leaves out unconfirmed figures, the paper link and the other paper", () => {
    const { container } = render(<ResearchPage />);
    const text = container.textContent ?? "";
    expect(text).not.toMatch(/97|6×|Track completion|Training time/i);
    expect(text).not.toMatch(/Read the paper|ProFolio|IJCRT/i);
    expect(text).not.toMatch(/\[(TO|CONFIRM|DOI|screenshot)/);
    const links = Array.from(container.querySelectorAll("a"));
    expect(links.map((a) => a.getAttribute("href"))).toEqual(["/#experience"]);
  });

  it("links the next chapter to the experience section", () => {
    render(<ResearchPage />);
    const link = screen.getByRole("link", {
      name: /Next: experience checkpoints/,
    });
    expect(link.getAttribute("href")).toBe("/#experience");
  });

  it("says once, in readable text, that the drawing is not measured data", () => {
    const { container } = render(<ResearchPage />);
    const note = screen.getByText("Illustration, not measured data");
    expect(
      container.textContent?.split("Illustration, not measured data"),
    ).toHaveLength(2);
    expect(note.closest("[aria-hidden]")).toBeNull();
    // Right before the drawing, so it stays next to it when the page stacks.
    expect(note.nextElementSibling?.getAttribute("aria-hidden")).toBe("true");

    const css = readFileSync(
      join(process.cwd(), "src/components/Research/Research.module.css"),
      "utf8",
    );
    const rule = css.match(/\.illustration \{([^}]*)\}/)![1]!;
    expect(
      Number(rule.match(/font: \d+ ([\d.]+)px/)![1]),
    ).toBeGreaterThanOrEqual(11.5);
    expect(rule).toMatch(/\bcolor: var\(--muted\);/);
  });

  it("sets its own description and Open Graph data", () => {
    const description =
      "A paper I co-authored uses NEAT, an evolutionary algorithm, to grow a small neural network that drives an autonomous car around a track.";
    expect(metadata.description).toBe(description);
    expect(metadata.openGraph).toMatchObject({
      type: "website",
      url: "/research",
      siteName: site.name,
      description,
      images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    });
    const { container } = render(<ResearchPage />);
    expect(container.textContent).toContain(description);
  });

  it("replays generations on the track with a labelled slider", () => {
    const { container } = render(<ResearchPage />);
    const input = screen.getByLabelText<HTMLInputElement>("Replay generations");
    const lap = container.querySelector<SVGPathElement>("[data-best-lap]")!;
    expect(input.value).toBe("50");
    fireEvent.change(input, { target: { value: "1" } });
    expect(lap.style.strokeDasharray).toBe("150 1950");
    // The first generation shows the crash only, not the later cyan run.
    const mid = container.querySelector<SVGPathElement>("[data-mid-lap]")!;
    expect(mid.style.opacity).toBe("0");
    fireEvent.change(input, { target: { value: "50" } });
    expect(lap.style.strokeDasharray).toBe("1500 600");
    expect(mid.style.strokeDasharray).toBe("640 1460");
    expect(mid.style.opacity).toBe("");
  });

  it("sets a canonical url", () => {
    expect(metadata.alternates).toEqual({ canonical: "/research" });
  });

  it("is in the sitemap", () => {
    expect(sitemap()).toContainEqual({ url: "https://example.com/research" });
  });
});

describe("RESEARCH nav link", () => {
  it("is the current page on /research only", () => {
    render(<SiteNav />);
    const current = document.querySelectorAll('[aria-current="page"]');
    expect(current).toHaveLength(1);
    expect(current[0]?.textContent).toBe("RESEARCH");
    cleanup();
    nav.pathname = "/";
    render(<SiteNav />);
    expect(document.querySelectorAll("[aria-current]")).toHaveLength(0);
  });
});
