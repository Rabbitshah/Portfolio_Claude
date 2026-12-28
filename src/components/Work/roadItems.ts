import type { FeaturedProject, Project } from "@/lib/content";
import type { RoadItem } from "./FeaturedRoad";

// Parking order for the projects that are not featured: the empty front-right slot first.
const FREE: readonly (readonly [-1 | 1, number])[] = [
  [1, 0],
  [-1, 2],
  [1, 2],
  [-1, 3],
  [1, 3],
  [-1, 4],
  [1, 4],
  [-1, 5],
  [1, 5],
];

function linkOf({ links }: Project): RoadItem["link"] {
  if (links.live) return { href: links.live, label: "Open live site" };
  if (links.code) return { href: links.code, label: "View code" };
  if (links.paper) return { href: links.paper, label: "Read the paper" };
  return null;
}

export function toRoadItems(
  featured: FeaturedProject[],
  rest: Project[],
  boards: readonly string[] = [],
): RoadItem[] {
  if (rest.length > FREE.length) {
    throw new Error("Not enough parking spots on the road: add one to FREE");
  }
  const parked = rest.map((project, index): RoadItem => {
    const [side, depth] = FREE[index]!;
    return {
      slug: project.slug,
      file: project.window,
      title: project.title,
      subtitle: project.subtitle,
      stack: project.stack,
      summary: project.short,
      link: linkOf(project),
      ...(boards.includes(project.slug) ? { board: true } : { soon: true }),
      ...(project.status === "in-progress" ? { status: "In progress" } : {}),
      ...(project.category ? { category: project.category } : {}),
      side,
      depth,
    };
  });
  return [...featured, ...parked];
}
