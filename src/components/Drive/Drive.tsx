"use client";

// Drive mode, ported from docs/design/canvas/Game-Ticket.dc.html.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import Link from "next/link";
import { TRACKS, createCar, step } from "@/lib/drive/engine";
import type { Car, Keys } from "@/lib/drive/engine";
import { loadScores, sanitizeName, saveScore } from "@/lib/drive/scores";
import { steerFromTilt } from "@/lib/drive/tilt";
import { drawScene } from "./draw";
import { Wheel } from "./Wheel";
import styles from "./Drive.module.css";

type Mode = "menu" | "countdown" | "play" | "over";

type Game = {
  mode: Mode;
  track: number;
  car: Car | null;
  keys: Keys;
  touch: Keys;
  // Steering from the phone's sensors; 0 while tilt is off.
  tilt: number;
  turned: boolean;
  raf: number;
  timer: number;
  countStart: number;
  last: number;
};

type Result = {
  score: number;
  laps: number;
  top: number;
  cx: number;
  cy: number;
  // Displayed canvas size over its 960px drawing size.
  scale: number;
  canSave: boolean;
  savedRank: number | null;
};

const NAME_KEY = "circuit:name";
const ZERO_HUD = { score: 0, laps: 0, kmh: 0 };

const KEY_MAP: Record<string, "up" | "down" | "left" | "right"> = {
  w: "up",
  arrowup: "up",
  s: "down",
  arrowdown: "down",
  a: "left",
  arrowleft: "left",
  d: "right",
  arrowright: "right",
};

const HOLD_BUTTONS = [
  { key: "down", label: "Brake" },
  { key: "up", label: "Accelerate" },
] as const;

const COARSE = "(pointer: coarse)";

function subscribeCoarse(onChange: () => void) {
  const query = window.matchMedia?.(COARSE);
  query?.addEventListener("change", onChange);
  return () => query?.removeEventListener("change", onChange);
}

const isCoarse = () => window.matchMedia?.(COARSE).matches ?? false;
const never = () => () => {};

const NARROW = "(orientation: portrait) and (max-width: 600px)";

function subscribeNarrow(onChange: () => void) {
  const query = window.matchMedia?.(NARROW);
  query?.addEventListener("change", onChange);
  return () => query?.removeEventListener("change", onChange);
}

const isNarrow = () => window.matchMedia?.(NARROW).matches ?? false;

function halt(game: Game) {
  if (game.raf) cancelAnimationFrame(game.raf);
  game.raf = 0;
  if (game.timer) window.clearInterval(game.timer);
  game.timer = 0;
  game.keys = {};
  game.touch = {};
}

export function Drive({ embedded = false }: { embedded?: boolean }) {
  const Heading = embedded ? "h2" : "h1";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const againRef = useRef<HTMLButtonElement>(null);
  const game = useRef<Game>({
    mode: "menu",
    track: 0,
    car: null,
    keys: {},
    touch: {},
    tilt: 0,
    turned: false,
    raf: 0,
    timer: 0,
    countStart: 0,
    last: 0,
  });
  const [mode, setMode] = useState<Mode>("menu");
  const [trackIndex, setTrackIndex] = useState(0);
  const [hud, setHud] = useState(ZERO_HUD);
  const [count, setCount] = useState(3);
  const [name, setName] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  // Scores live in this browser, so the server render has none.
  const inBrowser = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  const coarse = useSyncExternalStore(subscribeCoarse, isCoarse, () => false);
  const [full, setFull] = useState(false);
  const [tilt, setTilt] = useState(false);
  const upright = useSyncExternalStore(subscribeNarrow, isNarrow, () => false);
  // A phone held upright gets the game turned on its side.
  const turned = full && coarse && upright;
  const [tiltNote, setTiltNote] = useState("");
  const playRef = useRef<HTMLDivElement>(null);

  // Real full screen where the browser allows it. iPhones do not, so the class below
  // also covers the window.
  // The whole page goes full screen, not the game box: browsers ignore rotation on the
  // full screen element itself.
  function enterFull() {
    setFull(true);
    if (document.fullscreenElement) return;
    void document.documentElement
      .requestFullscreen?.()
      // Android can lock the screen sideways. Elsewhere the game is rotated instead.
      .then(() => {
        const orientation = window.screen.orientation as unknown as
          { lock?: (to: string) => Promise<void> } | undefined;
        if (isCoarse()) return orientation?.lock?.("landscape");
      })
      .catch(() => {});
  }

  function exitFull() {
    setFull(false);
    // Touch screens have no controls outside full screen, so a race cannot go on there.
    if (coarse && (mode === "countdown" || mode === "play")) toMenu();
    window.screen.orientation?.unlock?.();
    if (document.fullscreenElement)
      void document.exitFullscreen?.().catch(() => {});
  }

  useEffect(() => {
    if (!full) return;
    const onChange = () => {
      if (!document.fullscreenElement) setFull(false);
    };
    document.addEventListener("fullscreenchange", onChange);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.body.style.overflow = overflow;
    };
  }, [full]);

  useEffect(() => {
    game.current.turned = turned;
  }, [turned]);

  useEffect(() => {
    if (!tilt) return;
    const g = game.current;
    let heard = false;
    const onTilt = (event: DeviceOrientationEvent) => {
      if (event.beta === null || event.gamma === null) return;
      heard = true;
      setTiltNote("");
      g.tilt = steerFromTilt(
        event.beta,
        event.gamma,
        // A game turned by us reads like a screen turned by the phone.
        g.turned ? 90 : (window.screen.orientation?.angle ?? 0),
      );
    };
    window.addEventListener("deviceorientation", onTilt);
    const wait = window.setTimeout(() => {
      if (!heard) setTiltNote("No tilt sensor found. Use the wheel.");
    }, 1500);
    return () => {
      window.removeEventListener("deviceorientation", onTilt);
      window.clearTimeout(wait);
      g.tilt = 0;
    };
  }, [tilt]);

  async function toggleTilt() {
    setTiltNote("");
    if (tilt) return setTilt(false);
    // iPhones ask first, and only straight after a tap.
    const sensor = window.DeviceOrientationEvent as unknown as
      { requestPermission?: () => Promise<string> } | undefined;
    if (sensor?.requestPermission) {
      const answer = await sensor.requestPermission().catch(() => "denied");
      if (answer !== "granted") {
        setTiltNote("Motion access was not allowed. Use the wheel.");
        return;
      }
    }
    setTilt(true);
  }

  useEffect(() => {
    const g = game.current;
    drawScene(canvasRef.current, TRACKS[g.track]!, null);
    return () => halt(g);
  }, []);

  const focusCanvas = () => canvasRef.current?.focus({ preventScroll: true });

  function crash(car: Car) {
    const g = game.current;
    const id = TRACKS[g.track]!.id;
    const score = Math.floor(car.dist / 10);
    const list = loadScores(id);
    window.clearInterval(g.timer);
    g.timer = 0;
    g.mode = "over";
    setMode("over");
    setHud({ score, laps: car.laps, kmh: 0 });
    setResult({
      score,
      laps: car.laps,
      top: Math.round(car.top * 34),
      cx: car.x,
      cy: car.y,
      scale: (canvasRef.current?.clientWidth || 960) / 960,
      canSave:
        score > 0 && (list.length < 5 || score > list[list.length - 1]!.score),
      savedRank: null,
    });
  }

  function tick(time: number) {
    const g = game.current;
    g.raf = 0;
    const dt = g.last ? Math.min((time - g.last) / 16.67, 3) : 1;
    g.last = time;
    const track = TRACKS[g.track]!;
    if (g.mode === "play" && g.car && !g.car.crashed) {
      const { keys, touch } = g;
      g.car = step(
        g.car,
        track,
        {
          up: keys.up || touch.up,
          down: keys.down || touch.down,
          left: keys.left,
          right: keys.right,
          steer: g.tilt || touch.steer,
        },
        dt,
      );
      if (g.car.crashed) crash(g.car);
    }
    drawScene(canvasRef.current, track, g.car);
    if (g.mode === "play" || g.mode === "countdown") {
      g.raf = requestAnimationFrame(tick);
    }
  }

  function pushHud() {
    const g = game.current;
    if (!g.car) return;
    setHud({
      score: Math.floor(g.car.dist / 10),
      laps: g.car.laps,
      kmh: Math.round(Math.abs(g.car.v) * 34),
    });
    if (g.mode !== "countdown") return;
    const elapsed = performance.now() - g.countStart;
    if (elapsed >= 2100) {
      g.mode = "play";
      setMode("play");
    } else {
      setCount(Math.max(0, 3 - Math.floor(elapsed / 700)));
    }
  }

  function start() {
    const g = game.current;
    enterFull();
    halt(g);
    g.car = createCar(TRACKS[g.track]!);
    g.mode = "countdown";
    g.countStart = performance.now();
    g.last = 0;
    try {
      setName(sanitizeName(localStorage.getItem(NAME_KEY) ?? ""));
    } catch {
      // Storage can be blocked; the name field starts empty.
    }
    setMode("countdown");
    setCount(3);
    setHud(ZERO_HUD);
    setResult(null);
    focusCanvas();
    g.timer = window.setInterval(pushHud, 100);
    g.raf = requestAnimationFrame(tick);
  }

  function toMenu() {
    const g = game.current;
    halt(g);
    g.mode = "menu";
    g.car = null;
    setMode("menu");
    setHud(ZERO_HUD);
    setResult(null);
    focusCanvas();
    drawScene(canvasRef.current, TRACKS[g.track]!, null);
  }

  function pick(index: number) {
    game.current.track = index;
    setTrackIndex(index);
    drawScene(canvasRef.current, TRACKS[index]!, null);
  }

  function post() {
    if (!result?.canSave) return;
    const id = TRACKS[trackIndex]!.id;
    const driver = sanitizeName(name).trim() || "Anonymous";
    saveScore(id, { name: driver, score: result.score, laps: result.laps });
    try {
      localStorage.setItem(NAME_KEY, driver);
    } catch {
      // Storage can be blocked; the name is simply not remembered.
    }
    // The sort is stable, so the new entry is the last of any identical ones.
    let savedRank: number | null = null;
    loadScores(id).forEach((row, i) => {
      if (
        row.name === driver &&
        row.score === result.score &&
        row.laps === result.laps
      ) {
        savedRank = i;
      }
    });
    setResult({ ...result, canSave: false, savedRank });
    againRef.current?.focus({ preventScroll: true });
  }

  function onKey(event: KeyboardEvent, down: boolean) {
    // Leave browser shortcuts alone.
    if (down && (event.ctrlKey || event.metaKey || event.altKey)) return;
    const pressed = event.key.toLowerCase();
    if (down && pressed === "escape") {
      event.preventDefault();
      toMenu();
      exitFull();
      return;
    }
    const key = KEY_MAP[pressed];
    if (!key) return;
    event.preventDefault();
    game.current.keys[key] = down;
  }

  const track = TRACKS[trackIndex]!;
  const scoresOf = (id: string) => (inBrowser ? loadScores(id) : []);
  const bestOf = (id: string) => scoresOf(id)[0]?.score ?? "—";
  const board = scoresOf(track.id);
  const trackUpper = track.name.toUpperCase();
  const rank = result
    ? "P" +
      (result.savedRank !== null
        ? result.savedRank + 1
        : board.filter((row) => row.score > result.score).length + 1)
    : "";
  // The ticket opens from the point of contact: a 72x48 box around the car, placed
  // from the centre of the 960x600 track at its displayed size.
  let openFrom: CSSProperties | undefined;
  if (result) {
    const dx = (result.cx - 480) * result.scale;
    const dy = (result.cy - 300) * result.scale;
    openFrom = {
      "--ct": `calc(50% + ${dy - 24}px)`,
      "--cb": `calc(50% + ${-dy - 24}px)`,
      "--cl": `calc(50% + ${dx - 36}px)`,
      "--cr": `calc(50% + ${-dx - 36}px)`,
    } as CSSProperties;
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.kicker}>
            <span aria-hidden="true" className={styles.dot} />
            {embedded ? "Drive mode" : "Chapter 01 / Drive mode"}
          </p>
          <Heading className={styles.title}>
            Take a lap. Don&apos;t touch the wall.
          </Heading>
        </div>
        {!embedded && (
          <Link href="/" className={styles.exit}>
            Exit drive mode
          </Link>
        )}
      </header>

      <div className={styles.layout}>
        <div
          ref={playRef}
          className={full ? `${styles.play} ${styles.full}` : styles.play}
          data-full={full || undefined}
          data-touch={(full && coarse) || undefined}
          data-turned={turned || undefined}
          data-mode={mode}
        >
          {full && (
            <button type="button" className={styles.leave} onClick={exitFull}>
              Exit full screen
            </button>
          )}
          <div className={styles.stage} data-drive-stage="">
            <div className={styles.screen}>
              <canvas
                ref={canvasRef}
                className={styles.canvas}
                tabIndex={0}
                aria-label="Race track game. Focus here and drive with W A S D or the arrow keys."
                onKeyDown={(e) => onKey(e, true)}
                onKeyUp={(e) => onKey(e, false)}
                onBlur={() => {
                  game.current.keys = {};
                }}
              />

              {mode === "countdown" && (
                <div className={styles.countdown}>
                  {count > 0 ? count : "GO"}
                </div>
              )}

              {mode === "menu" && (
                <div className={styles.menu}>
                  <div className={styles.card}>
                    <h2 className={styles.cardTitle}>Pick a track</h2>
                    <p className={styles.cardLead}>
                      Score is the distance you cover. Touch the wall and
                      it&apos;s over.
                    </p>
                    <div
                      role="group"
                      aria-label="Tracks"
                      className={styles.tracks}
                    >
                      {TRACKS.map((t, i) => (
                        <button
                          key={t.id}
                          type="button"
                          className={styles.track}
                          aria-label={t.name}
                          aria-describedby={`drive-track-${t.id}`}
                          aria-pressed={i === trackIndex}
                          onClick={() => pick(i)}
                        >
                          <span className={styles.trackName}>{t.name}</span>
                          <span
                            id={`drive-track-${t.id}`}
                            className={styles.trackMeta}
                          >
                            {t.level} · best {bestOf(t.id)}
                          </span>
                        </button>
                      ))}
                    </div>
                    <div className={styles.cardFoot}>
                      <div className={styles.hint}>
                        <kbd className={styles.kbd}>W</kbd>
                        <kbd className={styles.kbd}>A</kbd>
                        <kbd className={styles.kbd}>S</kbd>
                        <kbd className={styles.kbd}>D</kbd> or arrows
                      </div>
                      <button
                        type="button"
                        className={styles.start}
                        onClick={start}
                      >
                        Start engine
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Stays mounted so the ticket is announced when it appears. */}
              <div className={styles.over} aria-live="polite">
                {result && (
                  <div className={styles.scrim}>
                    <div className={styles.shadow}>
                      <div
                        className={styles.ticket}
                        role="dialog"
                        aria-label="Race ticket"
                        style={openFrom}
                      >
                        <div className={styles.body}>
                          <div className={styles.ticketHead}>
                            <span className={styles.ticketKicker}>
                              RACE TICKET · {trackUpper}
                            </span>
                            <span className={styles.ticketNote}>
                              this browser
                            </span>
                          </div>
                          <h2 className={styles.ticketTitle}>
                            Wall contact. Race over.
                          </h2>
                          <div className={styles.stats}>
                            <div>
                              <div className={styles.statLabel}>SCORE</div>
                              <div
                                className={`${styles.statValue} ${styles.red}`}
                              >
                                {result.score}
                              </div>
                            </div>
                            <div>
                              <div className={styles.statLabel}>LAPS</div>
                              <div className={styles.statValue}>
                                {result.laps}
                              </div>
                            </div>
                            <div>
                              <div className={styles.statLabel}>TOP KM/H</div>
                              <div className={styles.statValue}>
                                {result.top}
                              </div>
                            </div>
                            <div>
                              <div className={styles.statLabel}>RANK</div>
                              <div
                                className={`${styles.statValue} ${styles.teal}`}
                              >
                                {rank}
                              </div>
                            </div>
                          </div>
                          {result.canSave && (
                            <div className={styles.save}>
                              <div className={styles.field}>
                                <label
                                  htmlFor="driver"
                                  className={styles.label}
                                >
                                  NEW HIGH SCORE · DRIVER NAME
                                </label>
                                <input
                                  id="driver"
                                  type="text"
                                  maxLength={12}
                                  autoComplete="off"
                                  className={styles.input}
                                  value={name}
                                  onChange={(e) =>
                                    setName(sanitizeName(e.target.value))
                                  }
                                />
                              </div>
                              <button
                                type="button"
                                className={styles.post}
                                onClick={post}
                              >
                                Post to board
                              </button>
                            </div>
                          )}
                          {board.length > 0 ? (
                            <ol className={styles.board}>
                              {board.map((row, i) => (
                                <li
                                  key={i}
                                  className={styles.row}
                                  data-saved={
                                    i === result.savedRank || undefined
                                  }
                                >
                                  <span className={styles.muted}>P{i + 1}</span>
                                  <span>{row.name}</span>
                                  <span className={styles.rowScore}>
                                    {row.score}
                                  </span>
                                  <span className={styles.rowLaps}>
                                    {row.laps}L
                                  </span>
                                </li>
                              ))}
                            </ol>
                          ) : (
                            <p className={styles.empty}>
                              No scores yet on this track.
                            </p>
                          )}
                          <div className={styles.actions}>
                            <button
                              type="button"
                              className={styles.change}
                              onClick={toMenu}
                            >
                              Change track
                            </button>
                            <button
                              ref={againRef}
                              type="button"
                              className={styles.again}
                              onClick={start}
                            >
                              Race again
                            </button>
                          </div>
                        </div>
                        <div className={styles.stub} aria-hidden="true">
                          <span className={styles.notchTop} />
                          <span className={styles.notchBottom} />
                          <div>
                            <div className={styles.stubKicker}>
                              GRID POSITION
                            </div>
                            <div className={styles.stubRank}>{rank}</div>
                            <div className={styles.stubSmall}>{trackUpper}</div>
                          </div>
                          <div className={styles.barcode} />
                          <div className={styles.stubSmall}>
                            THE CIRCUIT · MS
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className={styles.hud}>
              <div className={styles.chip}>
                <span className={styles.chipLabel}>TRACK </span>
                {track.name}
              </div>
              <div className={styles.chip}>
                <span className={styles.chipLabel}>SCORE </span>
                <span className={styles.chipScore}>{hud.score}</span>
              </div>
              <div className={styles.chip}>
                <span className={styles.chipLabel}>LAP </span>
                {hud.laps}
              </div>
              <div className={styles.chip}>
                <span className={styles.chipLabel}>KM/H </span>
                <span className={styles.chipSpeed}>{hud.kmh}</span>
              </div>
              <div className={styles.chip}>
                <span className={styles.chipLabel}>BEST </span>
                {bestOf(track.id)}
              </div>
            </div>
          </div>

          {coarse && (
            <div className={styles.pad} data-tilt={tilt || undefined}>
              {!tilt && (
                <Wheel
                  onSteer={(value) => {
                    game.current.touch.steer = value;
                  }}
                />
              )}
              <button
                type="button"
                className={styles.tilt}
                aria-pressed={tilt}
                onClick={toggleTilt}
              >
                Tilt steering: {tilt ? "on" : "off"}
              </button>
              {HOLD_BUTTONS.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  className={styles.hold}
                  data-key={key}
                  onPointerDown={(e) => {
                    // Keeps the focus on the track.
                    e.preventDefault();
                    game.current.touch[key] = true;
                  }}
                  onPointerUp={() => {
                    game.current.touch[key] = false;
                  }}
                  onPointerCancel={() => {
                    game.current.touch[key] = false;
                  }}
                  onPointerLeave={() => {
                    game.current.touch[key] = false;
                  }}
                  onKeyDown={(e) => {
                    if (e.key === " " || e.key === "Enter") {
                      e.preventDefault();
                      game.current.touch[key] = true;
                    }
                  }}
                  onKeyUp={() => {
                    game.current.touch[key] = false;
                  }}
                  onBlur={() => {
                    game.current.touch[key] = false;
                  }}
                  onContextMenu={(e) => e.preventDefault()}
                >
                  {label}
                </button>
              ))}
              {tiltNote && (
                <p role="status" className={styles.tiltNote}>
                  {tiltNote}
                </p>
              )}
            </div>
          )}
        </div>

        <aside className={styles.aside}>
          <div className={styles.panel}>
            <div className={styles.panelTitle}>CONTROLS</div>
            <div className={styles.controls}>
              <div>
                <kbd className={styles.kbd}>W</kbd>
                <kbd className={styles.kbd}>↑</kbd> throttle
              </div>
              <div>
                <kbd className={styles.kbd}>S</kbd>
                <kbd className={styles.kbd}>↓</kbd> brake / reverse
              </div>
              <div>
                <kbd className={styles.kbd}>A</kbd>
                <kbd className={styles.kbd}>D</kbd> steer
              </div>
              <div>
                <kbd className={styles.kbd}>Esc</kbd> back to menu
              </div>
            </div>
          </div>
          <div className={`${styles.panel} ${styles.note}`}>
            Keys only work while the track has focus, so the page still scrolls
            normally. Scores stay in your browser.
          </div>
        </aside>
      </div>
    </div>
  );
}
