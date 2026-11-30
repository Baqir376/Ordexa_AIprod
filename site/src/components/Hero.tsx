"use client";

import { motion, useMotionTemplate, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { asset, DOWNLOAD, EASE } from "@/lib";

import { HeroMachine } from "./HeroMachine";
import { useIntroDone } from "./Intro";
import { Mark } from "./Mark";
import { Kicker } from "./Problem";
import type { ScrollRef } from "./three/HeroScene";

const HeroScene = dynamic(() => import("./three/HeroScene"), { ssr: false });

const LINE1 = ["WhatsApp", "orders", "in."];
const LINE2 = ["Approved", "bills", "out."];

function webgl(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Pinned 3D opening. The glass Ordexa mark turns toward the pointer; WhatsApp orders orbit it. Scrolling pulls the
 * orders into the O and an approved bill comes out, while the headline hands over to the second line.
 */
export function Hero() {
  const ready = useIntroDone();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const scroll = useRef(0) as ScrollRef;
  useMotionValueEvent(progress, "change", (v) => (scroll.current = v));
  const textOut = useTransform(progress, [0.05, 0.35], [1, 0]);
  const textY = useTransform(progress, [0.05, 0.35], [0, -60]);
  const outro = useTransform(progress, [0.55, 0.75], [0, 1]);
  const outroY = useTransform(progress, [0.55, 0.75], [40, 0]);

  const sx = useMotionValue(-999);
  const sy = useMotionValue(-999);
  const lamp = useMotionTemplate`radial-gradient(500px circle at ${sx}px ${sy}px, rgba(241,178,26,.09), transparent 70%)`;
  const [can3d, setCan3d] = useState<boolean | null>(null);
  const [lite, setLite] = useState(false);
  const [active, setActive] = useState(true);
  useEffect(() => {
    setCan3d(webgl());
    const coarse = matchMedia("(pointer: coarse)").matches || innerWidth < 768;
    setLite(coarse || (navigator.hardwareConcurrency ?? 8) <= 4);
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "100px" });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  const word = (w: string, i: number, base: number) => (
    <span key={w} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
      <motion.span
        className="inline-block"
        initial={{ y: "105%", rotate: 4 }}
        animate={ready ? { y: 0, rotate: 0 } : {}}
        transition={{ duration: 0.9, ease: EASE, delay: base + i * 0.07 }}
      >
        {w}
      </motion.span>
      &nbsp;
    </span>
  );

  return (
    <>
      <section id="top" ref={ref} className="relative h-[240svh]">
        <div
          className="sticky top-0 h-svh overflow-hidden bg-[#0f0e0d] text-paper"
          onPointerMove={(e) => {
            sx.set(e.clientX);
            sy.set(e.clientY);
          }}
        >
          {/* a still colour mesh: pharmacy green from below, a warm counter lamp from above. Nothing drifts. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(70% 55% at 50% 105%, rgba(14,90,58,.75), transparent 70%), radial-gradient(45% 40% at 82% 8%, rgba(241,178,26,.22), transparent 70%), radial-gradient(35% 35% at 10% 20%, rgba(226,64,43,.14), transparent 70%)",
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{ backgroundImage: "linear-gradient(#f3eee3 1px, transparent 1px), linear-gradient(90deg, #f3eee3 1px, transparent 1px)", backgroundSize: "64px 64px", maskImage: "radial-gradient(ellipse 70% 60% at 50% 40%, #000 20%, transparent 75%)" }}
          />
          {/* the only light that moves is the one you hold: it follows the pointer */}
          <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: lamp }} />
          {/* soft stage light behind the glass */}
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={ready ? { opacity: 1 } : {}}
            transition={{ duration: 1.4, ease: EASE, delay: 0.2 }}
          >
            {can3d ? (
              <HeroScene scroll={scroll} active={active} lite={lite} />
            ) : can3d === false ? (
              <div className="flex h-full items-end justify-center pb-[12svh]">
                <Mark className="h-56 w-56 text-paper" />
              </div>
            ) : null}
          </motion.div>

          <motion.div
            style={{ opacity: textOut, y: textY }}
            className="pointer-events-none relative z-20 mx-auto flex max-w-5xl flex-col items-center px-5 pt-[13svh] text-center md:pt-[14svh]"
          >
            <motion.div
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] py-1 pl-1 pr-3.5 text-[13px] font-medium text-paper backdrop-blur"
              initial={{ opacity: 0, y: 12 }}
              animate={ready ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, ease: EASE }}
            >
              <span className="rounded-full bg-turmeric px-2 py-0.5 text-[11px] font-bold text-ink">AI order desk + ERP</span>
              <span className="whitespace-nowrap">for Pakistan&apos;s medicine distributors</span>
            </motion.div>
            <h1 className="display text-[clamp(2.5rem,8.2vw,7rem)] font-extrabold leading-[0.92]">
              <span className="block">{LINE1.map((w, i) => word(w, i, 0.1))}</span>
              <span className="block">
                {LINE2.map((w, i) => (
                  <span key={w} className={i === 0 ? "serif-i relative pr-[0.08em] text-turmeric" : undefined}>
                    {word(w, i, 0.35)}
                    {i === 0 && (
                      <svg viewBox="0 0 300 20" preserveAspectRatio="none" className="absolute -bottom-[0.02em] left-0 h-[0.16em] w-[90%] text-rx" aria-hidden>
                        <motion.path
                          d="M2 14 C 80 4, 200 4, 298 10" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          animate={ready ? { pathLength: 1 } : {}}
                          transition={{ duration: 0.8, ease: EASE, delay: 1.0 }}
                        />
                      </svg>
                    )}
                  </span>
                ))}
              </span>
            </h1>
            <motion.p
              className="mt-6 max-w-xl text-pretty text-[16px] leading-relaxed text-paper/75 md:text-[18px]"
              initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
              animate={ready ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
              transition={{ duration: 0.8, ease: EASE, delay: 0.7 }}
            >
              Texts, Urdu voice notes and photos of handwritten lists become draft bills, matched to your own catalogue. A
              person approves each one.
            </motion.p>
            <motion.div
              className="pointer-events-auto mt-8 flex flex-wrap items-center justify-center gap-3"
              initial={{ opacity: 0, y: 16 }}
              animate={ready ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, ease: EASE, delay: 0.85 }}
            >
              <Magnetic href={asset("app/")} primary cursor="Open">
                Open the workspace <span aria-hidden>→</span>
              </Magnetic>
              <Magnetic href={DOWNLOAD} cursor="Download">
                <WinIcon /> Download for Windows
              </Magnetic>
            </motion.div>
          </motion.div>

          {/* second beat, as the bill comes out of the O */}
          <motion.div
            style={{ opacity: outro, y: outroY }}
            className="pointer-events-none absolute inset-x-0 top-[14svh] z-10 px-5 text-center"
          >
            <div className="font-mono text-[12px] font-semibold uppercase tracking-[0.22em] text-turmeric">Read · matched · asked · approved</div>
            <div className="display mt-3 text-[clamp(2.2rem,6vw,5rem)] font-extrabold leading-[0.95]">
              Every order, one bill.
              <br />
              <span className="serif-i font-normal text-turmeric">Nothing typed by hand.</span>
            </div>
          </motion.div>

          <ScrollHint ready={ready} progress={progress} />
        </div>
      </section>

      {/* the full loop, step by step */}
      <section className="relative bg-paper-2 pb-24 pt-20 md:pb-32 md:pt-28">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <Kicker tone="light">One order, start to finish</Kicker>
          <h2 className="display mb-10 max-w-3xl text-balance text-[clamp(2rem,4.8vw,3.8rem)] font-extrabold leading-[0.98]">
            Watch Shifa Pharmacy&apos;s real order become <span className="serif-i font-normal text-bottle">bill W-000001.</span>
          </h2>
          <StageTilt>
            <HeroMachine start={ready} />
          </StageTilt>
          <dl className="mx-auto mt-14 grid max-w-3xl grid-cols-3 gap-4 text-center">
            {[
              ["3", "languages, 2 scripts"],
              ["81%", "of items right in real street noise"],
              ["0", "bills without a person's approval"],
            ].map(([n, l]) => (
              <div key={l}>
                <dt className="display text-4xl font-extrabold md:text-5xl">{n}</dt>
                <dd className="mt-1.5 text-[12.5px] leading-snug text-ink/75 md:text-[13.5px]">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}

function ScrollHint({ ready, progress }: { ready: boolean; progress: ReturnType<typeof useSpring> }) {
  const o = useTransform(progress, [0, 0.08], [1, 0]);
  return (
    <motion.div style={{ opacity: o }} className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center">
      <motion.div
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ delay: 1.6 }}
        className="flex flex-col items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-paper/70"
      >
        scroll
        <span className="relative h-9 w-[2px] overflow-hidden bg-white/15">
          <motion.span
            className="absolute inset-x-0 top-0 h-3 bg-turmeric"
            animate={{ y: [-12, 36] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
      </motion.div>
    </motion.div>
  );
}

/** the step-by-step stage tilts back and flattens as it scrolls in */
function StageTilt({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 30%"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [24, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
  return (
    <div ref={ref} style={{ perspective: 1600 }}>
      <motion.div style={{ rotateX, scale }} className="origin-top">
        <div className="relative rounded-[28px] border-2 border-ink bg-white p-3 shadow-[8px_8px_0_0_#161514] md:p-8">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

/** Button that leans toward the cursor and springs back (fine pointers only; touch gets a plain press). */
export function Magnetic({ href, primary, cursor, children }: { href: string; primary?: boolean; cursor?: string; children: React.ReactNode }) {
  const x = useSpring(0, { stiffness: 250, damping: 18 });
  const y = useSpring(0, { stiffness: 250, damping: 18 });
  return (
    <motion.a
      href={href}
      data-cursor={cursor}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.25);
        y.set((e.clientY - r.top - r.height / 2) * 0.35);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      whileTap={{ scale: 0.96 }}
      className={
        primary
          ? "group inline-flex items-center gap-2 rounded-full border-2 border-ink bg-turmeric px-6 py-3.5 text-[15px] font-bold text-ink shadow-[4px_4px_0_0_#161514] transition-shadow hover:shadow-[6px_6px_0_0_#161514] active:shadow-[1px_1px_0_0_#161514]"
          : "inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white px-6 py-3.5 text-[15px] font-semibold text-ink shadow-[4px_4px_0_0_#161514] transition-shadow hover:shadow-[6px_6px_0_0_#161514] active:shadow-[1px_1px_0_0_#161514]"
      }
    >
      {children}
    </motion.a>
  );
}

export function WinIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor" aria-hidden>
      <path d="M0 2.3 6.5 1.4v6.2H0zM7.3 1.3 16 0v7.6H7.3zM0 8.4h6.5v6.2L0 13.7zM7.3 8.4H16V16l-8.7-1.2z" />
    </svg>
  );
}
