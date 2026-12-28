"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

/**
 * Holds the chips back until the board is on screen, then lets the stylesheet pin them one at a
 * time. Without JavaScript, or with reduced motion, every chip is simply there.
 */
export function PinBoard({
  className,
  children,
}: {
  className: string | undefined;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pin, setPin] = useState<"wait" | "go">();

  useEffect(() => {
    const board = ref.current;
    if (!board || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) {
        setPin((p) => p ?? "wait");
        return;
      }
      setPin("go");
      seen.disconnect();
    });
    seen.observe(board);
    return () => seen.disconnect();
  }, []);

  return (
    <div ref={ref} className={className} data-pin={pin}>
      {children}
    </div>
  );
}
