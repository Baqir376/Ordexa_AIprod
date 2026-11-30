"use client";

import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { createContext, useContext, useEffect, useState } from "react";

import { asset, cn, DOWNLOAD } from "@/lib";

import { SmoothScroll } from "../Chrome";
import { Cursor } from "../Cursor";
import { Mark } from "../Mark";
import { Concierge } from "./Concierge";

export const LUX = [0.75, 0, 0.25, 1] as const;

/* ------------------------------------------------------------------ ready (after the preloader) */

const Ready = createContext(true);
export const useReady = () => useContext(Ready);

/**
 * Master preloader: a 000→100% counter over the bone page, then a dual curtain splits top and bottom.
 * Once per tab (a repeat visit skips it); reduced-motion users never see it.
 */
function Preloader({ onDone }: { onDone: () => void }) {
  const n = useMotionValue(0);
  const text = useTransform(n, (v) => String(Math.round(v)).padStart(3, "0"));
  const [split, setSplit] = useState(false);
  useEffect(() => {
    const c = animate(n, 100, { duration: 1.6, ease: [0.65, 0, 0.35, 1] });
    const a = setTimeout(() => setSplit(true), 1750);
    const b = setTimeout(onDone, 2600);
    document.documentElement.style.overflow = "hidden";
    const d = setTimeout(() => (document.documentElement.style.overflow = ""), 2300);
    return () => {
      c.stop();
      [a, b, d].forEach(clearTimeout);
      document.documentElement.style.overflow = "";
    };
  }, [n, onDone]);
  return (
    <div className="pointer-events-none fixed inset-0 z-[300]" aria-hidden>
      {[0, 1].map((i) => (
        <motion.div
          key={i}
          className={cn("absolute inset-x-0 bg-obsidian", i ? "bottom-0 h-1/2" : "top-0 h-1/2")}
          animate={split ? { y: i ? "100%" : "-100%" } : { y: 0 }}
          transition={{ duration: 0.85, ease: LUX }}
        />
      ))}
      <motion.div className="absolute inset-0 flex flex-col items-center justify-center text-bone" animate={split ? { opacity: 0 } : {}} transition={{ duration: 0.25 }}>
        <div className="mono mb-6 text-[11px] uppercase tracking-[0.3em] text-bone/60">Ordexa · order desk · loading</div>
        <div className="flex items-end gap-2">
          <motion.span className="text-[clamp(4rem,14vw,11rem)] font-medium leading-none tracking-[-0.06em] tabular-nums">{text}</motion.span>
          <span className="mono mb-4 text-xl text-brass">%</span>
        </div>
        <div className="mt-8 h-px w-[min(60vw,420px)] overflow-hidden bg-bone/15">
          <motion.div className="h-full bg-brass" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 1.6, ease: [0.65, 0, 0.35, 1] }} />
        </div>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ rolling links */

export function Roll({ children }: { children: string }) {
  return (
    <span className="roll" aria-hidden="false">
      <span>{children}</span>
      <span aria-hidden>{children}</span>
    </span>
  );
}

export function RollButton({ href, children, primary, className }: { href: string; children: string; primary?: boolean; className?: string }) {
  return (
    <a
      href={href}
      data-cursor={primary ? "Open" : undefined}
      className={cn(
        "group inline-flex min-h-12 items-center gap-3 rounded-full px-6 text-[15px] font-medium transition-colors",
        primary ? "bg-obsidian text-bone hover:bg-emerald" : "border hairline bg-raised/70 text-obsidian backdrop-blur hover:border-obsidian",
        className,
      )}
    >
      <Roll>{children}</Roll>
      <span className={cn("grid h-6 w-6 place-items-center rounded-full text-[12px] transition-transform duration-500 group-hover:rotate-[-45deg]", primary ? "bg-bone text-obsidian" : "bg-obsidian text-bone")}>→</span>
    </a>
  );
}

const LINKS: [string, string][] = [
  ["Index", ""],
  ["Console", "app/"],
  ["Specs", "specs/"],
  ["Archive", "about/"],
];

/* ------------------------------------------------------------------ nav + status pill */

function Nav({ page }: { page: string }) {
  const [status, setStatus] = useState("INDEX");
  // the pill reads the section in view: any element with data-status
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-status]")];
    if (!els.length) return setStatus(page.toUpperCase());
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (vis) setStatus((vis.target as HTMLElement).dataset.status!);
      },
      { threshold: [0.25, 0.5, 0.75], rootMargin: "-30% 0px -30% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [page]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 md:px-8">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4">
        <a href={asset("")} className="flex items-center gap-2.5 text-[15px] font-semibold tracking-tight" aria-label="Ordexa home">
          <Mark className="h-7 w-7 text-obsidian" />
          <span className="hidden sm:inline">Ordexa</span>
        </a>
        {/* floating glass status pill */}
        <div className="mono absolute left-1/2 top-4 -translate-x-1/2 rounded-full border hairline bg-raised/60 px-4 py-2 text-[11px] uppercase tracking-[0.16em] shadow-[0_8px_30px_-12px_rgba(10,11,10,.25)] backdrop-blur-xl">
          <span className="text-obsidian/50">[ Status: </span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={status} className="inline-block font-semibold text-obsidian" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} transition={{ duration: 0.35, ease: LUX }}>
              {status}
            </motion.span>
          </AnimatePresence>
          <span className="ml-2 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-emerald align-middle" />
          <span className="text-obsidian/50"> ]</span>
        </div>
        <nav className="flex items-center gap-1" aria-label="Pages">
          <div className="hidden items-center lg:flex">
            {LINKS.map(([label, href]) => (
              <a
                key={label}
                href={asset(href)}
                aria-current={page === label.toLowerCase() ? "page" : undefined}
                className={cn("group mono rounded-full px-3 py-2 text-[12px] uppercase tracking-[0.12em]", page === label.toLowerCase() ? "text-obsidian" : "text-obsidian/55 hover:text-obsidian")}
              >
                <Roll>{label}</Roll>
              </a>
            ))}
          </div>
          <a href={DOWNLOAD} className="group ml-1 inline-flex min-h-10 items-center rounded-full bg-obsidian px-4 text-[13px] font-medium text-bone hover:bg-emerald">
            <Roll>Download</Roll>
          </a>
        </nav>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ CRT telemetry rail */

function Telemetry() {
  const { scrollYProgress } = useScroll();
  const [pct, setPct] = useState(0);
  const [tick, setTick] = useState(0);
  const [clock, setClock] = useState("");
  useMotionValueEvent(scrollYProgress, "change", (v) => setPct(Math.round(v * 100)));
  useEffect(() => {
    const id = setInterval(() => {
      setTick((t) => t + 1);
      setClock(new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Karachi", hour12: false }));
    }, 140);
    return () => clearInterval(id);
  }, []);
  // a bit stream that rolls through the name: every tick flips a different bit
  const bits = Array.from({ length: 8 }, (_, i) => (((tick >> (i % 4)) ^ (i * 7 + tick)) & 1 ? "1" : "0")).join("");
  return (
    <div className="mono pointer-events-none fixed bottom-8 left-3 z-40 hidden select-none text-[10px] uppercase tracking-[0.16em] text-obsidian/55 [writing-mode:vertical-rl] rotate-180 lg:flex lg:gap-5" aria-hidden>
      <div className="text-obsidian/80">
        [ <span className="text-emerald">{bits}</span> O R D E X A ]
      </div>
      <div>SKU 852 · SHOPS 5 · SCRIPTS 2</div>
      <div>
        PKT {clock || "--:--:--"} · SCROLL {String(pct).padStart(3, "0")}%
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ the shell every page uses */

export function Shell({ page, preload = false, children }: { page: string; preload?: boolean; children: React.ReactNode }) {
  const [ready, setReady] = useState(!preload);
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!preload) return;
    let seen = false;
    try {
      seen = sessionStorage.getItem("ordexa-preload") === "1";
      sessionStorage.setItem("ordexa-preload", "1");
    } catch {}
    if (seen || matchMedia("(prefers-reduced-motion: reduce)").matches) setReady(true);
    else setShow(true);
  }, [preload]);
  return (
    <Ready.Provider value={ready}>
      <div className="min-h-svh bg-bone text-obsidian">
        <Cursor />
        <SmoothScroll />
        <Nav page={page} />
        <Telemetry />
        {children}
        <Concierge />
        {show && !ready && (
          <Preloader
            onDone={() => {
              setReady(true);
              setShow(false);
            }}
          />
        )}
      </div>
    </Ready.Provider>
  );
}

/* ------------------------------------------------------------------ small shared pieces */

export function Tag({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("mono inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-obsidian/60", className)}>[ {children} ]</span>;
}

/** words that rise in one by one (on load or when scrolled into view) */
export function RevealWords({ text, className, delay = 0, accent = [] }: { text: string; className?: string; delay?: number; accent?: string[] }) {
  const ready = useReady();
  return (
    <span className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.1em] align-bottom">
          <motion.span
            className={cn("inline-block", accent.includes(w.replace(/[.,]/g, "")) && "font-serif italic text-emerald")}
            initial={{ y: "110%" }}
            whileInView={ready ? { y: 0 } : undefined}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: LUX, delay: delay + i * 0.05 }}
          >
            {w}
          </motion.span>
          &nbsp;
        </span>
      ))}
    </span>
  );
}

export function Footer() {
  return (
    <footer data-status="CONTACT" className="relative overflow-hidden border-t hairline bg-bone-2 px-5 pb-10 pt-20 md:px-10">
      <div className="mx-auto grid max-w-[1600px] gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Tag>Ordexa · Made in Pakistan</Tag>
          <p className="mt-5 max-w-md text-[clamp(1.4rem,2.4vw,2rem)] font-medium leading-tight tracking-[-0.02em]">
            The order desk for Pakistan&apos;s medicine distributors. <span className="font-serif italic text-emerald">A person approves every bill.</span>
          </p>
        </div>
        <div className="mono space-y-2 text-[12px] uppercase tracking-[0.12em]">
          {LINKS.map(([l, h]) => (
            <a key={l} href={asset(h)} className="group block w-max text-obsidian/70 hover:text-obsidian">
              <Roll>{l}</Roll>
            </a>
          ))}
        </div>
        <div className="mono space-y-2 text-[12px] uppercase tracking-[0.12em] text-obsidian/70">
          <a href={DOWNLOAD} className="group block w-max hover:text-obsidian">
            <Roll>Windows installer</Roll>
          </a>
          <a href="https://github.com/Baqir376/Ordexa_AIprod" className="group block w-max hover:text-obsidian">
            <Roll>Source on GitHub</Roll>
          </a>
          <div className="pt-4 normal-case tracking-normal">Demo login: demo · admin · judge-demo-2026</div>
        </div>
      </div>
      <div className="pointer-events-none mt-16 select-none text-center text-[clamp(5rem,21vw,22rem)] font-semibold leading-[0.8] tracking-[-0.07em] text-obsidian/[0.06]" aria-hidden>
        ORDEXA
      </div>
    </footer>
  );
}
