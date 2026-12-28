// The 3D math of docs/design/canvas/Exploded-*.dc.html (pose and renderVals), ported as is.
import type { CSSProperties } from "react";
import type { ExplodedBoardData } from "@/lib/content";

export type View = "arch" | "screen";
export type Camera = {
  e: number;
  yaw: number;
  tilt: number;
  s: number;
  dx: number;
  dy: number;
  dz: number;
  f: number;
};
export type Line = { style: CSSProperties; head?: CSSProperties };

export const START_CAMERA: Camera = {
  e: 1,
  yaw: -10,
  tilt: 30,
  s: 1,
  dx: 0,
  dy: 0,
  dz: 0,
  f: 0,
};

export const clamp = (x: number, a: number, b: number) =>
  Math.max(a, Math.min(b, x));

const mix = (percent: number) =>
  `color-mix(in srgb, var(--xb-ink) ${percent.toFixed(0)}%, transparent)`;

/** Camera targets: put back = calm, exploded = turn toward the screen, a picked layer = face it. */
export function pose(
  board: ExplodedBoardData,
  view: View,
  sel: number,
  exploded: boolean,
  // The widest a picked card may be drawn, in board pixels.
  widest = Infinity,
): Omit<Camera, "e"> {
  const arch = view === "arch";
  const geo = arch ? board.archGeo : board.screenGeo;
  const unit = board.unit[view];
  const rest = { s: 1, dx: 0, dy: 0, dz: 0, f: 0 };
  if (!exploded) return { ...rest, yaw: -16, tilt: 42 };
  const g = geo[sel];
  if (!g) return { ...rest, yaw: -10, tilt: 30 };
  // The picked card rises above every other tile, then the camera squares up to it.
  const top = Math.max(...geo.map((q) => q.lvl)) * unit + (arch ? 14 : 12);
  const cx = g.x + g.w / 2;
  const cy = g.y + g.h / 2;
  const spx = arch ? (cx - 380) * 0.1 : 0;
  const spy = arch ? (cy - 280) * 0.1 : 0;
  return {
    yaw: 0,
    tilt: 0,
    s: Math.min(arch ? 1.7 : 1.3, widest / g.w),
    dx: cx + spx - 380,
    dy: cy + spy - 280,
    dz: top + 90,
    f: 1,
  };
}

type Point = [number, number];
type Point3 = [number, number, number];

function edgePoint(c: Point, w: number, h: number, to: Point): Point {
  const dx = to[0] - c[0];
  const dy = to[1] - c[1];
  const t =
    Math.min(
      w / 2 / Math.max(Math.abs(dx), 1e-6),
      h / 2 / Math.max(Math.abs(dy), 1e-6),
    ) * 1.04;
  return [c[0] + dx * t, c[1] + dy * t];
}

/** A straight bar between two 3D points. */
function segment(
  p: Point3,
  q: Point3,
  thick: number,
  color: string,
  head: boolean,
  extra: CSSProperties,
): Line {
  const dx = q[0] - p[0];
  const dy = q[1] - p[1];
  const dz = q[2] - p[2];
  const dxy = Math.hypot(dx, dy);
  const len = Math.hypot(dxy, dz);
  const a = (Math.atan2(dy, dx) * 180) / Math.PI;
  const b = (-Math.atan2(dz, dxy) * 180) / Math.PI;
  const cx = (p[0] + q[0]) / 2;
  const cy = (p[1] + q[1]) / 2;
  const cz = (p[2] + q[2]) / 2;
  return {
    style: {
      position: "absolute",
      pointerEvents: "none",
      left: `${(-len / 2).toFixed(1)}px`,
      top: `${-thick / 2}px`,
      width: `${len.toFixed(1)}px`,
      height: `${thick}px`,
      background: color,
      transform: `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,${cz.toFixed(1)}px) rotateZ(${a.toFixed(2)}deg) rotateY(${b.toFixed(2)}deg)`,
      ...extra,
    },
    head: head
      ? {
          position: "absolute",
          right: 0,
          top: "50%",
          marginTop: "-7px",
          width: 0,
          height: 0,
          borderLeft: `13px solid ${color}`,
          borderTop: "7px solid transparent",
          borderBottom: "7px solid transparent",
        }
      : undefined,
  };
}

export type SceneInput = {
  view: View;
  sel: number;
  hov: number;
  trace: number;
  exploded: boolean;
  rm: boolean;
  cam: Camera;
};

export function buildScene(board: ExplodedBoardData, input: SceneInput) {
  const { view, sel, hov, trace, exploded, rm, cam } = input;
  const arch = view === "arch";
  const list = arch ? board.arch : board.screen;
  const geo = arch ? board.archGeo : board.screenGeo;
  const unit = board.unit[view];
  const th = arch ? 14 : 12;
  const maxLevel = Math.max(...geo.map((q) => q.lvl));
  const natZ = (l: number) => th + l * (th + (unit - th) * cam.e);
  const topZ = natZ(maxLevel);
  const zOf = (i: number) => {
    const nat = natZ(geo[i]!.lvl);
    return i === sel ? nat + (topZ + 90 - nat) * cam.f : nat;
  };
  const placed = geo.map((g) => ({
    x: g.x + (arch ? (g.x + g.w / 2 - 380) * 0.1 * cam.e : 0),
    y: g.y + (arch ? (g.y + g.h / 2 - 280) * 0.1 * cam.e : 0),
    w: g.w,
    h: g.h,
  }));
  const ev = clamp((cam.e - 0.3) / 0.5, 0, 1);
  const focus = sel >= 0 && exploded;
  const blur = (px: number) => `blur(${(px * cam.f).toFixed(1)}px)`;

  const stage: CSSProperties = {
    top: `${board.stageTop}px`,
    transform: `translate(calc(var(--focus-shift, 1) * ${(-115 * cam.f).toFixed(1)}px),calc(var(--focus-shift, 1) * ${(-98 * cam.f).toFixed(1)}px)) scale(${cam.s.toFixed(3)}) rotateX(${cam.tilt.toFixed(1)}deg) rotateZ(${cam.yaw.toFixed(1)}deg) translate3d(${(-cam.dx).toFixed(1)}px,${(-cam.dy).toFixed(1)}px,${(-cam.dz).toFixed(1)}px)`,
  };
  const plate: CSSProperties = {
    filter: blur(2.5),
    opacity: Number((1 - 0.4 * cam.f).toFixed(2)),
  };

  const layers = list.map((layer, i) => {
    const g = geo[i]!;
    const at = placed[i]!;
    const on = i === sel;
    const hot = i === hov;
    const style: CSSProperties = {
      width: `${g.w}px`,
      height: `${g.h}px`,
      padding: g.h < 70 ? "7px 14px" : g.h < 110 ? "10px 16px" : "14px 18px",
      transform: `translate3d(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px,${zOf(i).toFixed(1)}px)`,
      transition: rm
        ? "none"
        : "border-color .25s, background .25s, box-shadow .25s",
      opacity: Number((on ? 1 : 1 - 0.5 * cam.f).toFixed(2)),
      filter: on || cam.f < 0.02 ? "none" : blur(3),
      background: !on && hot ? "var(--xb-hot)" : "var(--xb-white)",
      borderColor: on || hot ? "var(--xb-ink)" : "var(--xb-line)",
      boxShadow: on
        ? `0 0 0 2px var(--xb-ink), 0 2px 0 var(--xb-card-edge), 0 4px 0 var(--xb-edge2), 0 ${(24 * cam.f).toFixed(0)}px ${(60 * cam.f).toFixed(0)}px ${mix(28 * cam.f)}`
        : `0 2px 0 var(--xb-card-edge), 0 4px 0 var(--xb-edge2), 0 14px 22px -10px ${mix(28)}`,
    };
    return {
      layer,
      style,
      num: `0${i + 1}`,
      path: on || hot ? (layer.paths[0]?.split("/").pop() ?? "") : "",
      nameSize: (g.h < 70 ? 16 : g.h < 110 ? 19 : 22) + 6,
      compose: !arch && layer.name === "Composer",
      confirm: !arch && layer.name === "Save to memory?",
      tall: g.h >= 70,
      maxw: g.maxw ?? "none",
    };
  });

  const lines: Line[] = [];
  const step = board.steps[trace];
  const prev = board.steps[trace - 1];
  if (arch) {
    for (const [a, b] of board.edges) {
      const A = placed[a]!;
      const B = placed[b]!;
      const ca: Point = [A.x + A.w / 2, A.y + A.h / 2];
      const cb: Point = [B.x + B.w / 2, B.y + B.h / 2];
      const pa = edgePoint(ca, A.w, A.h, cb);
      const pb = edgePoint(cb, B.w, B.h, ca);
      const traced =
        !!step &&
        !!prev &&
        ((prev[0] === a && step[0] === b) || (prev[0] === b && step[0] === a));
      const on = sel === a || sel === b || hov === a || hov === b || traced;
      lines.push(
        segment(
          [pa[0], pa[1], zOf(a) + 0.5],
          [pb[0], pb[1], zOf(b) + 0.5],
          on ? 4 : 2.5,
          on ? "var(--xb-red)" : mix(focus ? 18 : 50),
          true,
          {
            opacity: Number(ev.toFixed(2)),
            filter: !on && cam.f > 0.02 ? blur(2) : undefined,
          },
        ),
      );
    }
  }

  geo.forEach((g0, i) => {
    const g = placed[i]!;
    const z = zOf(i);
    const on = i === sel;
    if (ev > 0.05 && z > th + 6 && !(on && cam.f > 0.3)) {
      lines.push(
        segment(
          [g.x + g.w / 2, g.y + g.h / 2, 0.5],
          [g.x + g.w / 2, g.y + g.h / 2, z - th - 1],
          1.5,
          mix(focus ? 12 : 28),
          false,
          {
            opacity: Number(ev.toFixed(2)),
            filter: cam.f > 0.02 ? blur(2) : undefined,
          },
        ),
      );
    }
    // Solid body: four edge faces, so each layer reads as a slab.
    const h = Math.min(z, th + th * g0.lvl * (1 - cam.e));
    const look: CSSProperties = {
      position: "absolute",
      pointerEvents: "none",
      boxSizing: "border-box",
      left: 0,
      top: 0,
      transformOrigin: "0 0",
      border: `1px solid ${mix(16)}`,
      opacity: Number((on ? 1 : 1 - 0.5 * cam.f).toFixed(2)),
      filter: on || cam.f < 0.02 ? undefined : blur(3),
    };
    const n = (v: number) => v.toFixed(1);
    const face = (
      width: string,
      height: string,
      background: string,
      x: number,
      y: number,
      rotate: string,
    ): Line => ({
      style: {
        ...look,
        width,
        height,
        background,
        transform: `translate3d(${n(x)}px,${n(y)}px,${n(z)}px) ${rotate}`,
      },
    });
    const side = i === hov ? "var(--xb-side-a-hot)" : "var(--xb-side-a)";
    const x90 = "rotateX(-90deg)";
    const y90 = "rotateY(90deg)";
    lines.push(
      face(`${g.w}px`, `${n(h)}px`, side, g.x, g.y + g.h, x90),
      face(`${g.w}px`, `${n(h)}px`, "var(--xb-side-b)", g.x, g.y, x90),
      face(`${n(h)}px`, `${g.h}px`, "var(--xb-side-c)", g.x, g.y, y90),
      face(`${n(h)}px`, `${g.h}px`, "var(--xb-side-d)", g.x + g.w, g.y, y90),
    );
    // Soft contact shadow on the table.
    lines.push({
      style: {
        position: "absolute",
        pointerEvents: "none",
        left: 0,
        top: 0,
        width: `${g.w}px`,
        height: `${g.h}px`,
        borderRadius: "12px",
        background: mix(board.shadow[0] + board.shadow[1] * cam.e),
        filter: `blur(${(5 + 11 * cam.e).toFixed(1)}px)`,
        opacity: Number((1 - 0.6 * cam.f).toFixed(2)),
        transform: `translate3d(${n(g.x + 3)}px,${n(g.y + 9)}px,1px)`,
      },
    });
  });

  return { stage, plate, layers, lines };
}
