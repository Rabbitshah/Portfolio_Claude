// content/featured.ts
// The three projects on the gallery road. Ported word for word from the `items` array in
// docs/design/canvas/Work.dc.html, which takes its facts from the exploded-view boards.
// Jarvis and Mafia Night are not in projects.ts (decision D-039).
// The front-right slot (side 1, depth 0) is empty on purpose.

import type { ProjectCategory } from "./projects";

export interface FeaturedProject {
  slug: string;
  file: string;
  title: string;
  subtitle: string;
  category?: ProjectCategory;
  stack: string[];
  side: -1 | 1;
  depth: 0 | 1;
}

export const featured: FeaturedProject[] = [
  {
    slug: "jarvis",
    file: "jarvis.py",
    title: "Jarvis",
    subtitle: "Local voice assistant",
    category: "AI",
    stack: ["FastAPI", "Ollama", "Whisper", "React"],
    side: -1,
    depth: 1,
  },
  {
    slug: "ecotracker",
    file: "ecotracker.app",
    title: "EcoTracker",
    subtitle: "Carbon footprint platform",
    category: "Full-stack",
    stack: ["Django", "DRF", "Celery", "Redis", "React"],
    side: 1,
    depth: 1,
  },
  {
    slug: "mafia-night",
    file: "mafia-night.tsx",
    title: "Mafia Night",
    subtitle: "Multiplayer party game, 5 to 15 players",
    category: "Full-stack",
    stack: ["React", "TypeScript", "Socket.IO", "Express"],
    side: -1,
    depth: 0,
  },
];
