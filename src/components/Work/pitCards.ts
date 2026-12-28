import type { Project } from "@/lib/content";

export type PitCardData = {
  slug: string;
  title: string;
  file: string;
  subtitle: string;
  stack: string;
  href: string | undefined;
  meta: string | undefined;
  note: string | undefined;
  number: string;
  category?: Project["category"];
};

const two = (n: number) => String(n).padStart(2, "0");

export function cardNumber(position: number, total: number): string {
  return `${two(position)} / ${two(total)}`;
}

function metaLabel({ links, status }: Project): string | undefined {
  if (links.live) return "Live ↗";
  if (links.code) return "Code ↗";
  if (links.paper) return "Paper ↗";
  return status === "in-progress" ? "In progress" : undefined;
}

// TODO(content): the canvas note on the 2D Shooter card (is it a course project?) is not
// confirmed, so it is never rendered. The note here comes from `role` only.
export function toPitCards(items: Project[], offset: number): PitCardData[] {
  return items.map((project, index) => ({
    slug: project.slug,
    title: project.title,
    file: project.window,
    subtitle: project.subtitle,
    stack: project.stack.join(" · "),
    href: project.links.live ?? project.links.code ?? project.links.paper,
    meta: metaLabel(project),
    note: project.role,
    number: cardNumber(offset + index + 1, offset + items.length),
    ...(project.category ? { category: project.category } : {}),
  }));
}
