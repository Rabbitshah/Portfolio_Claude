// How an entry point tells the board page to focus its h1. The links load a new document (plain
// <a>, so next/link stays out of the home page bundle), so the mark goes through sessionStorage.
const KEY = "arrival";

export function markArrival(slug: string): void {
  try {
    window.sessionStorage.setItem(KEY, slug);
  } catch {
    // Storage blocked: the page still opens, only without the focus move.
  }
}

/** True once, for the board that was marked. */
export function takeArrival(slug: string): boolean {
  try {
    const marked = window.sessionStorage.getItem(KEY) === slug;
    window.sessionStorage.removeItem(KEY);
    return marked;
  } catch {
    return false;
  }
}

/** No way to ask counts as reduced: nothing moves. */
export const prefersStill = (): boolean =>
  typeof window.matchMedia !== "function" ||
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function go(href: string): void {
  window.location.assign(href);
}
