"use client";

import { motion, type MotionValue, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

import { cn } from "@/lib";

/*
 * Living backgrounds: medicine shapes (two-tone capsules, scored tablets, pharmacy crosses, chat bubbles) drifting
 * behind a section. Each moves at its own speed with the scroll (parallax) and turns slowly, so the page feels like a
 * counter with things on it, never a flat template. Decorative only (aria-hidden, no pointer events).
 */
type Kind = "capsule" | "tablet" | "cross" | "bubble" | "ring";
type Item = { k: Kind; x: number; y: number; s: number; r: number; speed: number; c: string; c2?: string };

const SETS: Record<string, Item[]> = {
  warm: [
    { k: "capsule", x: 1, y: 44, s: 1.1, r: -30, speed: 90, c: "#e2402b", c2: "#ffffff" },
    { k: "tablet", x: 88, y: 18, s: 1, r: 0, speed: -60, c: "#ffffff" },
    { k: "cross", x: 92, y: 62, s: 0.9, r: 12, speed: 120, c: "#0e5a3a" },
    { k: "capsule", x: 14, y: 78, s: 0.8, r: 40, speed: -80, c: "#f1b21a", c2: "#ffffff" },
    { k: "bubble", x: 74, y: 88, s: 0.9, r: -8, speed: 70, c: "#d9fdd3" },
    { k: "ring", x: 70, y: 4, s: 0.7, r: 0, speed: 40, c: "#a9cbea" },
  ],
  cool: [
    { k: "tablet", x: 8, y: 20, s: 1.2, r: 0, speed: -70, c: "#cde6d3" },
    { k: "capsule", x: 90, y: 14, s: 1, r: 25, speed: 100, c: "#0e5a3a", c2: "#cde6d3" },
    { k: "cross", x: 4, y: 70, s: 0.8, r: -10, speed: 60, c: "#e2402b" },
    { k: "capsule", x: 86, y: 74, s: 0.9, r: -50, speed: -90, c: "#a9cbea", c2: "#ffffff" },
    { k: "bubble", x: 52, y: 92, s: 0.8, r: 6, speed: 50, c: "#ffffff" },
  ],
  dark: [
    { k: "capsule", x: 6, y: 16, s: 1, r: -20, speed: 80, c: "#f1b21a", c2: "#f3eee3" },
    { k: "tablet", x: 92, y: 24, s: 1.1, r: 0, speed: -70, c: "#f3eee3" },
    { k: "cross", x: 88, y: 76, s: 0.9, r: 15, speed: 110, c: "#cde6d3" },
    { k: "ring", x: 10, y: 82, s: 0.9, r: 0, speed: -50, c: "#f1b21a" },
  ],
};

export function Floaters({ set = "warm", className }: { set?: keyof typeof SETS; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  return (
    <div ref={ref} aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {SETS[set].map((it, i) => (
        <Floater key={i} it={it} p={scrollYProgress} i={i} />
      ))}
    </div>
  );
}

function Floater({ it, p, i }: { it: Item; p: MotionValue<number>; i: number }) {
  const y = useTransform(p, [0, 1], [it.speed, -it.speed]);
  const rotate = useTransform(p, [0, 1], [it.r - 25, it.r + 25]);
  return (
    <motion.div className="absolute" style={{ left: `${it.x}%`, top: `${it.y}%`, y, rotate }}>
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 5 + (i % 3), repeat: Infinity, ease: "easeInOut", delay: i * 0.4 }}
        style={{ scale: it.s }}
      >
        <Shape it={it} />
      </motion.div>
    </motion.div>
  );
}

function Shape({ it }: { it: Item }) {
  const stroke = "#161514";
  if (it.k === "capsule")
    return (
      <svg width="120" height="52" viewBox="0 0 120 52">
        <path d="M26 2h34v48H26a24 24 0 0 1 0-48Z" fill={it.c} stroke={stroke} strokeWidth="2.5" />
        <path d="M60 2h34a24 24 0 0 1 0 48H60Z" fill={it.c2} stroke={stroke} strokeWidth="2.5" />
        <path d="M18 14c4-4 10-6 16-6" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".6" />
      </svg>
    );
  if (it.k === "tablet")
    return (
      <svg width="78" height="78" viewBox="0 0 78 78">
        <circle cx="39" cy="39" r="35" fill={it.c} stroke={stroke} strokeWidth="2.5" />
        <path d="M12 39h54" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="39" cy="39" r="27" fill="none" stroke={stroke} strokeWidth="1.2" opacity=".25" />
      </svg>
    );
  if (it.k === "cross")
    return (
      <svg width="70" height="70" viewBox="0 0 70 70">
        <path d="M24 3h22v21h21v22H46v21H24V46H3V24h21Z" fill={it.c} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
    );
  if (it.k === "bubble")
    return (
      <svg width="110" height="70" viewBox="0 0 110 70">
        <path d="M14 4h82a10 10 0 0 1 10 10v32a10 10 0 0 1-10 10H30L14 66V56a10 10 0 0 1-10-10V14A10 10 0 0 1 14 4Z" fill={it.c} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M22 24h58M22 36h40" stroke={stroke} strokeWidth="3" strokeLinecap="round" opacity=".35" />
      </svg>
    );
  return (
    <svg width="90" height="90" viewBox="0 0 90 90">
      <circle cx="45" cy="45" r="38" fill="none" stroke={it.c} strokeWidth="10" strokeDasharray="10 12" />
    </svg>
  );
}
