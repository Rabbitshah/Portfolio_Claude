import { useRef, useState } from "react";
import type { PointerEvent } from "react";
import styles from "./Drive.module.css";

const DEAD_ZONE = 0.12;

// A steering stick: only left and right matter.
export function Joystick({
  onSteer,
  turned = false,
}: {
  onSteer: (value: number) => void;
  // The game is rotated a quarter turn, so "across" the stick is down the screen.
  turned?: boolean;
}) {
  const [value, setValue] = useState(0);
  const held = useRef<number | null>(null);

  function set(next: number) {
    setValue(next);
    onSteer(Math.abs(next) < DEAD_ZONE ? 0 : next);
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    if (held.current !== event.pointerId) return;
    const box = event.currentTarget.getBoundingClientRect();
    const half = (turned ? box.height : box.width) / 2 || 1;
    const at = turned ? event.clientY - box.top : event.clientX - box.left;
    set(Math.max(-1, Math.min(1, (at - half) / half)));
  }

  function release() {
    held.current = null;
    set(0);
  }

  return (
    <div
      className={styles.stick}
      role="slider"
      tabIndex={0}
      aria-label="Steering"
      aria-valuemin={-100}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      onPointerDown={(e) => {
        e.preventDefault();
        held.current = e.pointerId;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        move(e);
      }}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        set(e.key === "ArrowLeft" ? -1 : 1);
      }}
      onKeyUp={release}
      onBlur={release}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span
        aria-hidden="true"
        className={styles.knob}
        style={{ left: `${50 + value * 32}%` }}
      />
    </div>
  );
}
