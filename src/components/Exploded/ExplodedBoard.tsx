import { NAV_ITEMS, PAGES_LIVE } from "@/components/SiteNav/navItems";
import type { ExplodedBoardData, ExplodedLayer } from "@/lib/content";
import { ArrivalFocus } from "./ArrivalFocus";
import { BoardIsland } from "./BoardIsland";
import styles from "./Exploded.module.css";

const projectsLink = NAV_ITEMS.find((item) => item.id === "projects")!;

/** Plain text of every layer. Shown when JavaScript is off. */
function LayerList({
  title,
  layers,
}: {
  title: string;
  layers: ExplodedLayer[];
}) {
  return (
    <section>
      <h2 className={styles.detailName}>{title}</h2>
      {layers.map((layer) => (
        <article key={layer.name} className={styles.plainLayer}>
          <h3 className={styles.plainName}>{layer.name}</h3>
          <p className={styles.what}>{layer.what}</p>
          <ul className={styles.tech}>
            {layer.tech.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {layer.paths.length > 0 && (
            <div className={styles.paths}>
              {layer.paths.map((path) => (
                <code key={path}>{path}</code>
              ))}
            </div>
          )}
          {layer.note && <p className={styles.note}>{layer.note}</p>}
        </article>
      ))}
    </section>
  );
}

export function ExplodedBoard({ board }: { board: ExplodedBoardData }) {
  return (
    <main className={styles.board} data-exploded-board="">
      <div className={styles.track} data-board-track="">
        <div className={styles.canvas}>
          <header className={styles.header}>
            <div className={styles.kicker}>{board.kicker}</div>
            <ArrivalFocus slug={board.slug} />
            <h1 className={styles.title} tabIndex={-1}>
              {board.title}
              <span className={styles.dot}>.</span>
            </h1>
            {/* No #projects section on `/` while the gallery is on hold. */}
            <a
              href={PAGES_LIVE.gallery ? projectsLink.href : "/"}
              className={styles.back}
            >
              {PAGES_LIVE.gallery ? projectsLink.label : "Back to home"}
            </a>
          </header>

          <BoardIsland board={board} />

          <ul className={styles.chips}>
            {board.chips.map((chip) => (
              <li key={chip} className={styles.chip}>
                {chip}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={styles.plain}>
        <LayerList title="Architecture" layers={board.arch} />
        <LayerList title={board.screenLabel} layers={board.screen} />
      </div>
    </main>
  );
}
