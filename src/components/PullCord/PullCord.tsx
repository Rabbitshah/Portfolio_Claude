"use client";

import { useRef, useState } from "react";
import { toggleTheme } from "@/lib/theme";
import styles from "./PullCord.module.css";

const PULL = 36; // pixels of drag that count as a pull
const MAX = 70;

// The ID tag's cord without the tag: pull it down and let go to switch day and night.
export function PullCord() {
  const [drop, setDrop] = useState(0);
  const from = useRef<number | null>(null);
  const knob = useRef<HTMLSpanElement>(null);

  function release(pulled: boolean) {
    from.current = null;
    if (pulled) toggleTheme(knob.current);
    setDrop(0);
  }

  return (
    <button
      type="button"
      className={styles.cord}
      aria-label="Pull down to switch day and night theme"
      data-held={drop > 0 || undefined}
      // A click with no pointer behind it (detail 0) is the keyboard.
      onClick={(event) => {
        if (event.detail === 0) toggleTheme(knob.current);
      }}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture?.(event.pointerId);
        from.current = event.clientY;
      }}
      onPointerMove={(event) => {
        if (from.current === null) return;
        setDrop(Math.max(0, Math.min(MAX, event.clientY - from.current)));
      }}
      onPointerUp={() => release(drop >= PULL)}
      onPointerCancel={() => release(false)}
    >
      <span
        aria-hidden="true"
        className={styles.line}
        style={{ height: 34 + drop }}
      />
      <span aria-hidden="true" ref={knob} className={styles.knob} />
    </button>
  );
}
