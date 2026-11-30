"use client";

import { motion, useMotionTemplate, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { useRef } from "react";

import { DOWNLOAD, EASE } from "@/lib";

import { HeroMachine } from "./HeroMachine";
import { useIntroDone } from "./Intro";

const LINE1 = ["WhatsApp", "orders", "in."];
const LINE2 = ["Approved", "bills", "out."];

export function Hero() {
  const ready = useIntroDone();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const lift = useTransform(scrollYProgress, [0, 0.5], [0, -80]);
  const fade = useTransform(scrollYProgress, [0, 0.4], [1, 0]);
  const tilt = useTransform(scrollYProgress, [0, 0.35], [24, 0]);
  const stageScale = useTransform(scrollYProgress, [0, 0.35], [0.94, 1]);

  // a warm light that follows the cursor across the hero
  const mx = useMotionValue(-1000);
  const my = useMotionValue(-1000);
  const light = useMotionTemplate`radial-gradient(520px circle at ${mx}px ${my}px, rgba(255,184,0,.07), transparent 70%)`;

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
    <section
      id="top"
      ref={ref}
      className="relative overflow-hidden pb-24 pt-32 md:pb-32 md:pt-40"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
      }}
    >
      <motion.div className="pointer-events-none absolute inset-0" style={{ background: light }} />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.5] mask-fade-b"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 30%, #000 30%, transparent 75%)",
        }}
      />

      <motion.div style={{ y: lift, opacity: fade }} className="relative mx-auto flex max-w-5xl flex-col items-center px-5 text-center md:px-8">
        <motion.div
          className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] py-1 pl-1 pr-3.5 text-[13px] text-paper/80"
          initial={{ opacity: 0, y: 12 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <span className="rounded-full bg-green/15 px-2 py-0.5 text-[11px] font-semibold text-green">AI order desk + ERP</span>
          <span className="whitespace-nowrap">for Pakistan&apos;s medicine distributors</span>
        </motion.div>

        <h1 className="text-[clamp(2.15rem,7.4vw,6.4rem)] font-semibold leading-[0.98] tracking-[-0.05em]">
          <span className="block">{LINE1.map((w, i) => word(w, i, 0.1))}</span>
          <span className="block text-paper/40">
            {LINE2.map((w, i) => (
              <span key={w} className={i === 0 ? "relative text-paper" : undefined}>
                {word(w, i, 0.35)}
                {i === 0 && (
                  <svg viewBox="0 0 300 20" preserveAspectRatio="none" className="absolute -bottom-[0.06em] left-0 h-[0.14em] w-[88%] text-marigold" aria-hidden>
                    <motion.path
                      d="M2 14 C 80 4, 200 4, 298 10" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round"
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
          className="mt-8 max-w-2xl text-pretty text-[17px] leading-relaxed text-paper/60 md:text-[19px]"
          initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
          animate={ready ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
          transition={{ duration: 0.8, ease: EASE, delay: 0.7 }}
        >
          Chemist shops order in Roman Urdu texts, Urdu voice notes over traffic and photos of handwritten lists. Ordexa
          reads every one against <em className="not-italic text-paper">your own catalogue</em>, asks the shop when a name is
          unclear, and drafts the bill. A person approves it with one click.
        </motion.p>

        <motion.div
          className="mt-9 flex flex-wrap items-center justify-center gap-3"
          initial={{ opacity: 0, y: 16 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: EASE, delay: 0.85 }}
        >
          <Magnetic href="#try" primary>
            Try it in your browser
            <span aria-hidden>→</span>
          </Magnetic>
          <Magnetic href={DOWNLOAD}>
            <WinIcon /> Download for Windows
          </Magnetic>
        </motion.div>
      </motion.div>

      {/* the product, on a stage that tilts flat as you scroll in */}
      <div className="relative mx-auto mt-16 max-w-6xl px-4 md:mt-20 md:px-8" style={{ perspective: 1600 }}>
        <motion.div style={{ rotateX: tilt, scale: stageScale }} className="origin-top">
          <div className="relative rounded-[32px] border border-white/[0.08] bg-gradient-to-b from-white/[0.05] to-transparent p-3 md:p-8">
            <HeroMachine start={ready} />
          </div>
        </motion.div>
        <motion.dl
          className="mx-auto mt-14 grid max-w-3xl grid-cols-3 gap-4 text-center"
          initial={{ opacity: 0, y: 10 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 1.2 }}
        >
          {[
            ["3", "languages, 2 scripts"],
            ["81%", "of items right in real street noise"],
            ["0", "bills without a person's approval"],
          ].map(([n, l]) => (
            <div key={l}>
              <dt className="font-mono text-3xl font-semibold tracking-tight md:text-4xl">{n}</dt>
              <dd className="mt-1.5 text-[12.5px] leading-snug text-paper/50 md:text-[13.5px]">{l}</dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}

/** Button that leans toward the cursor and springs back (fine pointers only; touch gets a plain press). */
export function Magnetic({ href, primary, children }: { href: string; primary?: boolean; children: React.ReactNode }) {
  const x = useSpring(0, { stiffness: 250, damping: 18 });
  const y = useSpring(0, { stiffness: 250, damping: 18 });
  return (
    <motion.a
      href={href}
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
          ? "group inline-flex items-center gap-2 rounded-full bg-marigold px-6 py-3.5 text-[15px] font-semibold text-ink shadow-[0_10px_40px_-10px_rgba(255,184,0,.6)] transition-shadow hover:shadow-[0_14px_50px_-8px_rgba(255,184,0,.75)]"
          : "inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-6 py-3.5 text-[15px] font-medium text-paper backdrop-blur transition-colors hover:bg-white/[0.08]"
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
