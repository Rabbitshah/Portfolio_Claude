"use client";

import type { ChangeEvent } from "react";
import styles from "./Research.module.css";

const GENERATIONS = 50;
// The orange lap on the track: its dash length at each end of the slider. At the first
// generation it is as short as the red crash on top of it, so only the crash shows.
const FIRST_RUN = 150;
const LAST_RUN = 1500;
// The cyan run of the middle generations: nothing at first, this long at the end.
const MID_RUN = 640;
const DASH_PERIOD = 2100;

// Spoken in place of the raw slider number.
const EARLY = "early generations";
const LATER = "later generations";

function replay(event: ChangeEvent<HTMLInputElement>) {
  const input = event.currentTarget;
  const step = (Number(input.value) - 1) / (GENERATIONS - 1);
  input.setAttribute("aria-valuetext", step < 0.5 ? EARLY : LATER);
  const track = input.closest("[data-research]");
  const lap = track?.querySelector<SVGPathElement>("[data-best-lap]");
  const mid = track?.querySelector<SVGPathElement>("[data-mid-lap]");
  if (!lap || !mid) return;
  const reached = Math.round(step * MID_RUN);
  mid.style.strokeDasharray = `${reached} ${DASH_PERIOD - reached}`;
  // A zero-length dash with round caps would still draw a dot.
  mid.style.opacity = reached ? "" : "0";
  const run = Math.round(FIRST_RUN + step * (LAST_RUN - FIRST_RUN));
  lap.style.strokeDasharray = `${run} ${DASH_PERIOD - run}`;
}

export function ReplaySlider() {
  return (
    <div className={styles.replay}>
      <label htmlFor="gen" className={styles.label}>
        Replay generations
      </label>
      <input
        id="gen"
        type="range"
        min="1"
        max={GENERATIONS}
        defaultValue={GENERATIONS}
        aria-valuetext={LATER}
        onChange={replay}
        className={styles.range}
      />
      <div className={styles.ends}>
        <span>{EARLY}</span>
        <span>{LATER}</span>
      </div>
    </div>
  );
}
