import { shots } from "../../../content/shots";
import { ShotImage } from "./ShotImage";
import styles from "./ShotGrid.module.css";

export function ShotGrid({ slug }: { slug: string }) {
  const list = shots[slug];
  if (!list) return null;
  return (
    <section aria-label="Screens" className={styles.section}>
      <h2 className={styles.title}>Screens</h2>
      <div className={styles.grid}>
        {list.map((shot) => (
          <figure key={shot.src} className={styles.item}>
            <ShotImage shot={shot} className={styles.image} />
            <figcaption className={styles.note}>{shot.alt}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
