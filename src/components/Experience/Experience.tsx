import { experience } from "@/lib/content";
import type { Experience as Entry } from "@/lib/content";
import { formatDate } from "@/lib/format";
import styles from "./Experience.module.css";

function dateText(entry: Entry): string {
  const from = formatDate(entry.start).toUpperCase();
  const to = entry.end === null ? "PRESENT" : formatDate(entry.end);
  return `${from} - ${to.toUpperCase()}`;
}

function titleText(entry: Entry): string {
  return entry.team ? `${entry.role}, ${entry.team}` : entry.role;
}

function orgText(entry: Entry): string {
  const place = entry.location.split(",")[0]?.trim() ?? "";
  return place ? `${entry.org}, ${place}` : entry.org;
}

export function Experience() {
  return (
    <div className={styles.root}>
      <div className={styles.head}>
        <p className={styles.eyebrow}>
          <span className={styles.dot} />
          03 / Experience
        </p>
        <h2 className={styles.title}>
          Where I have <span className={styles.accent}>shipped.</span>
        </h2>
      </div>

      <div className={styles.list}>
        {experience.map((entry) => (
          <article key={entry.id} className={styles.entry}>
            <time dateTime={entry.start} className={styles.date}>
              {dateText(entry)}
            </time>
            <div className={styles.card}>
              <h3 className={styles.role}>{titleText(entry)}</h3>
              <p className={styles.org}>{orgText(entry)}</p>
              <ul className={styles.bullets}>
                {entry.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
