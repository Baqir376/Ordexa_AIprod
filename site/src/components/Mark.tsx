"use client";

import { motion } from "motion/react";

import { EASE } from "@/lib";

/** The Ordexa mark (from the logo files): an O cut by a blade, with the X. `draw` animates it in, part by part. */
export function Mark({ draw = false, delay = 0, className = "", color = "currentColor" }: {
  draw?: boolean;
  delay?: number;
  className?: string;
  color?: string;
}) {
  const t = (s: number) => ({ delay: delay + s });
  return (
    <svg viewBox="440 140 420 400" className={className} aria-hidden>
      <defs>
        <clipPath id="ordexa-cut">
          <polygon points="0,0 858,0 294,848 0,848" />
        </clipPath>
      </defs>
      {draw ? (
        <>
          {/* the ring draws as a stroke, then the exact filled ring takes over */}
          <motion.ellipse
            cx="577.5" cy="333" rx="92" ry="122" fill="none" stroke={color} strokeWidth="40"
            clipPath="url(#ordexa-cut)"
            initial={{ pathLength: 0, opacity: 1 }}
            animate={{ pathLength: 1, opacity: [1, 1, 0] }}
            transition={{ pathLength: { duration: 0.9, ease: EASE, ...t(0) }, opacity: { duration: 1.2, times: [0, 0.8, 1], ...t(0) } }}
          />
          <motion.path
            clipPath="url(#ordexa-cut)" fillRule="evenodd" fill={color}
            d="M577,193 a114,140 0 1,0 0.01,0 Z M578,230 a70,104 0 1,1 -0.01,0 Z"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, ...t(0.85) }}
          />
          <motion.path
            fill={color} d="M772,155 Q659,346 527,523 Q640,332 772,155 Z"
            style={{ transformOrigin: "772px 155px" }}
            initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.38, ease: [0.7, 0, 0.2, 1], ...t(0.5) }}
          />
          <motion.polygon
            fill={color} points="777,200 817,200 636,473 593,473"
            initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 420, damping: 22, ...t(0.75) }}
          />
          <motion.polygon
            fill={color} points="714.6,310 815,473 768,473 689,340"
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 420, damping: 22, ...t(0.85) }}
          />
        </>
      ) : (
        <>
          <path clipPath="url(#ordexa-cut)" fillRule="evenodd" fill={color}
            d="M577,193 a114,140 0 1,0 0.01,0 Z M578,230 a70,104 0 1,1 -0.01,0 Z" />
          <path fill={color} d="M772,155 Q659,346 527,523 Q640,332 772,155 Z" />
          <polygon fill={color} points="777,200 817,200 636,473 593,473" />
          <polygon fill={color} points="714.6,310 815,473 768,473 689,340" />
        </>
      )}
    </svg>
  );
}
