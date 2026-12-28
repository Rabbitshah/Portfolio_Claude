"use client";

import { useState } from "react";
import type { FeaturedProject } from "@/lib/content";
import { FeaturedList } from "./FeaturedList";
import { FeaturedRoad, type RoadItem } from "./FeaturedRoad";
import { FilterChips, type Chip, type FilterValue } from "./FilterChips";
import styles from "./Gallery.module.css";
import { PitLane } from "./PitLane";
import type { PitCardData } from "./pitCards";

type Props = {
  items: FeaturedProject[];
  road: RoadItem[];
  cards: PitCardData[];
  chips: Chip[];
};

export function Gallery({ items, road, cards, chips }: Props) {
  const [active, setActive] = useState<FilterValue>("All");
  const visibleCards = cards.filter(
    (card) => active === "All" || card.category === active,
  );
  // Projects on the road are never removed, only dimmed.
  const dimmed = road
    .filter((item) => active !== "All" && item.category !== active)
    .map((item) => item.slug);

  return (
    <>
      <FeaturedRoad items={road} dimmed={dimmed}>
        <FilterChips chips={chips} active={active} onSelect={setActive} />
      </FeaturedRoad>
      <FeaturedList
        items={items}
        total={items.length + cards.length}
        dimmed={dimmed}
      />
      <div className={styles.narrowOnly}>
        <PitLane
          boards={road.filter((it) => it.board).map((it) => it.slug)}
          cards={visibleCards}
          count={cards.length}
        />
      </div>
    </>
  );
}
