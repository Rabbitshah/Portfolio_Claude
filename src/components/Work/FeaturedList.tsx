"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent } from "react";
import type { FeaturedProject } from "@/lib/content";
import { go, markArrival, prefersStill } from "./arrival";
import { cardNumber } from "./pitCards";
import { ShotImage } from "@/components/Shots/ShotImage";
import { shots } from "../../../content/shots";
import styles from "./FeaturedList.module.css";
import frame from "./PitLane.module.css";

type Props = {
  items: FeaturedProject[];
  total: number;
  dimmed?: readonly string[];
};

type Opening = { title: string; number: string; from: CSSProperties };

// Card-to-page open transition from docs/design/canvas/Open-Transition.dc.html.
const OPEN_MS = 650;

// Where the card and its title are now. The keyframes start from these.
function startOf(link: HTMLElement): CSSProperties {
  const card = link.parentElement!;
  const box = card.getBoundingClientRect();
  const title = card.querySelector("h3")!.getBoundingClientRect();
  const page = document.documentElement;
  return {
    "--top": `${box.top}px`,
    "--right": `${page.clientWidth - box.right}px`,
    "--bottom": `${page.clientHeight - box.bottom}px`,
    "--left": `${box.left}px`,
    "--title-left": `${title.left}px`,
    "--title-top": `${title.top}px`,
  } as CSSProperties;
}

// The small screen replacement for the 3D road: shown at 768px and below. Above that it is
// visually hidden, so screen readers get the projects while the road is aria-hidden. The card
// links are display:none there, or keyboard focus would land on something invisible.
export function FeaturedList({ items, total, dimmed = [] }: Props) {
  const [opening, setOpening] = useState<Opening | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    // Back can restore this page from the cache with the overlay still on it.
    const reset = () => setOpening(null);
    window.addEventListener("pageshow", reset);
    return () => {
      window.removeEventListener("pageshow", reset);
      clearTimeout(timer.current);
    };
  }, []);

  function onClick(
    event: MouseEvent<HTMLAnchorElement>,
    item: FeaturedProject,
    number: string,
  ) {
    // New tab, new window and download clicks belong to the browser.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    markArrival(item.slug);
    if (prefersStill()) return;
    event.preventDefault();
    setOpening({
      title: item.title,
      number,
      from: startOf(event.currentTarget),
    });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => go(`/projects/${item.slug}`), OPEN_MS);
  }

  return (
    <>
      {/* role="list": Safari drops list semantics when list-style is none. */}
      <ul
        data-feature-list
        role="list"
        aria-label="Featured projects"
        className={styles.featureList}
      >
        {items.map((item, index) => {
          const number = cardNumber(index + 1, total);
          return (
            <li key={item.slug}>
              <article
                data-feature-card
                data-dimmed={dimmed.includes(item.slug) ? "true" : undefined}
                className={`${frame.card} ${styles.featureCard}`}
              >
                <div className={frame.bar}>
                  <span aria-hidden="true" className={frame.dotRed} />
                  <span aria-hidden="true" className={frame.dotGold} />
                  <span aria-hidden="true" className={frame.dotGreen} />
                  <span className={frame.file}>{item.file}</span>
                  <span className={frame.number}>{number}</span>
                </div>
                {shots[item.slug] ? (
                  <ShotImage
                    shot={shots[item.slug]![0]!}
                    className={`${styles.placeholder} ${styles.cover}`}
                  />
                ) : (
                  <div aria-hidden="true" className={styles.placeholder} />
                )}
                <div className={styles.body}>
                  <h3 className={styles.name}>{item.title}</h3>
                  <div className={styles.sub}>{item.subtitle}</div>
                  <div className={styles.stack}>{item.stack.join(" · ")}</div>
                </div>
                {/* Covers the whole card. */}
                <a
                  href={`/projects/${item.slug}`}
                  aria-label={item.title}
                  className={styles.link}
                  onClick={(event) => onClick(event, item, number)}
                />
              </article>
            </li>
          );
        })}
      </ul>
      {opening && (
        <div
          aria-hidden="true"
          data-open-transition
          className={styles.overlay}
          style={opening.from}
        >
          <p className={styles.overlayNumber}>{opening.number}</p>
          <div className={styles.overlayTitle}>{opening.title}</div>
        </div>
      )}
    </>
  );
}
