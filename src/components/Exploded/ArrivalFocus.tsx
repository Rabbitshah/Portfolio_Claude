"use client";

import { useEffect } from "react";
import { takeArrival } from "@/components/Work/arrival";

export function ArrivalFocus({ slug }: { slug: string }) {
  useEffect(() => {
    if (takeArrival(slug)) document.querySelector("h1")?.focus();
  }, [slug]);
  return null;
}
