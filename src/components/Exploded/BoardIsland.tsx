"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
} from "react";
import type { ExplodedBoardData } from "@/lib/content";
import styles from "./Exploded.module.css";
import { START_CAMERA, buildScene, clamp, pose } from "./scene";
import type { Camera, View } from "./scene";

const ASSEMBLED: Camera = { ...START_CAMERA, e: 0, yaw: -16, tilt: 42 };

// Page scroll that takes the board from assembled to fully apart.
const WIDE_SCROLL = 700;
const NARROW_SCROLL = 320;

const REDUCE = "(prefers-reduced-motion: reduce)";

function subscribeReduce(onChange: () => void) {
  if (typeof window.matchMedia !== "function") return () => {};
  const query = window.matchMedia(REDUCE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function readReduce() {
  if (typeof window.matchMedia !== "function") return false;
  return window.matchMedia(REDUCE).matches;
}

// The server cannot know the setting, so it renders with motion on.
const readReduceOnServer = () => false;

// `exploded` stays null until something sets it, and then follows the motion setting.
type Ui = {
  view: View;
  sel: number;
  trace: number;
  exploded: boolean | null;
};

// The WAI-ARIA tabs pattern with automatic activation: the key selects the tab and focuses it.
function tabKey(
  event: ReactKeyboardEvent<HTMLButtonElement>,
  index: number,
  count: number,
  select: (next: number) => void,
) {
  // Modified keys are browser shortcuts, such as Alt + Left for back.
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  let next: number;
  if (event.key === "ArrowRight") next = (index + 1) % count;
  else if (event.key === "ArrowLeft") next = (index - 1 + count) % count;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = count - 1;
  else return;
  event.preventDefault();
  const tab = event.currentTarget.parentElement?.children[next];
  (tab as HTMLElement | undefined)?.focus();
  select(next);
}

function advance(ui: Ui, steps: ExplodedBoardData["steps"]): Ui {
  const next = ui.trace + 1;
  const step = steps[next];
  return step ? { ...ui, trace: next, sel: step[0] } : { ...ui, trace: -1 };
}

export function BoardIsland({ board }: { board: ExplodedBoardData }) {
  const [ui, setUi] = useState<Ui>({
    view: "arch",
    sel: -1,
    trace: -1,
    exploded: null,
  });
  const [cam, setCam] = useState<Camera>(ASSEMBLED);
  const [hov, setHov] = useState(-1);
  const [decision, setDecision] = useState("");
  const rm = useSyncExternalStore(
    subscribeReduce,
    readReduce,
    readReduceOnServer,
  );
  const exploded = ui.exploded ?? rm;
  // Focus goes to one of the first two when the focused button is about to disappear.
  const explodeRef = useRef<HTMLButtonElement>(null);
  const traceRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const target = useRef<Camera>({ ...ASSEMBLED });
  const current = useRef<Camera>({ ...ASSEMBLED });
  const frame = useRef(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const still = useRef(false);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const dragged = useRef(false);

  // Eases the camera toward its target, one frame at a time.
  function go() {
    if (frame.current) return;
    function step() {
      frame.current = 0;
      const C = current.current;
      const T = target.current;
      const k = still.current ? 1 : 0.18;
      const keys = Object.keys(C) as (keyof Camera)[];
      let done = true;
      for (const q of keys) {
        C[q] += (T[q] - C[q]) * k;
        const near = q === "e" || q === "s" || q === "f" ? 0.002 : 0.1;
        if (Math.abs(T[q] - C[q]) > near) done = false;
      }
      if (done) Object.assign(C, T);
      setCam({ ...C });
      if (!done) frame.current = requestAnimationFrame(step);
    }
    frame.current = requestAnimationFrame(step);
  }

  useEffect(() => {
    still.current = rm;
  }, [rm]);

  useEffect(() => {
    // Below the wide layout, a picked layer is zoomed only as far as it still fits the screen.
    const wide = window.matchMedia?.("(min-width: 1360px)").matches;
    const widest = wide ? Infinity : 740;
    Object.assign(
      target.current,
      pose(board, ui.view, ui.sel, exploded, widest),
    );
    go();
  }, [board, ui.view, ui.sel, exploded]);

  // The trace moves on by itself, unless motion is reduced.
  useEffect(() => {
    if (ui.trace < 0 || rm) return;
    const next = () => {
      const last = ui.trace + 1 >= board.steps.length;
      if (last && document.activeElement === nextRef.current) {
        traceRef.current?.focus();
      }
      setUi((u) => advance(u, board.steps));
    };
    const timer = setTimeout(next, 2200);
    return () => clearTimeout(timer);
  }, [board, ui.trace, rm]);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, []);

  // Scrolling down takes the board apart and scrolling up puts it back. It follows the page, so
  // the wheel is never captured. With reduced motion the board starts apart and stays still.
  useEffect(() => {
    if (rm) {
      target.current.e = 1;
      go();
      return;
    }
    let last = 0;
    const onScroll = () => {
      const wide = window.matchMedia?.("(min-width: 1360px)").matches;
      const y = Math.max(0, window.scrollY);
      const page = document.documentElement.scrollHeight;
      const room = page - window.innerHeight;
      let distance = wide ? WIDE_SCROLL : NARROW_SCROLL;
      if (room > 0) distance = Math.min(distance, room);
      // A screen tall enough to show the whole page has nothing to scroll, so open the board.
      const p = page > 0 && room <= 0 ? 1 : clamp(y / distance, 0, 1);
      const T = target.current;
      // Never move against the scroll, so a board opened by a button does not close on the way down.
      const e = y >= last ? Math.max(T.e, p) : Math.min(T.e, p);
      last = y;
      if (e === T.e) return;
      T.e = e;
      // Small steps follow the finger exactly. A big jump, after a button, eases instead.
      if (Math.abs(e - current.current.e) < 0.25) current.current.e = e;
      const open = e > 0.2;
      // A closed board hides the arrows, so a running trace stops with it.
      setUi((u) => ({ ...u, exploded: open, trace: open ? u.trace : -1 }));
      go();
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [rm]);

  // A two-finger sideways swipe turns the board. Mostly-vertical movement stays with the page.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (event: WheelEvent) => {
      // Ctrl + wheel (and trackpad pinch) is the browser's zoom.
      if (event.ctrlKey) return;
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      // Also stops the sideways swipe from going back a page.
      event.preventDefault();
      target.current.yaw += event.deltaX * 0.25;
      current.current.yaw = target.current.yaw;
      go();
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, []);

  function arrowKeys(event: ReactKeyboardEvent) {
    if (event.target !== event.currentTarget) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [25, 0],
      ArrowRight: [-25, 0],
      ArrowUp: [0, -8],
      ArrowDown: [0, 8],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    turn(...move);
  }

  function setExplode(value: boolean) {
    target.current.e = value ? 1 : 0;
    setUi((u) => ({ ...u, exploded: value }));
    go();
  }

  function pick(i: number) {
    const sel = ui.sel === i ? -1 : i;
    const open = sel >= 0;
    if (open) {
      target.current.e = 1;
    }
    setUi((u) => ({ ...u, sel, trace: -1, exploded: open || u.exploded }));
    go();
  }

  function showView(view: View) {
    setUi((u) => ({ ...u, view, sel: -1, trace: -1 }));
    setHov(-1);
  }

  function startTrace() {
    const first = board.steps[0]![0];
    target.current.e = 1;
    setUi((u) => ({ ...u, trace: 0, sel: first, exploded: true }));
    go();
  }

  function turn(yaw: number, tilt: number) {
    target.current.yaw += yaw;
    target.current.tilt = clamp(target.current.tilt + tilt, 0, 80);
    go();
  }

  function dragDown(event: ReactPointerEvent) {
    dragged.current = false;
    const tag = (event.target as HTMLElement).tagName;
    if (tag === "INPUT" || tag === "BUTTON") return;
    drag.current = { x: event.clientX, y: event.clientY, moved: false };
  }

  function dragMove(event: ReactPointerEvent) {
    const from = drag.current;
    if (!from) return;
    const dx = event.clientX - from.x;
    const dy = event.clientY - from.y;
    // The pointer is captured only once it really moves, so a plain click still reaches a tile.
    if (!from.moved) {
      if (Math.hypot(dx, dy) < 4) return;
      dragged.current = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
    drag.current = { x: event.clientX, y: event.clientY, moved: true };
    const T = target.current;
    T.yaw -= dx * 0.4;
    T.tilt = clamp(T.tilt - dy * 0.3, 0, 80);
    current.current.yaw = T.yaw;
    current.current.tilt = T.tilt;
    setCam({ ...current.current });
  }

  function dragUp() {
    drag.current = null;
  }

  const arch = ui.view === "arch";
  const list = arch ? board.arch : board.screen;
  const views: [View, string][] = [
    ["arch", "Architecture"],
    ["screen", board.screenLabel],
  ];
  const scene = buildScene(board, { ...ui, exploded, hov, rm, cam });
  const shown = ui.sel >= 0 ? ui.sel : hov;
  const detail = list[shown];
  const step = board.steps[ui.trace];

  let decisionText = "Nothing is saved until you click";
  if (decision) {
    decisionText = `Clicked: ${decision} (demo only, nothing is saved)`;
  }

  let detailNum = "--";
  let detailName = "Pick a layer";
  let detailWhat =
    "Click a layer, or a tab above, to focus on it. Hover a layer to preview it.";
  if (detail) {
    detailNum = `0${shown + 1}`;
    detailName = detail.name;
    detailWhat = detail.what;
  }

  const explodeLabel = exploded ? "Put it back together" : "Explode it";
  const techLabel = arch ? "TECH" : "WHAT IT SHOWS";

  const composer = (
    <>
      <div className={styles.composeRow}>
        <input
          type="text"
          maxLength={4000}
          placeholder="Ask Jarvis…"
          aria-label="Message to Jarvis"
          onClick={(event) => event.stopPropagation()}
          className={styles.input}
        />
        <span className={styles.send}>Send</span>
      </div>
      <div className={styles.hint}>
        Enter to send · Shift+Enter for a new line
      </div>
    </>
  );

  const confirm = (
    <div className={styles.confirmRow}>
      <button
        type="button"
        className={styles.save}
        onClick={(event) => {
          event.stopPropagation();
          setDecision("Save");
        }}
      >
        Save
      </button>
      <button
        type="button"
        className={styles.dontSave}
        onClick={(event) => {
          event.stopPropagation();
          setDecision("Don't save");
        }}
      >
        Don&apos;t save
      </button>
      <span className={styles.decision}>{decisionText}</span>
    </div>
  );

  return (
    <>
      <div className={`${styles.caption} ${styles.jsOnly}`}>
        {board.captions[ui.view]}
      </div>

      <div
        ref={stageRef}
        className={styles.stage}
        role="group"
        aria-label="Project layers. Arrow keys turn and tilt the board."
        tabIndex={0}
        onKeyDown={arrowKeys}
        onPointerDown={dragDown}
        onPointerMove={dragMove}
        onPointerUp={dragUp}
        onPointerCancel={dragUp}
      >
        <div
          className={styles.scaler}
          style={{ "--closed": 1 - cam.e } as CSSProperties}
        >
          <div className={styles.stageBox} style={scene.stage}>
            <div className={styles.plate} style={scene.plate} />
            {scene.lines.map((line, i) => (
              <div key={i} style={line.style}>
                {line.head && <div style={line.head} />}
              </div>
            ))}
            {scene.layers.map((l, i) => (
              <div
                key={`${ui.view}-${i}`}
                className={styles.tile}
                style={l.style}
                onClick={() => {
                  if (!dragged.current) pick(i);
                }}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setHov(i);
                }}
                onPointerLeave={() => setHov(-1)}
              >
                <div className={styles.tileHead}>
                  <span>LAYER {l.num}</span>
                  <span className={styles.tilePath}>{l.path}</span>
                </div>
                <div>
                  <div
                    className={styles.tileName}
                    style={{ fontSize: `${l.nameSize}px` }}
                  >
                    {l.layer.name}
                  </div>
                  {l.compose && (
                    <div className={styles.tileLive}>{composer}</div>
                  )}
                  {l.confirm && (
                    <div className={styles.tileLive}>{confirm}</div>
                  )}
                  {!l.compose && !l.confirm && l.tall && (
                    <div
                      className={styles.tileShort}
                      style={{ maxWidth: l.maxw }}
                    >
                      {l.layer.short}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={`${styles.controls} ${styles.jsOnly}`}>
        <div className={styles.controlsRow}>
          <button
            ref={explodeRef}
            type="button"
            className={styles.explode}
            aria-pressed={exploded}
            onClick={() => setExplode(!exploded)}
          >
            {explodeLabel}
          </button>
          {ui.sel >= 0 && (
            <button
              type="button"
              className={styles.plainButton}
              onClick={() => {
                explodeRef.current?.focus();
                setUi((u) => ({ ...u, sel: -1, trace: -1 }));
              }}
            >
              Back to overview
            </button>
          )}
          {arch && (
            <button
              ref={traceRef}
              type="button"
              className={styles.trace}
              onClick={() => startTrace()}
            >
              {board.traceLabel}
            </button>
          )}
          {ui.trace >= 0 && (
            <button
              ref={nextRef}
              type="button"
              className={styles.plainButton}
              onClick={() => {
                if (ui.trace + 1 >= board.steps.length) {
                  traceRef.current?.focus();
                }
                setUi((u) => advance(u, board.steps));
              }}
            >
              Next step
            </button>
          )}
        </div>
      </div>

      <section className={`${styles.panel} ${styles.jsOnly}`}>
        <div role="tablist" aria-label="View" className={styles.views}>
          {views.map(([view, label], i) => (
            <button
              key={view}
              type="button"
              role="tab"
              aria-selected={ui.view === view}
              tabIndex={ui.view === view ? 0 : -1}
              className={styles.viewTab}
              onClick={() => showView(view)}
              onKeyDown={(event) =>
                tabKey(event, i, views.length, (next) => {
                  // Showing the current view again would clear the selected layer.
                  const to = views[next]![0];
                  if (to !== ui.view) showView(to);
                })
              }
            >
              {label}
            </button>
          ))}
        </div>
        <div role="tablist" aria-label="Layers" className={styles.tabs}>
          {list.map((layer, i) => (
            <button
              key={layer.name}
              type="button"
              role="tab"
              aria-selected={ui.sel === i}
              tabIndex={i === Math.max(ui.sel, 0) ? 0 : -1}
              className={styles.layerTab}
              onClick={() => pick(i)}
              onKeyDown={(event) =>
                tabKey(event, i, list.length, (next) => {
                  // pick() toggles, so the layer already selected only stops the trace.
                  if (next !== ui.sel) pick(next);
                  else setUi((u) => ({ ...u, trace: -1 }));
                })
              }
            >
              {layer.name}
            </button>
          ))}
        </div>

        <div className={styles.detail}>
          <div className={styles.detailNum}>LAYER {detailNum}</div>
          <h2 className={styles.detailName}>{detailName}</h2>
          <p className={styles.what}>{detailWhat}</p>
          {!arch && detail?.name === "Composer" && (
            <div className={styles.panelLive}>{composer}</div>
          )}
          {!arch && detail?.name === "Save to memory?" && (
            <div className={styles.panelLive}>{confirm}</div>
          )}
          <div className={styles.label}>{techLabel}</div>
          <ul className={styles.tech}>
            {detail?.tech.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {detail?.paths.length !== 0 && (
            <>
              <div className={styles.label}>WHERE IT LIVES</div>
              <div className={styles.paths}>
                {detail?.paths.map((path) => (
                  <code key={path}>{path}</code>
                ))}
              </div>
            </>
          )}
          <p className={styles.note}>{detail?.note}</p>
        </div>

        {/* Always mounted, so screen readers hear every change of its text. */}
        <div role="status" aria-live="polite" className={styles.status}>
          {step && (
            <>
              <span className={styles.stepCount}>
                STEP {ui.trace + 1} OF {board.steps.length}
              </span>
              <br />
              {step[1]}
            </>
          )}
        </div>
      </section>
    </>
  );
}
