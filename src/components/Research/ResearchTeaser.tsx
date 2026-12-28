import Link from "next/link";
import type { Paper } from "@/lib/content";
import { TRACK } from "./Research";
import styles from "./ResearchTeaser.module.css";

/** The home page's way into /research. The wording is taken from that page. */
export function ResearchTeaser({ paper }: { paper: Paper }) {
  return (
    <div className={styles.root}>
      <div>
        <p className={styles.kicker}>
          <span className={styles.dot} />
          Chapter 04 / Test track
        </p>
        <h2 className={styles.title}>A car that learns the track on its own</h2>
        <p className={styles.lead}>
          A paper I co-authored uses NEAT, an evolutionary algorithm, to grow a
          small neural network that drives an autonomous car around a track.
        </p>
        <p className={styles.venue}>{paper.venueShort}</p>
        <Link href="/research" className={styles.link}>
          See the replay →
        </Link>
      </div>
      <svg aria-hidden="true" viewBox="80 40 540 380" className={styles.track}>
        <path d={TRACK} className={styles.asphalt} />
        <path d={TRACK} pathLength={100} className={styles.lap} />
      </svg>
    </div>
  );
}
