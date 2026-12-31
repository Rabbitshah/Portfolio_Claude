"use client";

import { useState } from "react";

// "Email me" does nothing for a visitor with no mail app, so the address can be copied.
export function CopyEmail({
  email,
  className,
}: {
  email: string;
  className?: string;
}) {
  const [note, setNote] = useState("Copy email");

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setNote("Copied");
    } catch {
      // No clipboard access: show the address so it can be typed or selected.
      setNote(email);
    }
  }

  return (
    <button type="button" className={className} onClick={copy}>
      <span aria-live="polite">{note}</span>
    </button>
  );
}
