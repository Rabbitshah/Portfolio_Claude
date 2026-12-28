import { featuredProjects, visibleProjects } from "@/lib/content";
import type { Chip, FilterValue, ProjectCategory } from "./FilterChips";
import { Gallery } from "./Gallery";
import { toPitCards } from "./pitCards";

const CATEGORIES: readonly ProjectCategory[] = [
  "Full-stack",
  "AI",
  "Web",
  "Game",
];

export function Work() {
  const rest = visibleProjects.filter((p) => !p.featured);
  const cards = toPitCards(rest, featuredProjects.length);
  const all = [...featuredProjects, ...rest];

  const countFor = (value: FilterValue) =>
    value === "All"
      ? all.length
      : all.filter((item) => item.category === value).length;

  const chips: Chip[] = (["All", ...CATEGORIES] as const).map((value) => ({
    value,
    label: value,
    count: countFor(value),
  }));

  return <Gallery items={featuredProjects} cards={cards} chips={chips} />;
}
