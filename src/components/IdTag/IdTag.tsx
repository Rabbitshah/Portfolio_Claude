"use client";

// Ported from docs/design/canvas/Hero-ID-Tag.dc.html.
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { PointerEvent, ReactNode } from "react";
import Link from "next/link";
import { toggleTheme } from "@/lib/theme";
import styles from "./IdTag.module.css";
import { createTag } from "./engine";
import type { Spot, Tag } from "./engine";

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

const LINES = {
  a: ["SOFTWARE", "DEVELOPMENT", "ENGINEER."],
  b: [
    "I build software",
    "products that are fast,",
    "intelligent, and",
    "production-ready.",
  ],
};

const STEPS = [
  "Section 1 · card front",
  "Section 2 · card flips to back",
  "Card flips to front again",
  "Past section 2 · card hidden",
];

const FLIP = [0, 180, 360, 360];

// The day and night pictures are stacked, and the theme cross-fades between them.
const front = (
  <>
    <span className={styles.band}>PIT PASS · THE CIRCUIT</span>
    <span className={styles.photo}>
      <span className={`${styles.shot} ${styles.frontDay}`} />
      <span className={`${styles.shot} ${styles.frontNight}`} />
    </span>
    <span className={styles.who}>
      <span className={styles.name} data-tag-name="">
        MAANAV SHAH
      </span>
      <span className={styles.role}>SDE</span>
    </span>
    <span className={styles.barcode} data-tag-barcode="" />
  </>
);

const back = (
  <>
    <span className={`${styles.shot} ${styles.backDay}`} />
    <span className={`${styles.shot} ${styles.backNight}`} />
    <span className={styles.backName}>MAANAV SHAH</span>
  </>
);

// Below this the card stands still in the page, so it has no scroll steps.
const STILL_CARD = "(max-width: 1099px), (hover: none)";

// The mockup's steps as page scroll. 0: the hero. 1 and 2: the first and second half of the next
// section, as the middle of the screen crosses it. 3: past it, lifted before the section after
// it can slide under the card, whose lower edge is at `cardBottom`.
function stepFor(next: DOMRect, viewHeight: number, cardBottom: number) {
  const passed = (viewHeight / 2 - next.top) / (next.height || 1);
  if (passed <= 0) return 0;
  if (passed >= 1 || next.bottom <= cardBottom) return 3;
  return passed < 0.5 ? 1 : 2;
}

// Straight cracks running out from the finger, with two broken rings.
const CRACK = [
  "M0 0L40-70L55-150L120-290",
  "M0 0L95-35L150-90L300-130",
  "M0 0L80 30L170 40L300 110",
  "M0 0L45 95L110 180L130 300",
  "M0 0L-30 100L-20 190L-80 300",
  "M0 0L-95 50L-180 120L-300 150",
  "M0 0L-100-20L-190-10L-300-70",
  "M0 0L-50-85L-130-160L-150-300",
  "M40-70L95-35L80 30L45 95L-30 100L-95 50L-100-20L-50-85Z",
  "M55-150L150-90L170 40L110 180L-20 190L-180 120L-190-10L-130-160Z",
].join("");

/** `hero` is the home page: the big title first, one link, and steps driven by scroll. */
export function IdTag({ hero = false }: { hero?: boolean }) {
  const [step, setStep] = useState(0);
  const [text, setText] = useState<"a" | "b">("a");
  const [gen, setGen] = useState(0);
  const [smashed, setSmashed] = useState(false);
  const [shake, setShake] = useState(false);
  const [impact, setImpact] = useState<Spot | null>(null);
  const rm = useSyncExternalStore(
    subscribeReduce,
    readReduce,
    readReduceOnServer,
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const hangRef = useRef<HTMLDivElement>(null);
  const stepRef = useRef(0);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const cardRef = useRef<HTMLButtonElement>(null);
  const ropeRef = useRef<SVGPathElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const tag = useRef<Tag | null>(null);
  const still = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const swapLine = useCallback(() => {
    setText((t) => (t === "a" ? "b" : "a"));
    setGen((g) => g + 1);
  }, []);

  useEffect(() => {
    const later = (fn: () => void, ms: number) => {
      timers.current.push(setTimeout(fn, ms));
    };
    const made = createTag(
      {
        stage: hero ? hangRef.current! : stageRef.current!,
        card: cardRef.current!,
        rope: ropeRef.current!,
        glass: glassRef.current!,
      },
      {
        isStill: () => still.current,
        canSmash: () => stepRef.current === 0,
        onPull: () => toggleTheme(pointer.current),
        onCrash: (at) => {
          setShake(true);
          setImpact(at);
          later(() => {
            setShake(false);
            setImpact(null);
          }, 460);
          // The cracked glass holds with the old line behind it, then the shards fall.
          later(() => {
            swapLine();
            setSmashed(true);
            made.dropGlass(at);
          }, 560);
          later(() => made.endCrash(), 2500);
        },
      },
    );
    tag.current = made;
    const pending = timers.current;
    return () => {
      made.destroy();
      pending.forEach(clearTimeout);
    };
  }, [swapLine, hero]);

  const goStep = useCallback((n: number) => {
    stepRef.current = n;
    setStep(n);
    tag.current?.setLift(n === 3);
  }, []);

  // Declared after the effect that makes the tag, so the tag exists here.
  useEffect(() => {
    if (!hero || typeof window.matchMedia !== "function") return;
    const onScroll = () => {
      const hang = hangRef.current;
      const next = hang?.closest("main")?.children[1];
      const stands = window.matchMedia(STILL_CARD).matches;
      let n = 0;
      if (hang && next && !stands) {
        // The card ends 442px down the 1440px board.
        const board = hang.getBoundingClientRect();
        const cardBottom = board.top + (442 * board.width) / 1440;
        n = stepFor(
          next.getBoundingClientRect(),
          window.innerHeight,
          cardBottom,
        );
      }
      if (n !== stepRef.current) goStep(n);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [hero, goStep]);

  // Turning reduced motion on puts the tag back at rest and removes the glass.
  useEffect(() => {
    still.current = rm;
    if (!rm) return;
    timers.current.forEach(clearTimeout);
    tag.current?.reset();
  }, [rm]);

  // Touch screens cannot fling the card, so a long press on the hero breaks the glass.
  const [crack, setCrack] = useState<Spot | null>(null);
  const hold = useRef<{
    x: number;
    y: number;
    timer: ReturnType<typeof setTimeout>;
  } | null>(null);

  const endHold = useCallback(() => {
    if (hold.current) clearTimeout(hold.current.timer);
    hold.current = null;
  }, []);
  useEffect(() => endHold, [endHold]);

  const breakByHold = useCallback(
    (at: Spot) => {
      endHold();
      navigator.vibrate?.(30);
      swapLine();
      if (still.current) return;
      setCrack(at);
      setShake(true);
      timers.current.push(
        setTimeout(() => setShake(false), 460),
        setTimeout(() => setCrack(null), 750),
      );
    },
    [endHold, swapLine],
  );

  const onHoldStart = (event: PointerEvent<HTMLDivElement>) => {
    if (!hero || !window.matchMedia?.(STILL_CARD).matches) return;
    if ((event.target as Element).closest("a, button")) return;
    const box = event.currentTarget.getBoundingClientRect();
    const zoom = box.width / event.currentTarget.offsetWidth || 1;
    const at = {
      x: (event.clientX - box.left) / zoom,
      y: (event.clientY - box.top) / zoom,
    };
    endHold();
    hold.current = {
      x: event.clientX,
      y: event.clientY,
      timer: setTimeout(() => breakByHold(at), 550),
    };
  };

  // One side of the card: whole, or in two halves while a smash lands.
  const card = (content: ReactNode) =>
    impact && !rm ? (
      <>
        <span className={`${styles.face} ${styles.halfTop}`}>{content}</span>
        <span className={`${styles.face} ${styles.halfBottom}`}>{content}</span>
      </>
    ) : (
      <span className={styles.face}>{content}</span>
    );

  const lines = LINES[text];
  const total = lines.join("").length;
  const before = lines.map((_, i) => lines.slice(0, i).join("").length);
  const hint = rm
    ? "Reduced motion is on. The tag is still and the glass never breaks. Use the button to swap the line."
    : smashed
      ? "Smash again for the other line. Pull down to switch light and dark."
      : "Fling the card into the screen to break the glass. Pull it straight down and let go to switch light and dark. Nothing happens until you do.";

  // The rope and the card. On the home page they hang in a layer of their own, fixed to the
  // screen, so the card stays in view for the steps that follow the hero.
  const hanging = (
    <>
      {impact && !rm && (
        <>
          <div aria-hidden="true" className={styles.flash} />
          <div
            aria-hidden="true"
            className={styles.ring}
            style={{ left: impact.x - 70, top: impact.y - 70 }}
          />
          <div
            aria-hidden="true"
            className={styles.ringInner}
            style={{ left: impact.x - 45, top: impact.y - 45 }}
          />
        </>
      )}
      <svg
        aria-hidden="true"
        width="1440"
        height="900"
        viewBox="0 0 1440 900"
        className={styles.ropeLayer}
      >
        <path ref={ropeRef} d="M1120 -210 L1120 170" className={styles.rope} />
      </svg>

      {/* A click with no pointer behind it (detail 0) is the keyboard: it works the switch. */}
      <button
        ref={cardRef}
        type="button"
        aria-label="Pull-cord ID tag: Maanav Shah, SDE. Pull it down to switch light and dark mode."
        className={styles.card}
        // Lifted off screen: out of the tab order and the accessibility tree.
        inert={step === 3}
        onClick={(event) => {
          if (event.detail === 0) toggleTheme(event.currentTarget);
        }}
        onPointerMoveCapture={(event) => {
          pointer.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerUpCapture={(event) => {
          pointer.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerDown={(event) => {
          if (tag.current?.down(event.clientX, event.clientY)) {
            event.currentTarget.setPointerCapture?.(event.pointerId);
          }
        }}
        onPointerMove={(event) =>
          tag.current?.move(event.clientX, event.clientY)
        }
        onPointerUp={() => tag.current?.up()}
        onPointerCancel={() => tag.current?.up()}
      >
        <span className={styles.clip} />
        {/* The button's label says all of this, and only one side shows at a time. */}
        <span
          data-flip=""
          aria-hidden="true"
          className={styles.flip}
          data-side={FLIP[step] === 180 ? "back" : "front"}
          style={{ transform: `rotateY(${FLIP[step]}deg)` }}
        >
          <span className={styles.side}>{card(front)}</span>
          <span className={`${styles.side} ${styles.back}`}>{card(back)}</span>
        </span>
      </button>

      <div
        ref={glassRef}
        data-glass=""
        aria-hidden="true"
        className={styles.glass}
      />
    </>
  );

  return (
    <div
      className={hero ? `${styles.root} ${styles.hero}` : styles.root}
      data-id-tag=""
      data-broken={hero && text === "b" ? "" : undefined}
      data-at-top={step === 0 ? "" : undefined}
      onPointerDown={onHoldStart}
      onPointerMove={(event) => {
        const h = hold.current;
        if (h && Math.hypot(event.clientX - h.x, event.clientY - h.y) > 10)
          endHold();
      }}
      onPointerUp={endHold}
      // The browser cancels the pointer when the finger starts to scroll.
      onPointerCancel={endHold}
      onContextMenu={(event) => {
        if (hero && window.matchMedia?.(STILL_CARD).matches)
          event.preventDefault();
      }}
    >
      {crack && (
        <svg
          aria-hidden="true"
          className={styles.crack}
          style={{ left: crack.x - 300, top: crack.y - 300 }}
          viewBox="-300 -300 600 600"
        >
          <path d={CRACK} />
        </svg>
      )}
      <div ref={stageRef} className={styles.stage}>
        <div className={styles.board}>
          <h1
            id={hero ? "hero-title" : undefined}
            aria-label={lines.join(" ")}
            className={`${styles.title} ${text === "a" ? styles.titleA : styles.titleB} ${shake && !rm ? styles.shake : ""}`}
          >
            {lines.map((line, row) => (
              <span key={`${gen}-${row}`} className={styles.line}>
                {line.split("").map((ch, col) => {
                  const i = before[row]! + col;
                  return (
                    <span
                      key={col}
                      aria-hidden="true"
                      className={`${styles.letter} ${i === total - 1 ? styles.last : ""}`}
                      style={{
                        animationDelay: `${gen === 0 ? i * 14 : 200 + i * 14}ms`,
                      }}
                    >
                      {ch}
                    </span>
                  );
                })}
              </span>
            ))}
          </h1>

          {hero && (
            <Link href="/#contact" className={styles.hi}>
              Say hi
            </Link>
          )}

          {!hero && hanging}
        </div>
      </div>

      {hero && (
        <div className={styles.hang}>
          <div ref={hangRef} className={styles.hangBoard}>
            {hanging}
          </div>
        </div>
      )}

      {rm && hero && (
        <button type="button" className={styles.control} onClick={swapLine}>
          Show the other line
        </button>
      )}

      {rm && !hero && (
        <p className={styles.plain}>
          I build software products that are fast, intelligent, and
          production-ready.
        </p>
      )}
      <p className={styles.hint}>{hint}</p>
      {hero && (
        <button
          type="button"
          className={styles.holdHint}
          // The keyboard has no press and hold, so Enter works it.
          onClick={(event) => {
            if (event.detail === 0) swapLine();
          }}
          onPointerDown={() => {
            endHold();
            hold.current = {
              x: 0,
              y: 0,
              timer: setTimeout(() => breakByHold({ x: 160, y: 200 }), 550),
            };
          }}
          onPointerMove={(event) => event.stopPropagation()}
        >
          {text === "a" ? "Press and hold to see more" : "Press and hold to go back"}
        </button>
      )}
      {!hero && (
        <div className={styles.controls}>
          <button
            type="button"
            className={styles.control}
            onClick={() => goStep(Math.max(0, step - 1))}
          >
            Scroll ↑
          </button>

          <button
            type="button"
            className={styles.control}
            onClick={() => goStep(Math.min(3, step + 1))}
          >
            Scroll ↓
          </button>
          <span className={styles.stepLabel}>{STEPS[step]}</span>
          {rm ? (
            <button type="button" className={styles.control} onClick={swapLine}>
              Show the other line
            </button>
          ) : (
            <button
              type="button"
              className={styles.control}
              onClick={() => tag.current?.crash({ x: 520, y: 400 })}
            >
              Smash it
            </button>
          )}
        </div>
      )}
    </div>
  );
}
