import Link from "next/link";
import styles from "./ComingSoon.module.css";

export function ComingSoon({ title }: { title: string }) {
  return (
    <div className={styles.page}>
      <p className={styles.kicker}>Project · exploded view</p>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.text}>The exploded view is coming soon.</p>
      <Link href="/#projects" className={styles.back}>
        Back to projects
      </Link>
    </div>
  );
}
