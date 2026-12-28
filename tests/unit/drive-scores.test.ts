import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadScores, sanitizeName, saveScore } from "@/lib/drive/scores";

const data = new Map<string, string>();

beforeEach(() => {
  data.clear();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  });
});

afterEach(() => vi.unstubAllGlobals());

const entry = (score: number) => ({ name: "Test Driver", score, laps: 1 });

describe("sanitizeName", () => {
  it("keeps only allowed characters, at most 12", () => {
    expect(sanitizeName("<b>Ace_1-x !</b>")).toBe("bAce_1-x b");
    expect(sanitizeName("abcdefghijklmnop")).toBe("abcdefghijkl");
    expect(sanitizeName("é!@#")).toBe("");
  });
});

describe("loadScores", () => {
  it("returns [] for missing, broken or non-array data", () => {
    expect(loadScores("oval")).toEqual([]);
    for (const raw of ["{oops", '{"score":1}', "7", "null"]) {
      data.set("circuit:scores:oval", raw);
      expect(loadScores("oval")).toEqual([]);
    }
  });

  it("drops malformed rows and returns at most five", () => {
    const rows = [null, 3, { name: "x" }, ...[6, 5, 4, 3, 2, 1].map(entry)];
    data.set("circuit:scores:oval", JSON.stringify(rows));
    expect(loadScores("oval")).toEqual([6, 5, 4, 3, 2].map(entry));
  });

  it("returns [] when storage is blocked", () => {
    vi.stubGlobal("localStorage", undefined);
    expect(loadScores("oval")).toEqual([]);
  });
});

describe("saveScore", () => {
  it("keeps the best five, best first, per track", () => {
    for (const score of [3, 9, 1, 7, 5, 8]) saveScore("oval", entry(score));
    expect(loadScores("oval")).toEqual([9, 8, 7, 5, 3].map(entry));
    expect(loadScores("esses")).toEqual([]);
  });

  it("cleans the name before storing", () => {
    saveScore("oval", { name: " <Ace> ", score: 2, laps: 0 });
    saveScore("oval", { name: "!!", score: 1, laps: 0 });
    expect(loadScores("oval").map((r) => r.name)).toEqual(["Ace", "Anonymous"]);
  });

  it("rejects a bad score or lap count", () => {
    for (const bad of [NaN, Infinity, -1]) {
      saveScore("oval", entry(bad));
      saveScore("oval", { ...entry(1), laps: bad });
    }
    expect(data.size).toBe(0);
  });

  it("never throws", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => null,
      setItem: () => {
        throw new Error("quota");
      },
    });
    expect(() => saveScore("oval", entry(1))).not.toThrow();
    expect(() => saveScore("oval", null as never)).not.toThrow();
  });

  it("keeps the score in memory while storage is blocked", () => {
    vi.stubGlobal("localStorage", undefined);
    saveScore("hairpin", entry(4));
    saveScore("hairpin", entry(6));
    expect(loadScores("hairpin")).toEqual([6, 4].map(entry));
  });
});
