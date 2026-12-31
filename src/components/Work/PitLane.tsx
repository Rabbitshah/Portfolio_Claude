import type { PitCardData } from "./pitCards";
import { ShotImage } from "@/components/Shots/ShotImage";
import { shots } from "../../../content/shots";
import styles from "./PitLane.module.css";

type Props = {
  cards: PitCardData[];
  count?: number;
};

function CardContent({ card }: { card: PitCardData }) {
  return (
    <>
      <div className={styles.bar}>
        <span aria-hidden="true" className={styles.dotRed} />
        <span aria-hidden="true" className={styles.dotGold} />
        <span aria-hidden="true" className={styles.dotGreen} />
        <span className={styles.file}>{card.file}</span>
        <span className={styles.number}>{card.number}</span>
      </div>
      {shots[card.slug] && (
        <ShotImage shot={shots[card.slug]![0]!} className={styles.shot} />
      )}
      <div className={styles.body}>
        <h4 className={styles.name}>{card.title}</h4>
        <div className={styles.sub}>{card.subtitle}</div>
        <div className={styles.stack}>{card.stack}</div>
        <div className={styles.foot}>
          <span className={styles.meta}>{card.meta}</span>
          <span className={styles.note}>{card.note}</span>
        </div>
      </div>
    </>
  );
}

export function PitLane({ cards, count = cards.length }: Props) {
  return (
    <section aria-label="More projects" className={styles.lane}>
      <div className={styles.divider}>
        <h3 className={styles.label}>
          The pit lane · {count} more
          <span className={styles.labelTail}> projects</span>
        </h3>
        <span aria-hidden="true" className={styles.rule} />
      </div>
      <div className={styles.grid}>
        {cards.map((card) =>
          !card.href ? (
            <a
              key={card.slug}
              data-pit-card
              data-title={card.title}
              className={styles.card}
              href={`/projects/${card.slug}`}
            >
              <CardContent card={card} />
            </a>
          ) : (
            <a
              key={card.slug}
              data-pit-card
              data-title={card.title}
              className={styles.card}
              href={card.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <CardContent card={card} />
            </a>
          ),
        )}
      </div>
    </section>
  );
}
