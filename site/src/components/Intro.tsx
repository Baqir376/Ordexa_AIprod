"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { createContext, useContext, useEffect, useState } from "react";

import { EASE } from "@/lib";

import { Mark } from "./Mark";

const ReadyCtx = createContext(false);
/** true once the intro has opened; hero animations wait for it */
export const useIntroDone = () => useContext(ReadyCtx);

const LETTERS = "ORDEXA".split("");

/**
 * Opening: the mark draws itself (ring, blade, X), the name rises, then the screen is cut open along the blade's
 * angle and the two halves slide apart onto the page. A repeat visit in the same tab gets a short version.
 */
export function Intro({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<"draw" | "split" | "done">("draw");
  const [quick, setQuick] = useState(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("ordexa-intro") === "1";
      sessionStorage.setItem("ordexa-intro", "1");
    } catch {}
    if (reduce) {
      setPhase("done");
      return;
    }
    setQuick(seen);
    const a = setTimeout(() => setPhase("split"), seen ? 650 : 1850);
    const b = setTimeout(() => setPhase("done"), seen ? 1300 : 2750);
    document.documentElement.style.overflow = "hidden";
    const c = setTimeout(() => (document.documentElement.style.overflow = ""), seen ? 900 : 2100);
    return () => [a, b, c].forEach(clearTimeout);
  }, [reduce]);

  // blade line in screen terms: from 62% at the top to 38% at the bottom
  const top = "polygon(0 0, 62% 0, 38% 100%, 0 100%)";
  const bottom = "polygon(62% 0, 100% 0, 100% 100%, 38% 100%)";

  return (
    <ReadyCtx.Provider value={phase !== "draw"}>
      {children}
      <AnimatePresence>
        {phase !== "done" && (
          <motion.div key="intro" className="fixed inset-0 z-[100] pointer-events-none" exit={{ opacity: 0 }}>
            {[top, bottom].map((clip, i) => (
              <motion.div
                key={i}
                className="absolute inset-0 bg-paper"
                style={{ clipPath: clip }}
                animate={phase === "split" ? { x: i ? "28%" : "-28%", y: i ? "40%" : "-40%", opacity: 0.0 } : { x: 0, y: 0 }}
                transition={{ duration: 0.95, ease: [0.76, 0, 0.24, 1] }}
              />
            ))}
            {/* the cut itself: a hairline of light along the blade */}
            <motion.div
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={phase === "split" ? { opacity: [0, 1, 0] } : { opacity: 0 }}
              transition={{ duration: 0.6, times: [0, 0.25, 1] }}
            >
              <svg className="h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                <line x1="62" y1="0" x2="38" y2="100" stroke="#0f5d3e" strokeWidth="0.35" vectorEffect="non-scaling-stroke" />
              </svg>
            </motion.div>
            <motion.div
              className="absolute inset-0 flex flex-col items-center justify-center gap-6"
              animate={phase === "split" ? { opacity: 0, scale: 1.08, filter: "blur(8px)" } : {}}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <Mark draw={!quick} className="h-24 w-24 text-ink md:h-28 md:w-28" />
              <div className="flex gap-[0.55em] display font-bold text-ink text-sm tracking-[0.5em] md:text-base" aria-label="Ordexa">
                {LETTERS.map((l, i) => (
                  <motion.span
                    key={i}
                    initial={quick ? false : { y: 14, opacity: 0, filter: "blur(6px)" }}
                    animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                    transition={{ delay: 1.0 + i * 0.05, duration: 0.5, ease: EASE }}
                  >
                    {l}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ReadyCtx.Provider>
  );
}
