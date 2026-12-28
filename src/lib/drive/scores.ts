// Drive mode high scores, kept in this browser only.

export type Score = { name: string; score: number; laps: number };

const key = (trackId: string) => "circuit:scores:" + trackId;

export function sanitizeName(s: string): string {
  return String(s)
    .replace(/[^A-Za-z0-9 _-]/g, "")
    .slice(0, 12);
}

const isCount = (n: unknown) =>
  typeof n === "number" && Number.isFinite(n) && n >= 0;

function isScore(value: unknown): value is Score {
  if (typeof value !== "object" || value === null) return false;
  const { name, score, laps } = value as Record<string, unknown>;
  return typeof name === "string" && isCount(score) && isCount(laps);
}

const clean = ({ name, score, laps }: Score): Score => ({
  name: sanitizeName(name).trim() || "Anonymous",
  score,
  laps,
});

// Used only when storage refuses a write, so the score stays for this visit.
const unsaved = new Map<string, Score[]>();

export function loadScores(trackId: string): Score[] {
  const kept = unsaved.get(trackId);
  if (kept) return [...kept];
  try {
    const data: unknown = JSON.parse(
      localStorage.getItem(key(trackId)) || "[]",
    );
    return Array.isArray(data)
      ? data.filter(isScore).slice(0, 5).map(clean)
      : [];
  } catch {
    return [];
  }
}

export function saveScore(trackId: string, entry: Score): void {
  if (!isScore(entry)) return;
  const list = [...loadScores(trackId), clean(entry)]
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  try {
    localStorage.setItem(key(trackId), JSON.stringify(list));
    unsaved.delete(trackId);
  } catch {
    // Storage full or blocked.
    unsaved.set(trackId, list);
  }
}
