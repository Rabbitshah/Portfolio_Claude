// Ported from docs/design/canvas/Research.dc.html.
import Link from "next/link";
import type { Paper } from "@/lib/content";
import { ReplaySlider } from "./ReplaySlider";
import styles from "./Research.module.css";

export const TRACK =
  "M 130 230 C 130 110, 250 70, 350 110 S 560 90, 580 230 C 600 360, 460 400, 350 370 S 130 370, 130 230 Z";

// [x1, y1, x2, y2, line class]
const LINKS = [
  [40, 30, 150, 60, styles.linkIn],
  [40, 30, 150, 110, styles.linkOff],
  [40, 70, 150, 60, styles.linkOff],
  [40, 70, 150, 110, styles.linkIn],
  [40, 110, 150, 110, styles.linkOff],
  [40, 110, 150, 160, styles.linkIn],
  [40, 150, 150, 110, styles.linkOff],
  [40, 150, 150, 160, styles.linkOff],
  [40, 190, 150, 160, styles.linkIn],
  [40, 190, 150, 60, styles.linkOff],
  [150, 60, 260, 80, styles.linkOut],
  [150, 110, 260, 80, styles.linkOff],
  [150, 110, 260, 140, styles.linkOut],
  [150, 160, 260, 140, styles.linkOff],
] as const;

export function Research({ paper }: { paper: Paper }) {
  return (
    <div className={styles.root} data-research="">
      <div className={styles.intro}>
        <p className={styles.kicker}>
          <span className={styles.kickerDot} />
          Chapter 04 / Test track
        </p>
        <h1 className={styles.title}>A car that learns the track on its own</h1>
        <p className={styles.lead}>
          A paper I co-authored uses NEAT, an evolutionary algorithm, to grow a
          small neural network that drives an autonomous car around a track.
          Every generation, the best drivers survive and the rest are dropped.
        </p>

        <div className={styles.tiles}>
          <div className={styles.tile}>
            <div className={styles.tileLabel}>VENUE</div>
            <div className={styles.tileValue}>{paper.venueShort}</div>
          </div>
          {/* TODO(content): add the track completion (97%) and training time (6×) tiles
              once both are confirmed against the paper's own results. */}
        </div>

        <div className={styles.paper}>
          <h2 className={styles.paperTitle}>{paper.title}</h2>
          {paper.authors && (
            <p className={styles.byline}>{paper.authors.join(", ")}</p>
          )}
          <p className={styles.byline}>
            {paper.venue}
            {paper.pages ? `, pp. ${paper.pages}` : ""}
          </p>
          {paper.highlights && (
            <ul className={styles.points}>
              {paper.highlights.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          )}
          {paper.url && (
            <a
              href={paper.url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.read}
            >
              Read on IEEE Xplore ↗
            </a>
          )}
        </div>

        <ReplaySlider />
      </div>

      <p className={styles.illustration}>Illustration, not measured data</p>

      <div aria-hidden="true" className={styles.scene}>
        <div className={styles.tilt}>
          <div className={styles.ground}>
            <svg
              width="700"
              height="460"
              viewBox="0 0 700 460"
              className={styles.track}
            >
              <path d={TRACK} className={styles.asphalt} />
              <path d={TRACK} className={styles.bestLap} data-best-lap="" />
              <path d={TRACK} className={styles.midLap} data-mid-lap="" />
              <path d={TRACK} className={styles.crashLap} />
              <rect
                x="98"
                y="226"
                width="64"
                height="6"
                className={styles.start}
              />
              <circle cx="152" cy="118" r="9" className={styles.crash} />
            </svg>
          </div>

          <div className={styles.brain}>
            <div className={styles.brainBar}>
              <span className={styles.redDot} />
              <span className={styles.cyanDot} />
              <span className={styles.greenDot} />
              <span className={styles.file}>brain.neat</span>
            </div>
            <svg
              width="300"
              height="220"
              viewBox="0 0 300 220"
              role="img"
              aria-label="Small evolved neural network: sensor inputs, hidden nodes, outputs for steering and throttle"
              className={styles.net}
            >
              {LINKS.map(([x1, y1, x2, y2, line]) => (
                <line
                  key={`${x1}-${y1}-${x2}-${y2}`}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  className={line}
                />
              ))}
              {[30, 70, 110, 150, 190].map((y) => (
                <circle
                  key={y}
                  cx="40"
                  cy={y}
                  r="9"
                  className={styles.sensor}
                />
              ))}
              {[60, 110, 160].map((y) => (
                <circle
                  key={y}
                  cx="150"
                  cy={y}
                  r="9"
                  className={styles.hidden}
                />
              ))}
              {[80, 140].map((y) => (
                <circle
                  key={y}
                  cx="260"
                  cy={y}
                  r="9"
                  className={styles.output}
                />
              ))}
            </svg>
            <div className={styles.legend}>
              <span>sensors</span>
              <span>evolved</span>
              <span>steer, speed</span>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.next}>
        <Link href="/#experience" className={styles.nextLabel}>
          Next: experience checkpoints ↓
        </Link>
        <span className={styles.count}>04 / 07</span>
      </div>
    </div>
  );
}
