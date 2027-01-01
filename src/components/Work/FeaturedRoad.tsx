"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { Dialog } from "radix-ui";
import type { FeaturedProject } from "@/lib/content";
import { markArrival, prefersStill } from "./arrival";
import { ShotImage } from "@/components/Shots/ShotImage";
import { shots } from "../../../content/shots";
import styles from "./FeaturedRoad.module.css";

// A project on the road. Featured ones open their exploded view; the rest carry a link if they
// have one.
export type RoadItem = Omit<FeaturedProject, "depth"> & {
  depth: number;
  summary?: string;
  status?: string;
  link?: { href: string; label: string } | null;
  // Set on a parked project that also has an exploded view.
  board?: boolean;
  // Set when the exploded view page only says it is coming soon.
  soon?: boolean;
};

type Props = {
  items: RoadItem[];
  children?: ReactNode;
  dimmed?: readonly string[];
};

const KEYS = ["W", "A", "S", "D"] as const;
const BARS = [
  { height: 38, hot: false },
  { height: 70, hot: true },
  { height: 52, hot: false },
  { height: 88, hot: true },
  { height: 60, hot: false },
] as const;

// Same breakpoint as the CSS that swaps the road for FeaturedList.
const NARROW = "(max-width: 899px)";

function subscribeNarrow(onChange: () => void): () => void {
  if (typeof window.matchMedia !== "function") return () => {};
  const media = window.matchMedia(NARROW);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

const isNarrow = () =>
  typeof window.matchMedia === "function" && window.matchMedia(NARROW).matches;

type Phase = "idle" | "flying" | "open" | "closing";

// Parking spots, indexed by depth: distance from the centre line, top edge and size on screen.
const SPOTS = [
  { sx: 505, top: 290, s: 0.85 },
  { sx: 500, top: 80, s: 0.68 },
  { sx: 285, top: 80, s: 0.62 },
  { sx: 105, top: 80, s: 0.55 },
  { sx: 290, top: 300, s: 0.55 },
  { sx: 285, top: 465, s: 0.5 },
] as const;

// The main frame, where the selected project walks to.
const MAIN = "translate3d(0px,200px,180px) rotateY(0deg)";

// Turns a spot on screen back into 3D. 1400 and 141 match .scene's perspective and origin.
function panelTransform(item: RoadItem, on: boolean): string {
  if (on) return MAIN;
  const spot = SPOTS[item.depth] ?? SPOTS[SPOTS.length - 1]!;
  const x = (item.side * spot.sx) / spot.s;
  const y = (spot.top - 141) / spot.s + 81;
  const z = 1400 - 1400 / spot.s;
  const turn = item.side < 0 ? 18 : -18;
  return `translate3d(${Math.round(x)}px,${Math.round(y)}px,${Math.round(z)}px) rotateY(${turn}deg)`;
}

export function FeaturedRoad({ items, children, dimmed = [] }: Props) {
  const stageRef = useRef<HTMLElement>(null);
  const [slug, setSlug] = useState<string | undefined>(
    () =>
      (items.find((it) => it.side === -1 && it.depth === 0) ?? items[0])?.slug,
  );
  const [phase, setPhase] = useState<Phase>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const narrow = useSyncExternalStore(subscribeNarrow, isNarrow, () => false);
  const selected = items.find((it) => it.slug === slug) ?? items[0];
  const away = phase !== "idle";
  const open = phase === "open" || phase === "closing";
  const row = selected
    ? selected.depth < 2
      ? 1 - selected.depth
      : selected.depth
    : 0;
  const slot = selected ? row * 2 + (selected.side < 0 ? 1 : 2) : 0;

  useEffect(() => () => clearTimeout(timer.current), []);

  // Zoom into the main frame, then open the pit pass (docs/design/canvas/Work-FlyTo.dc.html).
  function fly() {
    if (away) return;
    if (prefersStill()) {
      setPhase("open");
      return;
    }
    setPhase("flying");
    timer.current = setTimeout(() => setPhase("open"), 780);
  }

  function close() {
    if (phase === "closing") return;
    clearTimeout(timer.current);
    if (phase === "flying" || prefersStill()) {
      setPhase("idle");
      return;
    }
    setPhase("closing");
    timer.current = setTimeout(() => setPhase("idle"), 520);
  }

  function go(side: number, depth: number) {
    const target = items.find((it) => it.side === side && it.depth === depth);
    if (target) setSlug(target.slug);
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    // Buttons in children keep their own keys; nothing moves behind the dialog.
    // Only in flight: once the pit pass is open, the dialog handles Escape itself.
    if (phase === "flying" && event.key === "Escape") {
      event.preventDefault();
      close();
      event.currentTarget.focus();
      return;
    }
    if (event.target !== event.currentTarget || away || !selected) return;
    // No road on narrow screens, and modified keys belong to the browser.
    if (narrow || event.ctrlKey || event.metaKey || event.altKey) return;
    const { side, depth } = selected;
    const key = event.key.toLowerCase();
    if (key === "w" || key === "arrowup") {
      event.preventDefault();
      go(side, depth + 1);
    } else if (key === "s" || key === "arrowdown") {
      event.preventDefault();
      go(side, Math.max(0, depth - 1));
    } else if (key === "a" || key === "arrowleft") {
      event.preventDefault();
      go(-1, depth);
    } else if (key === "d" || key === "arrowright") {
      event.preventDefault();
      go(1, depth);
    } else if (key === "enter" || key === " ") {
      event.preventDefault();
      fly();
    }
  }

  return (
    <section
      ref={stageRef}
      data-gallery-stage
      tabIndex={narrow ? undefined : 0}
      aria-label={
        narrow
          ? undefined
          : "Featured projects. Use W A S D or arrow keys to move between projects, Enter to open, Escape to close."
      }
      onKeyDown={onKeyDown}
      className={styles.stage}
    >
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>
            <span className={styles.dot} />
            Chapter 03 / Gallery straight
          </p>
          <h2 className={styles.title}>Selected work</h2>
          <p className={styles.intro}>Three featured, then the pit lane.</p>
          {children}
        </div>
        <div className={styles.help}>
          <div className={styles.keys}>
            {KEYS.map((k) => (
              <span key={k} className={styles.key}>
                {k}
              </span>
            ))}
            <span className={styles.enter}>+ Enter</span>
          </div>
          <p className={styles.helpText}>
            Every project is parked on the road. Click one to bring it up front,
            click it again for its ticket. Or click here, then use W A S D and
            Enter.
          </p>
        </div>
      </header>

      <div className={styles.scene} aria-hidden="true">
        <div
          className={styles.space}
          style={away ? { transform: "translate3d(0px,-40px,220px)" } : {}}
        >
          <div className={styles.road}>
            <div className={styles.dashes} />
          </div>
          {items.map((item) => {
            const on = item.slug === selected?.slug;
            return (
              <div
                key={item.slug}
                data-panel
                data-title={item.title}
                data-on={on ? "true" : undefined}
                data-dimmed={dimmed.includes(item.slug) ? "true" : undefined}
                className={styles.panel}
                style={{
                  transform: panelTransform(item, on),
                  ...(away && !on ? { opacity: 0.25 } : {}),
                }}
                // Pointer only: keyboard users have the stage keys and the Open button.
                onClick={() => {
                  if (away) return;
                  if (on) fly();
                  else setSlug(item.slug);
                }}
              >
                <div className={styles.card} data-on={on ? "true" : undefined}>
                  <div className={styles.bar}>
                    <span className={styles.dotRed} />
                    <span className={styles.dotCyan} />
                    <span className={styles.dotGreen} />
                    <span className={styles.file}>{item.file}</span>
                  </div>
                  {shots[item.slug] ? (
                    <ShotImage
                      shot={shots[item.slug]![0]!}
                      className={styles.shot}
                    />
                  ) : (
                    <div className={styles.chart}>
                      {BARS.map((bar, i) => (
                        <div
                          key={i}
                          className={bar.hot ? styles.barHot : styles.barCold}
                          style={{ height: `${bar.height}%` }}
                        />
                      ))}
                    </div>
                  )}
                  <div className={styles.body}>
                    <div className={styles.name}>{item.title}</div>
                    <div className={styles.sub}>{item.subtitle}</div>
                    <div className={styles.stack}>{item.stack.join(" · ")}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div aria-live="polite" className={styles.pill}>
        <span className={styles.pillLabel}>SELECTED</span>
        <span data-selected className={styles.pillTitle}>
          {selected?.title}
        </span>
        <button
          type="button"
          aria-label={`Open ${selected?.title}`}
          className={styles.openBtn}
          onClick={fly}
        >
          {phase === "flying" ? "Opening…" : "Enter ↵ to open"}
        </button>
      </div>

      <Dialog.Root
        open={open}
        onOpenChange={(next) => {
          if (!next) close();
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay
            data-pit-pass
            data-closing={phase === "closing" ? "true" : undefined}
            className={styles.overlay}
          />
          <Dialog.Content
            data-pit-pass
            data-closing={phase === "closing" ? "true" : undefined}
            className={styles.dialog}
            aria-describedby={undefined}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              stageRef.current?.focus();
            }}
          >
            <div className={styles.ticket}>
              <div className={styles.ticketMain}>
                <div className={`${styles.fade} ${styles.ticketTop}`}>
                  <span className={styles.ticketKicker}>
                    PIT PASS · THE CIRCUIT
                  </span>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close pit pass"
                      className={styles.closeBtn}
                    >
                      ×
                    </button>
                  </Dialog.Close>
                </div>
                <Dialog.Title asChild>
                  <h3 className={styles.ticketTitle}>{selected?.title}</h3>
                </Dialog.Title>
                <p className={`${styles.fade} ${styles.ticketSub}`}>
                  {selected?.subtitle}
                </p>
                <p className={`${styles.fade} ${styles.ticketStack}`}>
                  {selected?.stack.join(" · ")}
                </p>
                {selected && shots[selected.slug] && (
                  <ShotImage
                    shot={shots[selected.slug]![0]!}
                    className={`${styles.fade} ${styles.ticketShot}`}
                  />
                )}
                {selected?.summary && (
                  <p className={`${styles.fade} ${styles.ticketSub}`}>
                    {selected.summary}
                  </p>
                )}
                {/* TODO(content): project status (the canvas STATUS column). */}
                <div className={`${styles.fade} ${styles.facts}`}>
                  <div>
                    <div className={styles.factLabel}>FILE</div>
                    <div className={styles.factValue}>{selected?.file}</div>
                  </div>
                  <div>
                    <div className={styles.factLabel}>GRID SLOT</div>
                    <div className={styles.factValue}>
                      P{slot} · {selected?.side === -1 ? "left" : "right"} side
                    </div>
                  </div>
                </div>
                {/* TODO(content): real screenshots of the project. */}
                <div className={`${styles.fade} ${styles.actions}`}>
                  {selected &&
                    (selected.link === undefined || selected.board) && (
                      <a
                        href={`/projects/${selected.slug}`}
                        className={styles.cta}
                        onClick={(event) => {
                          if (event.metaKey || event.ctrlKey || event.shiftKey)
                            return;
                          markArrival(selected.slug);
                        }}
                      >
                        Open exploded view
                      </a>
                    )}
                  {selected?.link && (
                    <a
                      href={selected.link.href}
                      className={styles.cta}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {selected.link.label}
                    </a>
                  )}
                  {selected?.soon && (
                    <a
                      href={`/projects/${selected.slug}`}
                      className={styles.cta}
                    >
                      Exploded view: coming soon
                    </a>
                  )}
                  {selected?.status && (
                    <span className={styles.esc}>{selected.status}</span>
                  )}
                  <span className={styles.esc}>Esc to close</span>
                </div>
              </div>
              <div
                aria-hidden="true"
                className={`${styles.fade} ${styles.stub}`}
              >
                <div className={styles.notchTop} />
                <div className={styles.notchBottom} />
                <div>
                  <div className={styles.admit}>ADMIT ONE</div>
                  <div className={styles.slot}>P{slot}</div>
                </div>
                <div className={styles.barcode} />
                <div className={styles.stubFoot}>MS · 2026</div>
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
