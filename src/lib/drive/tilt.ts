// Turns a phone's orientation into a steering value between -1 and 1.
const FULL_LOCK = 30; // degrees of tilt for full steering
const DEAD_ZONE = 3;
const RAD = Math.PI / 180;

/** angle is how far the screen is rotated: 0, 90, 180 or 270 (-90). */
export function steerFromTilt(
  beta: number,
  gamma: number,
  angle: number,
): number {
  // How much gravity pulls toward the right edge of the screen. Using gravity, not the
  // raw angles, keeps it steady however upright the phone is held.
  const across = Math.cos(beta * RAD) * Math.sin(gamma * RAD);
  const along = Math.sin(beta * RAD);
  const turn = ((angle % 360) + 360) % 360;
  const right =
    turn === 90
      ? along
      : turn === 270
        ? -along
        : turn === 180
          ? -across
          : across;
  const degrees = Math.asin(Math.max(-1, Math.min(1, right))) / RAD;
  if (Math.abs(degrees) < DEAD_ZONE) return 0;
  return Math.max(-1, Math.min(1, degrees / FULL_LOCK));
}
