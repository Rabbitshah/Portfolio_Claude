"use client";

import { useEffect, useRef } from "react";
import { useFinePointer } from "@/hooks/useFinePointer";
import styles from "./Footer.module.css";

const SIZE = 15;
const LIFE = 1300;
// The canvas five. Values are read from the CSS variables, never written here.
const PALETTE = ["--accent", "--accent-text", "--cyan", "--ink", "--gold"];

interface Cell {
  col: number;
  row: number;
  colour: number;
  t: number;
}

/**
 * The tyre-mark grid: a canvas that lights 15px cells under the pointer and fades them out over
 * 1300 ms. Ported from the Footer.dc.html script. Without a fine pointer, or with reduced motion,
 * nothing is attached and the canvas stays empty. The frame loop runs only while cells exist.
 */
export function TyreTrail() {
  const ref = useRef<HTMLCanvasElement>(null);
  const fine = useFinePointer();

  useEffect(() => {
    if (!fine) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current;
    if (!canvas) return;

    const cells = new Map<string, Cell>();
    let raf = 0;

    const light = (col: number, row: number) => {
      const colour = Math.floor(Math.random() * PALETTE.length);
      cells.set(`${col}:${row}`, { col, row, colour, t: performance.now() });
    };

    const frame = () => {
      raf = 0;
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (
        canvas.width !== Math.round(w * dpr) ||
        canvas.height !== Math.round(h * dpr)
      ) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const style = getComputedStyle(canvas);
      const colours = PALETTE.map((name) =>
        style.getPropertyValue(name).trim(),
      );
      const now = performance.now();
      cells.forEach((cell, key) => {
        const age = now - cell.t;
        if (age > LIFE) {
          cells.delete(key);
          return;
        }
        ctx.globalAlpha = 1 - age / LIFE;
        ctx.fillStyle = colours[cell.colour] ?? "";
        ctx.fillRect(
          cell.col * SIZE + 1,
          cell.row * SIZE + 1,
          SIZE - 1,
          SIZE - 1,
        );
      });
      ctx.globalAlpha = 1;
      if (cells.size > 0) raf = requestAnimationFrame(frame);
    };

    const onMove = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const col = Math.floor((event.clientX - rect.left) / SIZE);
      const row = Math.floor((event.clientY - rect.top) / SIZE);
      light(col, row);
      if (Math.random() < 0.55) {
        light(
          col + Math.round((Math.random() - 0.5) * 6),
          row + Math.round((Math.random() - 0.5) * 2),
        );
      }
      if (Math.random() < 0.25) {
        light(
          col + Math.round((Math.random() - 0.5) * 10),
          row + Math.round((Math.random() - 0.5) * 3),
        );
      }
      if (!raf) raf = requestAnimationFrame(frame);
    };

    canvas.addEventListener("mousemove", onMove);
    return () => {
      canvas.removeEventListener("mousemove", onMove);
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      cells.clear();
    };
  }, [fine]);

  return <canvas ref={ref} className={styles.canvas} aria-hidden="true" />;
}
