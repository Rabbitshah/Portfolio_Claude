"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { NavId } from "./navItems";

const SECTION_IDS = [
  "about",
  "experience",
  "projects",
  "certifications",
  "skills",
  "contact",
] as const;

function useSectionInView(enabled: boolean): NavId | undefined {
  const pathname = usePathname();
  const [seen, setSeen] = useState<{ path: string; id: NavId | undefined }>();

  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === "undefined") return;
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        }
        const hit = SECTION_IDS.find((id) => visible.has(id));
        setSeen({ path: pathname, id: hit });
      },
      // A thin band near the top of the screen decides the current section.
      { rootMargin: "-20% 0px -75% 0px" },
    );
    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => {
      observer.disconnect();
      // A later visit to the same path must see its section again.
      setSeen(undefined);
    };
  }, [enabled, pathname]);

  return enabled && seen?.path === pathname ? seen.id : undefined;
}

/** The nav item for what is on screen: the research page, or a home page section. */
export function useCurrentSection(active?: NavId): NavId | undefined {
  const onResearch = usePathname() === "/research";
  const page = active ?? (onResearch ? "research" : undefined);
  const seen = useSectionInView(page === undefined);
  return page ?? seen;
}
