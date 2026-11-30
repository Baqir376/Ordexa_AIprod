"use client";

import Lenis from "lenis";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useState } from "react";

import { asset, cn, EASE } from "@/lib";

import { useIntroDone } from "./Intro";
import { Mark } from "./Mark";
import { SoundToggle } from "./Sound";

/** Lenis smooth scrolling; anchor links glide instead of jumping. Off when the user prefers reduced motion. */
export function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    let id = 0;
    const raf = (t: number) => {
      lenis.raf(t);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a[href^='#']") as HTMLAnchorElement | null;
      if (!a) return;
      const el = document.querySelector(a.getAttribute("href")!);
      if (el) {
        e.preventDefault();
        lenis.scrollTo(el as HTMLElement, { offset: -72 });
      }
    };
    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener("click", onClick);
      lenis.destroy();
    };
  }, []);
  return null;
}

const LINKS = [
  ["The problem", "#problem"],
  ["How it works", "#how"],
  ["Evidence", "#evidence"],
  ["Download", "#download"],
];

/** Floating sticker bar: hides while scrolling down, returns on the way up. */
export function Nav() {
  const ready = useIntroDone();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > 400 && y > prev);
  });
  return (
    <motion.header
      className="fixed inset-x-0 top-3 z-50 flex justify-center px-3"
      initial={{ y: -80, opacity: 0 }}
      animate={ready ? { y: hidden ? -90 : 0, opacity: 1 } : {}}
      transition={{ duration: 0.6, ease: EASE }}
    >
      <nav className="sticker flex w-full max-w-5xl items-center gap-1 rounded-full bg-paper/90 py-1.5 pl-4 pr-1.5 backdrop-blur">
        <a href="#top" className="display mr-auto flex items-center gap-2 text-lg font-bold">
          <Mark className="h-6 w-6 text-ink" />
          Ordexa
        </a>
        <div className="hidden items-center md:flex">
          {LINKS.map(([label, href]) => (
            <a key={href} href={href} className="rounded-full px-3.5 py-1.5 text-sm font-medium text-ink/70 transition hover:bg-ink/5 hover:text-ink">
              {label}
            </a>
          ))}
        </div>
        <SoundToggle />
        <a
          href={asset("app/")}
          data-cursor="Open"
          className="rounded-full border-2 border-ink bg-turmeric px-4 py-1.5 text-sm font-bold text-ink transition hover:bg-[#ffc23a] active:translate-y-px"
        >
          Try it live
        </a>
      </nav>
    </motion.header>
  );
}
