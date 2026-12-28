import { certifications } from "@/lib/content";
import { formatDate } from "@/lib/format";
import styles from "./Certifications.module.css";

export function Certifications() {
  return (
    <div className={styles.root}>
      <p className={styles.eyebrow}>
        <span className={styles.dot} />
        05 / Certifications
      </p>
      <h2 className={styles.title}>
        Proof, <span className={styles.accent}>on paper.</span>
      </h2>

      <ul className={styles.list}>
        {certifications.map((cert, index) => (
          <li key={cert.title} className={styles.card}>
            <span className={styles.num}>
              CERT / {String(index + 1).padStart(2, "0")}
            </span>
            <h3 className={styles.name}>{cert.title}</h3>
            <p className={styles.meta}>
              {cert.issuer}
              {/* TODO(content): the Coursera issue date is still unknown. */}
              {cert.issued
                ? ` · ${formatDate(cert.issued).toUpperCase()}`
                : null}
            </p>
            <p className={styles.desc}>{cert.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
