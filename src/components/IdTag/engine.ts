// Rope, card and glass, ported from docs/design/canvas/Hero-ID-Tag.dc.html. All positions are in
// the 1440 x 900 board space of the canvas.
type Point = { x: number; y: number; px: number; py: number };
type Shard = { id: string; cx: number; cy: number };
type Drag = { ox: number; oy: number; tx: number; ty: number };
export type Spot = { x: number; y: number };

type Elements = {
  stage: HTMLElement;
  card: HTMLElement;
  rope: SVGPathElement;
  glass: HTMLElement;
};

type Events = {
  onCrash: (at: Spot) => void;
  onPull: () => void;
  isStill: () => boolean;
  /** False once the headline has been scrolled past, so there is nothing to smash. */
  canSmash?: () => boolean;
};

const AX = 1120;
const AY = -10;
const BASE = 36;
const ROD = 270;
const HEADLINE = { l: 40, r: 1040, t: 160, b: 640 };
const RADII = [0, 80, 200, 400, 720, 2200];
const SPOKES = 12;

export function createTag(el: Elements, events: Events) {
  let pts: Point[] = [];
  let seg = BASE;
  let lift = 0;
  let liftTo = 0;
  let acc = 0;
  let last = performance.now();
  let raf = 0;
  let drag: Drag | null = null;
  let cool = false;
  // A fling smashes once. Only grabbing the card again arms the next smash.
  let armed = true;
  let shards: Shard[] = [];

  function initPts() {
    seg = BASE;
    const next = [];
    for (let i = 0; i <= 5; i++) next.push({ x: AX, y: AY + i * BASE });
    next.push({ x: AX, y: AY + 5 * BASE + ROD });
    pts = next.map((p) => ({ ...p, px: p.x, py: p.y }));
  }

  function paint() {
    const top = pts[5]!;
    const bot = pts[6]!;
    const off = -lift * 900;
    const ang = (Math.atan2(-(bot.x - top.x), bot.y - top.y) * 180) / Math.PI;
    el.card.style.transform = `translate(${(top.x - 95).toFixed(1)}px,${(top.y + off).toFixed(1)}px) rotate(${ang.toFixed(2)}deg)`;
    el.card.style.pointerEvents = lift > 0.05 ? "none" : "auto";
    const d = pts
      .slice(0, 6)
      .map((p) => `${p.x.toFixed(1)} ${(p.y + off).toFixed(1)}`)
      .join(" L");
    // The cord starts above the board, so a board lower than the screen shows no cut end.
    el.rope.setAttribute("d", `M${AX} ${(AY - 200 + off).toFixed(1)} L${d}`);
  }

  function clearGlass() {
    el.glass.innerHTML = "";
    shards = [];
  }

  function buildGlass(at: Spot) {
    const angles: number[] = [];
    for (let k = 0; k < SPOKES; k++) {
      angles.push(
        (k + (Math.random() - 0.5) * 0.55) * ((Math.PI * 2) / SPOKES),
      );
    }
    const rings = angles.map((angle) =>
      RADII.map((r, j): [number, number] => {
        const jr = j === 0 ? 0 : r * (0.88 + Math.random() * 0.24);
        return [at.x + Math.cos(angle) * jr, at.y + Math.sin(angle) * jr];
      }),
    );
    shards = [];
    let html =
      '<svg width="1440" height="900" viewBox="0 0 1440 900" style="position:absolute;left:0;top:0;overflow:hidden">';
    for (let k = 0; k < SPOKES; k++) {
      const a = rings[k]!;
      const b = rings[(k + 1) % SPOKES]!;
      for (let j = 0; j < RADII.length - 1; j++) {
        const poly: [number, number][] =
          j === 0
            ? [a[1]!, b[1]!, [at.x, at.y]]
            : [a[j]!, a[j + 1]!, b[j + 1]!, b[j]!];
        const cx = poly.reduce((sum, q) => sum + q[0], 0) / poly.length;
        const cy = poly.reduce((sum, q) => sum + q[1], 0) / poly.length;
        const id = `s${shards.length}`;
        shards.push({ id, cx, cy });
        const points = poly
          .map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`)
          .join(" ");
        const alpha = (0.16 + Math.random() * 0.14).toFixed(2);
        html += `<polygon id="${id}" points="${points}" stroke-width="1.6" stroke-linejoin="round" style="fill:var(--it-shard-fill);fill-opacity:${alpha};stroke:var(--it-shard-line);transform-box:fill-box;transform-origin:center"/>`;
      }
    }
    html += `<circle cx="${at.x.toFixed(0)}" cy="${at.y.toFixed(0)}" r="14" style="fill:var(--it-impact)"/></svg>`;
    el.glass.innerHTML = html;
  }

  function dropGlass(at: Spot) {
    for (const s of shards) {
      const node = el.glass.querySelector<SVGPolygonElement>(`#${s.id}`);
      if (!node) continue;
      const d = Math.hypot(s.cx - at.x, s.cy - at.y);
      const delay = Math.min(d / 2600, 0.45);
      const dx =
        ((s.cx - at.x) / (d || 1)) * (40 + Math.random() * 90) +
        (Math.random() - 0.5) * 60;
      const dy = 700 + Math.random() * 700;
      const rot = (Math.random() - 0.5) * 140;
      node.style.transition = `transform .95s cubic-bezier(.55,0,.9,.45) ${delay.toFixed(2)}s, opacity .45s ease ${(delay + 0.5).toFixed(2)}s`;
      node.getBoundingClientRect();
      node.style.transform = `translate(${dx.toFixed(0)}px,${dy.toFixed(0)}px) rotate(${rot.toFixed(0)}deg)`;
      node.style.opacity = "0";
    }
  }

  /** Cracks the glass at a spot. Returns false while the last smash is still running. */
  function crash(at: Spot) {
    if (cool || events.isStill()) return false;
    cool = true;
    armed = false;
    for (let i = 4; i <= 6; i++) {
      const p = pts[i]!;
      const vx = p.x - p.px;
      p.px = p.x + vx * 0.8;
      p.py = p.y;
    }
    buildGlass(at);
    events.onCrash(at);
    return true;
  }

  function endCrash() {
    clearGlass();
    cool = false;
  }

  // Smash = the card, moving fast, reaches the headline area. A slow touch does nothing.
  function hitTest() {
    if (!armed || cool || lift > 0.05 || events.canSmash?.() === false) return;
    const top = pts[5]!;
    const bot = pts[6]!;
    const cx = (top.x + bot.x) / 2;
    const cy = (top.y + bot.y) / 2;
    const speed = Math.hypot(
      cx - (top.px + bot.px) / 2,
      cy - (top.py + bot.py) / 2,
    );
    const R = HEADLINE;
    const inside = (x: number, y: number) =>
      x > R.l && x < R.r && y > R.t && y < R.b;
    if (speed > 4.5 && (inside(cx, cy) || inside(bot.x, bot.y))) {
      const useBot = inside(bot.x, bot.y);
      crash({
        x: Math.min(R.r, Math.max(R.l, useBot ? bot.x : cx)),
        y: Math.min(R.b, Math.max(R.t, useBot ? bot.y : cy)),
      });
    }
  }

  function step() {
    const n = pts.length;
    if (!drag && seg > BASE) {
      seg = Math.max(BASE, seg - (seg - BASE) * 0.22 - 0.05);
    }
    for (let i = 1; i < n; i++) {
      if (drag && i === 5) continue;
      const q = pts[i]!;
      const vx = (q.x - q.px) * 0.992;
      const vy = (q.y - q.py) * 0.992;
      q.px = q.x;
      q.py = q.y;
      q.x += vx;
      q.y += vy + 0.85;
    }
    if (drag) {
      const q = pts[5]!;
      q.px = q.x;
      q.py = q.y;
      q.x = drag.tx;
      q.y = drag.ty;
    }
    for (let k = 0; k < 12; k++) {
      for (let i = 0; i < n - 1; i++) {
        const a = pts[i]!;
        const b = pts[i + 1]!;
        const length = i === n - 2 ? ROD : seg;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const diff = (d - length) / d;
        const aFixed = i === 0 || (drag !== null && i === 5);
        const bFixed = drag !== null && i + 1 === 5;
        if (aFixed && bFixed) continue;
        if (aFixed) {
          b.x -= dx * diff;
          b.y -= dy * diff;
        } else if (bFixed) {
          a.x += dx * diff;
          a.y += dy * diff;
        } else {
          a.x += dx * diff * 0.5;
          a.y += dy * diff * 0.5;
          b.x -= dx * diff * 0.5;
          b.y -= dy * diff * 0.5;
        }
      }
    }
    hitTest();
  }

  function frame(t: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(t - last, 50);
    last = t;
    if (lift !== liftTo) {
      lift += (liftTo - lift) * Math.min(1, dt / 220);
      if (Math.abs(lift - liftTo) < 0.002) lift = liftTo;
      paint();
    }
    if (events.isStill() || document.hidden) return;
    acc += dt;
    let guard = 0;
    while (acc >= 16.67 && guard < 4) {
      step();
      acc -= 16.67;
      guard++;
    }
    paint();
  }

  // Board coordinates of a pointer, whatever size the stage is drawn at.
  function toBoard(clientX: number, clientY: number) {
    const box = el.stage.getBoundingClientRect();
    const s = box.width / 1440 || 1;
    return { x: (clientX - box.left) / s, y: (clientY - box.top) / s };
  }

  initPts();
  raf = requestAnimationFrame(frame);

  return {
    crash,
    dropGlass,
    endCrash,
    setLift(hidden: boolean) {
      liftTo = hidden ? 1 : 0;
      // A card that leaves mid-drag may never get its pointer-up.
      if (hidden) drag = null;
      if (events.isStill()) lift = liftTo;
      paint();
    },
    reset() {
      drag = null;
      initPts();
      lift = liftTo;
      paint();
      endCrash();
      armed = true;
    },
    down(clientX: number, clientY: number) {
      if (events.isStill() || lift > 0.05) return false;
      const { x, y } = toBoard(clientX, clientY);
      const q = pts[5]!;
      armed = true;
      drag = { ox: q.x - x, oy: q.y - y, tx: q.x, ty: q.y };
      return true;
    },
    move(clientX: number, clientY: number) {
      if (!drag) return;
      const at = toBoard(clientX, clientY);
      let x = at.x + drag.ox;
      let y = at.y + drag.oy;
      // The rope has a base reach. Past it, the cord stretches (up to 110 px) like a pull-switch.
      const R0 = 5 * BASE - 4;
      const dx = x - AX;
      const dy = y - AY;
      const d = Math.hypot(dx, dy);
      const extra = Math.max(0, Math.min(110, d - R0));
      const reach = R0 + extra;
      if (d > reach) {
        x = AX + (dx / d) * reach;
        y = AY + (dy / d) * reach;
      }
      seg = BASE + extra / 5;
      drag.tx = x;
      drag.ty = y;
    },
    up() {
      if (!drag) return;
      const d = drag;
      drag = null;
      // Pulled well down and mostly straight = the switch. A sideways swing is not.
      const pulledDown = d.ty - (AY + 5 * BASE);
      if (seg - BASE >= 12 && pulledDown > 55 && Math.abs(d.tx - AX) < 110) {
        events.onPull();
      }
    },
    destroy() {
      cancelAnimationFrame(raf);
    },
  };
}

export type Tag = ReturnType<typeof createTag>;
