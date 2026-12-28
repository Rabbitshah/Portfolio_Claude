"use client";

import { useEffect, useRef, useState } from "react";
import type { ComponentType } from "react";
import styles from "./DriveSection.module.css";

// The game is loaded only when the visitor gets close, so the first load stays small.
export function DriveSection() {
  const ref = useRef<HTMLDivElement>(null);
  const [Game, setGame] = useState<ComponentType<{
    embedded?: boolean;
  }> | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        void import("./Drive").then((mod) => setGame(() => mod.Drive));
      },
      { rootMargin: "600px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={styles.holder}>
      {Game ? <Game embedded /> : <a href="/drive">Open drive mode</a>}
    </div>
  );
}
