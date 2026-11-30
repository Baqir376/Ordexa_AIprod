"use client";

import { motion, type MotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useState } from "react";

import { cn } from "@/lib";

const SECTIONS = [
  ["top", "Start"],
  ["problem", "The problem"],
  ["how", "How it works"],
  ["desk", "The order desk"],
  ["try", "Try it"],
  ["features", "Features"],
  ["evidence", "Evidence"],
  ["download", "Download"],
] as const;

/**
 * The page's spine: a vertical line on the left that fills as you scroll, with a dot per section that lights up when
 * you reach it (click a dot to jump). Phones get a thin progress bar along the top instead.
 */
export function ScrollRail() {
  const { scrollYProgress } = useScroll();
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  const [marks, setMarks] = useState<{ id: string; label: string; at: number }[]>([]);
  const [p, setP] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", setP);

  useEffect(() => {
    const measure = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      setMarks(
        SECTIONS.flatMap(([id, label]) => {
          const el = document.getElementById(id);
          return el ? [{ id, label, at: Math.min(1, Math.max(0, (el.getBoundingClientRect().top + scrollY - innerHeight * 0.3) / max)) }] : [];
        }),
      );
    };
    measure();
    const t = setTimeout(measure, 1500); // after fonts and the 3D scene settle
    addEventListener("resize", measure);
    return () => {
      clearTimeout(t);
      removeEventListener("resize", measure);
    };
  }, []);

  const current = marks.reduce((c, m, i) => (p >= m.at - 0.002 ? i : c), 0);

  return (
    <>
      {/* phones: a top bar */}
      <motion.div className="fixed inset-x-0 top-0 z-[55] h-1 origin-left bg-bottle lg:hidden" style={{ scaleX: fill }} aria-hidden />
      {/* desktop: the side line */}
      <nav aria-label="Sections" className="fixed left-5 top-1/2 z-40 hidden h-[64vh] -translate-y-1/2 lg:block xl:left-7">
        <div className="relative h-full w-[3px] rounded-full bg-ink/10">
          <motion.div className="absolute inset-x-0 top-0 h-full origin-top rounded-full bg-gradient-to-b from-bottle via-turmeric to-rx" style={{ scaleY: fill }} />
          {/* a capsule riding the tip of the line */}
          <motion.div className="absolute left-1/2 -translate-x-1/2" style={{ top: useTransformPct(fill) }}>
            <div className="-translate-y-1/2">
              <svg width="14" height="30" viewBox="0 0 14 30" className="drop-shadow">
                <path d="M7 1a6 6 0 0 1 6 6v8H1V7a6 6 0 0 1 6-6Z" fill="#e2402b" stroke="#161514" strokeWidth="1.5" />
                <path d="M1 15h12v8a6 6 0 0 1-12 0Z" fill="#fff" stroke="#161514" strokeWidth="1.5" />
              </svg>
            </div>
          </motion.div>
          {marks.map((m, i) => (
            <a
              key={m.id}
              href={`#${m.id}`}
              className="group absolute left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center"
              style={{ top: `${m.at * 100}%` }}
              aria-current={i === current ? "true" : undefined}
            >
              <span
                className={cn(
                  "block rounded-full border-2 border-ink transition-all duration-300",
                  i === current ? "h-4 w-4 bg-turmeric" : i < current ? "h-2.5 w-2.5 bg-bottle" : "h-2.5 w-2.5 bg-paper",
                )}
              />
              <span
                className={cn(
                  "pointer-events-none absolute left-6 whitespace-nowrap rounded-full border-2 border-ink bg-paper px-2.5 py-0.5 text-[11px] font-semibold shadow-[2px_2px_0_0_#161514] transition-all duration-300",
                  i === current ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100",
                )}
              >
                {m.label}
              </span>
            </a>
          ))}
        </div>
      </nav>
    </>
  );
}

// position of the capsule along the line, as a percentage of its height
function useTransformPct(v: MotionValue<number>) {
  return useTransform(v, (x) => `${x * 100}%`);
}
