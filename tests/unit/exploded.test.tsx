import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { ExplodedBoard } from "@/components/Exploded/ExplodedBoard";
import { PAGES_LIVE } from "@/components/SiteNav/navItems";
import { explodedBoards } from "@/lib/content";
import { explodedSchema, parseContent } from "@/lib/content/schemas";

// The header back link goes home while the gallery section is not on `/`.
const back = PAGES_LIVE.gallery
  ? ["PROJECTS", "/#projects"]
  : ["Back to home", "/"];
const backLink = (doc: Document) =>
  Array.from(doc.querySelectorAll("header a")).map((a) => [
    a.textContent,
    a.getAttribute("href"),
  ]);

const board = explodedBoards.find((entry) => entry.slug === "jarvis")!;
const parse = (data: unknown) =>
  parseContent("exploded", "explodedBoards", explodedSchema, data);

afterEach(cleanup);

describe("exploded board data", () => {
  it("rejects an empty layer name in either view", () => {
    for (const view of ["arch", "screen"] as const) {
      const layers = board[view].map((layer, index) =>
        index === 0 ? { ...layer, name: "" } : layer,
      );
      expect(() => parse([{ ...board, [view]: layers }])).toThrow(
        /content\/exploded\.ts[\s\S]*name/,
      );
    }
  });

  it("rejects a trace step or an edge that points at no layer", () => {
    expect(() => parse([{ ...board, steps: [[99, "x"]] }])).toThrow(/steps/);
    expect(() => parse([{ ...board, edges: [[0, 99]] }])).toThrow(/edges/);
  });

  it("rejects a missing or empty trace button label", () => {
    for (const traceLabel of [undefined, ""]) {
      expect(() => parse([{ ...board, traceLabel }])).toThrow(/traceLabel/);
    }
  });
});

describe("trace button label", () => {
  it.each([
    ["jarvis", "Trace a question"],
    ["ecotracker", "Trace a log entry"],
    ["mafia-night", "Trace a vote"],
  ])("is right on the %s board", (slug, name) => {
    const entry = explodedBoards.find((item) => item.slug === slug)!;
    render(<ExplodedBoard board={entry} />);
    expect(screen.getByRole("button", { name })).toBeTruthy();
  });
});

describe("ExplodedBoard", () => {
  it("has every layer name, one h1 and the back link in the server HTML", () => {
    const html = renderToString(<ExplodedBoard board={board} />);
    const doc = new DOMParser().parseFromString(html, "text/html");
    for (const layer of [...board.arch, ...board.screen]) {
      expect(doc.body.textContent).toContain(layer.name);
    }
    expect(doc.querySelectorAll("h1")).toHaveLength(1);
    expect(doc.querySelector("h1")?.textContent).toBe("Jarvis, taken apart.");
    expect(backLink(doc)).toEqual([back]);
  });

  it("renders the EcoTracker board without any TODO text", () => {
    const eco = explodedBoards.find((entry) => entry.slug === "ecotracker")!;
    const html = renderToString(<ExplodedBoard board={eco} />);
    const doc = new DOMParser().parseFromString(html, "text/html");
    for (const name of [
      "Web UI",
      "API client",
      "REST API and auth",
      "Carbon logic",
      "Database",
      "CSV import",
    ]) {
      expect(doc.body.textContent).toContain(name);
    }
    expect(doc.querySelectorAll("h1")).toHaveLength(1);
    expect(doc.querySelector("h1")?.textContent).toBe(
      "EcoTracker, taken apart.",
    );
    expect(backLink(doc)).toEqual([back]);
    expect(JSON.stringify(eco)).not.toContain("TODO");

    render(<ExplodedBoard board={eco} />);
    fireEvent.click(screen.getByRole("tab", { name: "Screens" }));
    expect(screen.getByRole("tab", { name: "Log form" })).toBeTruthy();
  });

  it("renders the Mafia Night board and leaves missing content out", () => {
    const mafia = explodedBoards.find((entry) => entry.slug === "mafia-night")!;
    const html = renderToString(<ExplodedBoard board={mafia} />);
    const doc = new DOMParser().parseFromString(html, "text/html");
    for (const name of [
      "Game screens",
      "Client connection",
      "Game server",
      "Game engine",
      "Voice",
    ]) {
      expect(doc.body.textContent).toContain(name);
    }
    expect(doc.querySelectorAll("h1")).toHaveLength(1);
    expect(doc.querySelector("h1")?.textContent).toBe(
      "Mafia Night, taken apart.",
    );
    expect(backLink(doc)).toEqual([back]);
    expect(JSON.stringify(mafia)).not.toContain("TODO");

    render(<ExplodedBoard board={mafia} />);
    // The view tab comes before the layer tab of the same name.
    fireEvent.click(screen.getAllByRole("tab", { name: "Game screens" })[0]!);
    expect(screen.getByRole("tab", { name: "Role card" })).toBeTruthy();
  });

  it("hides the file list for a screen with no known file", () => {
    const mafia = explodedBoards.find((entry) => entry.slug === "mafia-night")!;
    render(<ExplodedBoard board={mafia} />);
    // The view tab comes before the layer tab of the same name.
    fireEvent.click(screen.getAllByRole("tab", { name: "Game screens" })[0]!);
    fireEvent.click(screen.getByRole("tab", { name: "Join" }));
    expect(screen.getByText("WHERE IT LIVES")).toBeTruthy();
    fireEvent.click(screen.getByRole("tab", { name: "Night" }));
    expect(screen.queryByText("WHERE IT LIVES")).toBeNull();
  });

  it("focuses a layer, explodes, switches view and steps through the trace", () => {
    render(<ExplodedBoard board={board} />);

    fireEvent.click(screen.getByRole("tab", { name: "Voice" }));
    expect(
      screen.getByRole("tab", { name: "Voice" }).getAttribute("aria-selected"),
    ).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Back to overview" }));

    fireEvent.click(
      screen.getByRole("button", { name: "Put it back together" }),
    );
    expect(screen.getByRole("button", { name: "Explode it" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Trace a question" }));
    expect(screen.getByRole("status").textContent).toContain("STEP 1 OF 9");
    fireEvent.click(screen.getByRole("button", { name: "Next step" }));
    expect(screen.getByRole("status").textContent).toContain("STEP 2 OF 9");

    fireEvent.click(screen.getByRole("tab", { name: "Chat screen" }));
    expect(screen.getByRole("tab", { name: "Composer" })).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Trace a question" }),
    ).toBeNull();
  });
});
