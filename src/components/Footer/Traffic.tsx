"use client";

// Ported from the cars in docs/design/canvas/Footer-Clean.dc.html.
import { useState } from "react";
import type { CSSProperties } from "react";
import styles from "./Footer.module.css";

// [colour, seconds per crossing, start offset, lane height, parked position]
const CARS = [
  ["--accent", 6, 0, 108, "8%"],
  ["--cyan", 8.5, -3, 52, "30%"],
  ["--ink", 7.2, -5.5, 108, "56%"],
  ["--gold", 9.8, -1.5, 52, "78%"],
] as const;

export function Traffic() {
  const [paused, setPaused] = useState(false);

  return (
    <>
      <div
        className={styles.road}
        aria-hidden="true"
        data-traffic={paused ? "paused" : "running"}
      >
        {CARS.map(([colour, seconds, delay, lane, park]) => (
          <div
            key={colour}
            className={styles.racer}
            style={
              {
                "--c": `var(${colour})`,
                "--park": park,
                bottom: lane,
                animationDuration: `${seconds}s`,
                animationDelay: `${delay}s`,
              } as CSSProperties
            }
          >
            <i />
            <i />
            <i />
            <i />
          </div>
        ))}
      </div>
      <button
        type="button"
        className={styles.pause}
        onClick={() => setPaused((p) => !p)}
      >
        {paused ? "Play traffic" : "Pause traffic"}
      </button>
    </>
  );
}
