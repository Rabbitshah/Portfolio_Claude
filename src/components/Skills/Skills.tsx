import type { CSSProperties } from "react";
import { skillGroups } from "@/lib/content";
import { PinBoard } from "./PinBoard";
import styles from "./Skills.module.css";

function labelText(category: string): string {
  return category.replace(/&/g, "AND").toUpperCase();
}

export function Skills() {
  // Pins go in reading order across every group.
  let pinned = 0;

  return (
    <div className={styles.root}>
      <p className={styles.eyebrow}>
        <span className={styles.dot} />
        06 / Skills
      </p>
      <h2 className={styles.title}>
        The <span className={styles.accent}>toolbox.</span>
      </h2>

      <PinBoard className={styles.card}>
        <p className={styles.file}>skills.json</p>
        <dl className={styles.rows}>
          {skillGroups.map((group) => (
            <div key={group.category} className={styles.row}>
              <dt className={styles.label}>{labelText(group.category)}</dt>
              <dd className={styles.chips}>
                <ul className={styles.chipList}>
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className={styles.chip}
                      style={{ "--i": pinned++ } as CSSProperties}
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </PinBoard>
    </div>
  );
}
