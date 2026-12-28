"use client";

import { useState } from "react";
import type { FeaturedProject } from "@/lib/content";
import { FeaturedList } from "./FeaturedList";
import { FeaturedRoad } from "./FeaturedRoad";
import { FilterChips, type Chip, type FilterValue } from "./FilterChips";
import { PitLane } from "./PitLane";
import type { PitCardData } from "./pitCards";

type Props = {
  items: FeaturedProject[];
  cards: PitCardData[];
  chips: Chip[];
};

export function Gallery({ items, cards, chips }: Props) {
  const [active, setActive] = useState<FilterValue>("All");
  const visibleCards = cards.filter(
    (card) => active === "All" || card.category === active,
  );
  // Featured projects are never removed, only dimmed.
  const dimmed = items
    .filter((item) => active !== "All" && item.category !== active)
    .map((item) => item.slug);

  return (
    <>
      <FeaturedRoad items={items} dimmed={dimmed}>
        <FilterChips chips={chips} active={active} onSelect={setActive} />
      </FeaturedRoad>
      <FeaturedList
        items={items}
        total={items.length + cards.length}
        dimmed={dimmed}
      />
      <PitLane cards={visibleCards} count={cards.length} />
    </>
  );
}
