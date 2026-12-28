import Link from "next/link";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <main id="top" className={styles.page}>
      <h1 className={styles.title}>Page not found</h1>
      <Link href="/" className={styles.home}>
        Back to home
      </Link>
    </main>
  );
}
