import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ExplodedBoard } from "@/components/Exploded/ExplodedBoard";
import { PAGES_LIVE } from "@/components/SiteNav/navItems";
import { explodedBoards, type ExplodedBoardData } from "@/lib/content";
import { explodedSchema, parseContent } from "@/lib/content/schemas";

// Records what the server hands to the client component.
const island = vi.hoisted(() => ({ board: undefined as unknown }));
vi.mock("@/components/Exploded/BoardIsland", () => ({
  BoardIsland: ({ board }: { board: unknown }) => {
    island.board = board;
    return null;
  },
}));

// The exact note of each layer. `undefined` means no note field.
const NOTES = [
  ["Web UI", undefined],
  ["REST API and auth", "IsAuthenticated is the default."],
  ["Carbon logic", "calculate_co2e is quantity times factor."],
] as const;

const eco = explodedBoards.find((entry) => entry.slug === "ecotracker")!;

describe("EcoTracker layer notes", () => {
  it("keeps only the neutral notes in the content", () => {
    for (const [name, note] of NOTES) {
      const layer = eco.arch.find((item) => item.name === name)!;
      expect(layer.note).toBe(note);
      expect("note" in layer).toBe(note !== undefined);
      expect(layer).not.toHaveProperty("limit");
    }
  });

  it("passes the same notes to the client and the server HTML", () => {
    const html = renderToString(<ExplodedBoard board={eco} />);
    const doc = new DOMParser().parseFromString(html, "text/html");
    const client = island.board as ExplodedBoardData;
    expect(client).toBe(eco);
    for (const [name, note] of NOTES) {
      const article = Array.from(doc.querySelectorAll("article")).find(
        (item) => item.querySelector("h3")?.textContent === name,
      )!;
      // The note is the only paragraph after the description.
      const paragraphs = Array.from(article.querySelectorAll("p"));
      expect(paragraphs.slice(1).map((p) => p.textContent)).toEqual(
        note === undefined ? [] : [note],
      );
    }
  });

  it("has no switch for extra notes", () => {
    expect(PAGES_LIVE).not.toHaveProperty("limits");
  });

  it("rejects a `limit` field in either view", () => {
    for (const view of ["arch", "screen"] as const) {
      const layers = eco[view].map((layer, index) =>
        index === 0 ? { ...layer, limit: "Example text." } : layer,
      );
      expect(() =>
        parseContent("exploded", "explodedBoards", explodedSchema, [
          { ...eco, [view]: layers },
        ]),
      ).toThrow(/limit/);
    }
  });
});
