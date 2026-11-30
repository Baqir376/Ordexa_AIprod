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
  ["How it works", "#how"],
  ["Evidence", "#evidence"],
  ["Download", "#download"],
];

/** Floating glass pill: hides while scrolling down, returns on the way up. */
export function Nav() {
  const ready = useIntroDone();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > 400 && y > prev);
    setSolid(y > 24);
  });
  return (
    <motion.header
      className="fixed inset-x-0 top-3 z-50 flex justify-center px-4"
      initial={{ y: -80, opacity: 0 }}
      animate={ready ? { y: hidden ? -90 : 0, opacity: 1 } : {}}
      transition={{ duration: 0.6, ease: EASE, delay: ready && !solid ? 0.5 : 0 }}
    >
      <nav
        className={cn(
          "flex w-full max-w-5xl items-center gap-2 rounded-full border py-2 pl-4 pr-2 transition-colors duration-500",
          solid ? "border-white/10 bg-ink-2/70 backdrop-blur-xl" : "border-transparent bg-transparent",
        )}
      >
        <a href="#top" className="mr-auto flex items-center gap-2 font-semibold tracking-tight">
          <Mark className="h-6 w-6 text-paper" />
          Ordexa
        </a>
        <div className="hidden items-center md:flex">
          {LINKS.map(([label, href]) => (
            <a key={href} href={href} className="rounded-full px-3.5 py-1.5 text-sm text-paper/70 transition hover:bg-white/5 hover:text-paper">
              {label}
            </a>
          ))}
        </div>
        <SoundToggle />
        <a
          href={asset("app/")}
          data-cursor="Open"
          className="rounded-full bg-paper px-4 py-2 text-sm font-medium text-ink transition hover:bg-white active:scale-95"
        >
          Open workspace
        </a>
      </nav>
    </motion.header>
  );
}
