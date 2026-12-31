export const THEME_STORAGE_KEY = "theme";

// Runs in <head> before first paint so a saved choice never flashes the wrong theme.
// With no saved choice, CSS follows the system preference.
// TODO(phase-7): this inline script needs a nonce or hash once the CSP is added (PLAN §12).
export const themeInitScript = `try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

function flipTheme() {
  const root = document.documentElement;
  // Unset counts as night.
  const next = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = next;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Storage can be blocked; the theme still changes for this visit.
  }
}

/** Switches the theme. Where the browser can, the new one opens as a circle from `from`,
    the effect of the Animated Theme Toggler by arunachalam on 21st.dev. */
export function toggleTheme(from?: Element | { x: number; y: number } | null) {
  const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || still) return flipTheme();
  const box = from instanceof Element ? from.getBoundingClientRect() : null;
  // A point is where a pull was let go; an element is the button that was pressed.
  const point = from && !(from instanceof Element) ? from : null;
  const x =
    point?.x ?? (box ? box.left + box.width / 2 : window.innerWidth - 40);
  const y = point?.y ?? (box ? box.top + box.height / 2 : 40);
  const reach = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );
  void document
    .startViewTransition(flipTheme)
    .ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${reach}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 700,
          easing: "ease-in-out",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    // A second pull can cut the first animation short; the theme has still changed.
    .catch(() => {});
}
