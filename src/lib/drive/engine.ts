// Drive mode game logic, ported from docs/design/canvas/Game-Ticket.dc.html.

export type Point = [number, number];

type TrackDef = {
  id: string;
  name: string;
  level: string;
  width: number;
  max: number;
  pts: Point[];
};

export type Track = Omit<TrackDef, "pts"> & {
  path: Point[];
  seg: number[];
  total: number;
};

export type Car = {
  x: number;
  y: number;
  ang: number;
  v: number;
  idx: number;
  dist: number;
  laps: number;
  top: number;
  crashed: boolean;
  // Net path points driven from the start line; negative behind it.
  progress?: number;
};

export type Keys = {
  up?: boolean;
  down?: boolean;
  left?: boolean;
  right?: boolean;
  // Analog steering from -1 to 1. It wins over left and right.
  steer?: number;
};

const W = 960;
const H = 600;

const TRACK_DEFS: TrackDef[] = [
  {
    id: "oval",
    name: "Rookie Oval",
    level: "easy",
    width: 96,
    max: 6.2,
    pts: [
      [0.15, 0.5],
      [0.22, 0.2],
      [0.5, 0.13],
      [0.78, 0.2],
      [0.86, 0.5],
      [0.78, 0.8],
      [0.5, 0.88],
      [0.22, 0.8],
    ],
  },
  {
    id: "hairpin",
    name: "Hairpin GP",
    level: "medium",
    width: 74,
    max: 6.8,
    pts: [
      [0.1, 0.72],
      [0.11, 0.3],
      [0.25, 0.14],
      [0.43, 0.2],
      [0.5, 0.46],
      [0.6, 0.2],
      [0.84, 0.14],
      [0.91, 0.42],
      [0.74, 0.58],
      [0.88, 0.84],
      [0.52, 0.88],
      [0.3, 0.68],
    ],
  },
  {
    id: "esses",
    name: "The Esses",
    level: "hard",
    width: 60,
    max: 7.2,
    pts: [
      [0.08, 0.5],
      [0.17, 0.18],
      [0.31, 0.36],
      [0.45, 0.15],
      [0.6, 0.36],
      [0.74, 0.15],
      [0.92, 0.3],
      [0.88, 0.72],
      [0.7, 0.86],
      [0.55, 0.64],
      [0.4, 0.86],
      [0.19, 0.84],
    ],
  },
];

function build({ pts, ...def }: TrackDef): Track {
  const P = pts.map((p): Point => [p[0] * W, p[1] * H]);
  const n = P.length;
  const path: Point[] = [];
  for (let i = 0; i < n; i++) {
    const p0 = P[(i - 1 + n) % n]!;
    const p1 = P[i]!;
    const p2 = P[(i + 1) % n]!;
    const p3 = P[(i + 2) % n]!;
    for (let s = 0; s < 24; s++) {
      const t = s / 24;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, e: number) =>
        0.5 *
        (2 * b +
          (-a + c) * t +
          (2 * a - 5 * b + 4 * c - e) * t2 +
          (-a + 3 * b - 3 * c + e) * t3);
      path.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  const seg = path.map((a, i) => {
    const b = path[(i + 1) % path.length]!;
    return Math.hypot(b[0] - a[0], b[1] - a[1]);
  });
  const total = seg.reduce((sum, len) => sum + len, 0);
  return { ...def, path, seg, total };
}

export const TRACKS: Track[] = TRACK_DEFS.map(build);

export function createCar(track: Track): Car {
  const a = track.path[0]!;
  const b = track.path[1]!;
  return {
    x: a[0],
    y: a[1],
    ang: Math.atan2(b[1] - a[1], b[0] - a[0]),
    v: 0,
    idx: 0,
    dist: 0,
    laps: 0,
    top: 0,
    crashed: false,
  };
}

// dt is in 60 fps frames (elapsed ms / 16.67), capped at 3 as in the canvas.
export function step(
  previous: Car,
  track: Track,
  keys: Keys,
  elapsed: number,
): Car {
  const car = { ...previous };
  if (car.crashed || !Number.isFinite(elapsed) || elapsed <= 0) return car;
  const dt = Math.min(elapsed, 3);

  if (keys.up) car.v += 0.13 * dt;
  if (keys.down) car.v -= 0.22 * dt;
  car.v *= Math.pow(0.985, dt);
  car.v = Math.max(-2, Math.min(track.max, car.v));
  car.top = Math.max(car.top, Math.abs(car.v));
  const steer = keys.steer
    ? Math.max(-1, Math.min(1, keys.steer))
    : (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  car.ang +=
    steer *
    0.055 *
    Math.min(1, Math.abs(car.v) / 2.2) *
    Math.sign(car.v || 1) *
    dt;
  car.x += Math.cos(car.ang) * car.v * dt;
  car.y += Math.sin(car.ang) * car.v * dt;

  const N = track.path.length;
  let best = car.idx;
  let bestD = Infinity;
  for (let o = -30; o <= 30; o++) {
    const i = (car.idx + o + N) % N;
    const a = track.path[i]!;
    const b = track.path[(i + 1) % N]!;
    const vx = b[0] - a[0];
    const vy = b[1] - a[1];
    const l2 = vx * vx + vy * vy || 1;
    const u = Math.max(
      0,
      Math.min(1, ((car.x - a[0]) * vx + (car.y - a[1]) * vy) / l2),
    );
    const d = Math.hypot(car.x - (a[0] + vx * u), car.y - (a[1] + vy * u));
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }

  let delta = best - car.idx;
  if (delta > N / 2) delta -= N;
  if (delta < -N / 2) delta += N;
  if (delta !== 0) {
    const dir = delta > 0 ? 1 : -1;
    for (let s = 0; s !== delta; s += dir) {
      const i = (car.idx + (dir > 0 ? s : s - 1) + N) % N;
      car.dist += dir * track.seg[i]!;
    }
    // Unlike the canvas, only net forward progress counts as a lap.
    car.progress = (car.progress ?? 0) + delta;
    car.laps = Math.max(car.laps, Math.floor(car.progress / N));
    car.idx = (best + N) % N;
    car.dist = Math.max(0, car.dist);
  }
  if (bestD > track.width / 2 - 7) car.crashed = true;
  return car;
}
