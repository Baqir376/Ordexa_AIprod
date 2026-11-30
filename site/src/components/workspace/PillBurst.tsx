"use client";

import { useEffect, useRef } from "react";

import { sfx } from "../Sound";

const COLORS = [
  ["#f1b21a", "#ffffff"],
  ["#0e5a3a", "#ffffff"],
  ["#e2402b", "#ffffff"],
  ["#a9cbea", "#ffffff"],
  ["#0e5a3a", "#f1b21a"],
];

/** Approve -> a burst of two-tone capsules from the button, with gravity and spin. Canvas, about 1.8 s. */
export function PillBurst({ at, fire }: { at: { x: number; y: number } | null; fire: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!fire || !at || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = ref.current;
    const g = c?.getContext("2d");
    if (!c || !g) return; // no 2D canvas (very old or locked-down browsers): approval still works, just no confetti
    const dpr = Math.min(devicePixelRatio, 2);
    c.width = innerWidth * dpr;
    c.height = innerHeight * dpr;
    g.scale(dpr, dpr);
    const pills = Array.from({ length: 70 }, (_, i) => {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      const v = 7 + Math.random() * 9;
      return { x: at.x, y: at.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, w: 9 + Math.random() * 6, c: COLORS[i % COLORS.length] };
    });
    [0, 90, 180, 300].forEach((d) => setTimeout(() => sfx("pop"), d));
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = (t - t0) / 1000;
      g.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of pills) {
        p.vy += 0.38;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.r += p.vr;
        g.save();
        g.globalAlpha = Math.max(0, 1 - Math.max(0, k - 1.1) / 0.7);
        g.translate(p.x, p.y);
        g.rotate(p.r);
        const h = p.w * 0.45;
        g.beginPath();
        g.roundRect(-p.w, -h, p.w, h * 2, [h, 0, 0, h]);
        g.fillStyle = p.c[0];
        g.fill();
        g.beginPath();
        g.roundRect(0, -h, p.w, h * 2, [0, h, h, 0]);
        g.fillStyle = p.c[1];
        g.fill();
        g.restore();
      }
      if (k < 1.9) raf = requestAnimationFrame(tick);
      else g.clearRect(0, 0, innerWidth, innerHeight);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [fire, at]);
  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-[150] h-full w-full" aria-hidden />;
}
