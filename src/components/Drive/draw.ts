// Canvas drawing, ported from docs/design/canvas/Game-Ticket.dc.html.
// Colours come from the --dv-* tokens in src/app/globals.css.
import type { Car, Track } from "@/lib/drive/engine";

const W = 960;
const H = 600;

export function drawScene(
  canvas: HTMLCanvasElement | null,
  track: Track,
  current: Car | null,
) {
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  if (canvas.width !== W * dpr) {
    canvas.width = W * dpr;
    canvas.height = H * dpr;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const styles = getComputedStyle(canvas);
  const token = (name: string) =>
    styles.getPropertyValue("--dv-" + name).trim();

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = token("screen");
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = token("grid");
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 30) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  const road = (dash: number[], colour: string, width: number) => {
    ctx.beginPath();
    track.path.forEach((p, i) =>
      i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]),
    );
    ctx.closePath();
    ctx.setLineDash(dash);
    ctx.strokeStyle = token(colour);
    ctx.lineWidth = width;
    ctx.stroke();
  };
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  road([], "ink", track.width + 10);
  road([16, 16], "accent", track.width + 10);
  road([], "asphalt", track.width);
  road([10, 14], "dash", 2);
  ctx.setLineDash([]);

  const a = track.path[0]!;
  const b = track.path[1]!;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  ctx.save();
  ctx.translate(a[0], a[1]);
  ctx.rotate(ang + Math.PI / 2);
  const sq = 6;
  const cols = Math.floor(track.width / sq);
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < cols; i++) {
      ctx.fillStyle = token((i + r) % 2 ? "ink" : "night");
      ctx.fillRect(-track.width / 2 + i * sq, -sq + r * sq, sq, sq);
    }
  }
  ctx.restore();

  const car = current ?? { x: a[0], y: a[1], ang, crashed: false };
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.ang);
  ctx.fillStyle = token("car-shadow");
  ctx.fillRect(-13, -6, 28, 15);
  ctx.fillStyle = token(car.crashed ? "crash" : "accent");
  ctx.fillRect(-14, -7, 28, 14);
  ctx.fillStyle = token("cabin");
  ctx.fillRect(-4, -5, 10, 10);
  ctx.fillStyle = token("cyan");
  ctx.fillRect(12, -6, 3, 3);
  ctx.fillRect(12, 3, 3, 3);
  ctx.restore();
  if (car.crashed) {
    ctx.strokeStyle = token("crash");
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(car.x, car.y, 26, 0, Math.PI * 2);
    ctx.stroke();
  }
}
