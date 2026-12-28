import { PAGES_LIVE } from "@/components/SiteNav/navItems";
import { site } from "@/lib/content";
import { Eyes } from "./Eyes";
import { Traffic } from "./Traffic";
import { TyreTrail } from "./TyreTrail";
import styles from "./Footer.module.css";

// Ported from docs/design/canvas/Footer.dc.html (Chapter 07, the finish line). The canvas has no
// form, so ContactForm stays on disk, unmounted.
const STRIP = [0, 1, 2, 3, 4, 5, 6, 7];

export function Footer() {
  const linkedin = site.links.linkedin.replace(/\/$/, "");

  return (
    <div className={styles.root} data-finish>
      <div className={styles.top}>
        <div className={styles.heading}>
          <p className={styles.eyebrow}>
            <span className={styles.dot} aria-hidden="true" />
            Chapter 07 / Finish line
          </p>
          <h2 className={styles.title}>You made it to the end. Say hi.</h2>
        </div>
        <div className={styles.links}>
          <a href={`mailto:${site.contact.email}`} className={styles.primary}>
            Email me
          </a>
          <a
            href={site.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.outline}
          >
            GitHub ↗
          </a>
          <a
            href={linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.outline}
          >
            LinkedIn ↗
          </a>
          {PAGES_LIVE.drive && (
            <a href="/drive" className={styles.outline}>
              Drive mode
            </a>
          )}
        </div>

        <div className={styles.car} data-finish-car aria-hidden="true">
          <div className={styles.roof} />
          <div className={styles.window} />
          <div className={styles.body} />
          <div className={`${styles.eye} ${styles.eyeLeft}`}>
            <div className={styles.pupil} data-eye />
          </div>
          <div className={`${styles.eye} ${styles.eyeRight}`}>
            <div className={styles.pupil} data-eye />
          </div>
          <div className={styles.mouth} />
        </div>
      </div>

      <div className={styles.strip} data-strip aria-hidden="true">
        {STRIP.map((i) => (
          <div key={i} />
        ))}
      </div>

      <div className={styles.trail} data-trail>
        <TyreTrail />
        <Traffic />
        <div className={styles.foot}>
          <span className={styles.hint}>
            Move your mouse across the grid: tyre marks in pixels
          </span>
          <span>{`© ${site.name} · ${site.location.city}, IN`}</span>
        </div>
      </div>
      <Eyes />
    </div>
  );
}
