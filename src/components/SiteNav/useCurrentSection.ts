"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { NavId } from "./navItems";

const SECTION_IDS = [
  "about",
  "experience",
  "projects",
  "research-preview",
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
    // The footer is too short to reach the band, so the end of the page is "contact".
    const atEnd = () =>
      window.scrollY > 0 &&
      window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2;
    const update = () => {
      const hit = atEnd()
        ? "contact"
        : SECTION_IDS.find((id) => visible.has(id));
      // The research teaser on the home page lights up the Research tab.
      setSeen({
        path: pathname,
        id: hit === "research-preview" ? "research" : hit,
      });
    };
    window.addEventListener("scroll", update, { passive: true });
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        }
        update();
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
      window.removeEventListener("scroll", update);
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
