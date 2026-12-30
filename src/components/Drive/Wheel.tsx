import { useRef, useState } from "react";
import type { PointerEvent } from "react";
import styles from "./Drive.module.css";

const DEAD_ZONE = 0.08;
const FULL_LOCK = 90; // degrees of wheel turn for full steering

// Angle of the pointer around the middle of the wheel. Only differences are used, so it
// still works when the whole game is rotated on a phone.
function angleOf(event: PointerEvent<HTMLDivElement>) {
  const box = event.currentTarget.getBoundingClientRect();
  const x = event.clientX - (box.left + box.width / 2);
  const y = event.clientY - (box.top + box.height / 2);
  return (Math.atan2(y, x) * 180) / Math.PI;
}

// A steering wheel: drag it round, let go and it centres.
export function Wheel({ onSteer }: { onSteer: (value: number) => void }) {
  const [value, setValue] = useState(0);
  const held = useRef<{ id: number; last: number; turn: number } | null>(null);

  function set(next: number) {
    setValue(next);
    onSteer(Math.abs(next) < DEAD_ZONE ? 0 : next);
  }

  function release() {
    held.current = null;
    set(0);
  }

  return (
    <div
      className={styles.wheel}
      role="slider"
      tabIndex={0}
      aria-label="Steering"
      aria-valuemin={-100}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture?.(e.pointerId);
        held.current = { id: e.pointerId, last: angleOf(e), turn: 0 };
      }}
      onPointerMove={(e) => {
        const grip = held.current;
        if (!grip || grip.id !== e.pointerId) return;
        const now = angleOf(e);
        // The short way round, so crossing the 180 degree line does not jump.
        const step = ((now - grip.last + 540) % 360) - 180;
        grip.last = now;
        grip.turn = Math.max(-FULL_LOCK, Math.min(FULL_LOCK, grip.turn + step));
        set(grip.turn / FULL_LOCK);
      }}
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
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        style={{ transform: `rotate(${value * FULL_LOCK}deg)` }}
      >
        <circle cx="50" cy="50" r="43" className={styles.rim} />
        <path
          d="M9 46L40 46M60 46L91 46M50 60L50 92"
          className={styles.spoke}
        />
        <circle cx="50" cy="50" r="13" className={styles.hub} />
        <path d="M50 2L50 13" className={styles.marker} />
      </svg>
    </div>
  );
}
