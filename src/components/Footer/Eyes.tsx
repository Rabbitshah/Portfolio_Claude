"use client";

import { useEffect } from "react";
import { useFinePointer } from "@/hooks/useFinePointer";

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

/**
 * Moves the two pupils of the finish-line car ([data-eye] inside [data-finish]) with the pointer.
 * Ported from the Footer.dc.html script. Renders nothing. Only runs with a fine pointer and no
 * reduced-motion preference; otherwise the car sits still.
 */
export function Eyes() {
  const fine = useFinePointer();

  useEffect(() => {
    if (!fine) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.querySelector<HTMLElement>("[data-finish]");
    if (!root) return;
    const pupils = Array.from(root.querySelectorAll<HTMLElement>("[data-eye]"));
    if (pupils.length === 0) return;

    const onMove = (event: MouseEvent) => {
      const top = root.getBoundingClientRect().top;
      const x = (event.clientX / (window.innerWidth || 1440) - 0.5) * 10;
      const y = clamp((event.clientY - top - 120) / 300, -0.5, 0.5) * 8;
      const shift = `translate(${Number(x.toFixed(2))}px, ${Number(y.toFixed(2))}px)`;
      for (const pupil of pupils) {
        pupil.style.transform = shift;
      }
    };

    window.addEventListener("mousemove", onMove);
    return () => {
      window.removeEventListener("mousemove", onMove);
      for (const pupil of pupils) pupil.style.transform = "";
    };
  }, [fine]);

  return null;
}
