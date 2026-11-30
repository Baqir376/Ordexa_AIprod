"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { asset } from "@/lib";

import { Magnetic } from "./Hero";
import { Kicker } from "./Problem";

/**
 * "Your turn": a 3D preview of the workspace that tilts with the pointer (the three panels sit at different depths),
 * and the button into /app.
 */
export function WorkspaceCta() {
  const rx = useSpring(8, { stiffness: 120, damping: 18 });
  const ry = useSpring(-12, { stiffness: 120, damping: 18 });
  const gx = useMotionValue(50);
  const gy = useMotionValue(30);
  const glare = useMotionTemplate`radial-gradient(600px circle at ${gx}% ${gy}%, rgba(255,255,255,.10), transparent 60%)`;
  return (
    <section id="try" className="relative overflow-hidden py-24 md:py-36">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 md:px-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <Kicker>Your turn</Kicker>
          <h2 className="text-balance text-[clamp(2.2rem,5.4vw,4.4rem)] font-semibold leading-[1] tracking-[-0.045em]">
            Send it an order.
            <br />
            <span className="text-paper/40">Watch it work.</span>
          </h2>
          <p className="mt-6 max-w-md text-[16.5px] leading-relaxed text-paper/60">
            The workspace is Ordexa itself, in your browser. Type an order in Roman Urdu, record a voice note, or snap a photo of a
            handwritten list, then answer the bot and approve the bill.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Magnetic href={asset("app/")} primary cursor="Open">
              Open the workspace <span aria-hidden>→</span>
            </Magnetic>
          </div>
          <ul className="mt-8 space-y-2 text-[14px] text-paper/55">
            {["Works on a phone or a laptop", "Voice notes from your microphone", "Nothing you send is stored"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span className="grid h-4 w-4 place-items-center rounded-full bg-green/20 text-[10px] text-green">✓</span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div
          className="relative"
          style={{ perspective: 1400 }}
          data-cursor="Open"
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width;
            const y = (e.clientY - r.top) / r.height;
            ry.set((x - 0.5) * 22);
            rx.set(-(y - 0.5) * 16);
            gx.set(x * 100);
            gy.set(y * 100);
          }}
          onPointerLeave={() => {
            rx.set(8);
            ry.set(-12);
          }}
        >
          <motion.a href={asset("app/")} style={{ rotateX: rx, rotateY: ry }} className="relative block [transform-style:preserve-3d]" aria-label="Open the workspace">
            <div className="grid grid-cols-[0.9fr_1fr_1.2fr] gap-3 rounded-[28px] border border-white/10 bg-ink-2 p-3 shadow-[0_60px_120px_-30px_rgba(0,0,0,.9)]">
              <div className="space-y-2 rounded-2xl bg-ink-3 p-3 [transform:translateZ(40px)]">
                <div className="h-2 w-16 rounded bg-white/20" />
                <div className="rounded-xl bg-[#005c4b] p-2 text-[10px] leading-snug">bhai 10 dabbe Augmentin 625 aur 5 patte Risek 20mg…</div>
                <div className="flex items-center gap-1.5 rounded-xl bg-[#005c4b] p-2">
                  <span className="h-4 w-4 rounded-full bg-green" />
                  <span className="flex h-3 flex-1 items-center gap-[2px]">
                    {Array.from({ length: 14 }, (_, i) => (
                      <span key={i} className="w-[2px] rounded bg-white/60" style={{ height: `${30 + ((i * 41) % 70)}%` }} />
                    ))}
                  </span>
                </div>
                <div className="mx-auto mt-3 grid h-10 w-10 place-items-center rounded-full bg-green text-ink">●</div>
              </div>
              <div className="space-y-2 rounded-2xl bg-ink-3 p-3 [transform:translateZ(70px)]">
                {["Voice note received", "Cleaning street noise", "Speech to text", "Reading the lines", "Matching"].map((s, i) => (
                  <div key={s} className="flex items-center gap-1.5 text-[9.5px]">
                    <span className={`h-3 w-3 rounded-full ${i < 4 ? "bg-green" : "border border-white/40"}`} />
                    {s}
                  </div>
                ))}
              </div>
              <div className="space-y-1.5 rounded-2xl bg-paper p-3 text-ink [transform:translateZ(100px)]">
                <div className="text-[10px] font-semibold">Draft bill</div>
                {["Augmentin 625mg", "Which Risek?", "GAVISCON LIQD"].map((s, i) => (
                  <div key={s} className={`rounded-md px-2 py-1 text-[9.5px] ${i === 1 ? "bg-marigold/40" : "bg-ink/5"}`}>
                    {s}
                  </div>
                ))}
                <div className="mt-2 rounded-md bg-indigo py-1 text-center text-[9.5px] font-semibold text-white">Approve &amp; bill</div>
              </div>
            </div>
            <motion.div className="pointer-events-none absolute inset-0 rounded-[28px]" style={{ background: glare }} />
          </motion.a>
        </div>
      </div>
    </section>
  );
}

const Spline = dynamic(() => import("@splinetool/react-spline"), { ssr: false });
const SCENE = process.env.NEXT_PUBLIC_SPLINE_SCENE ?? "";

/**
 * Optional Spline scene (set NEXT_PUBLIC_SPLINE_SCENE to a public scene URL, e.g. https://prod.spline.design/…/scene.splinecode).
 * Loaded only when the section is close to the screen, so it never slows the first paint.
 */
export function SplineSlot() {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!SCENE) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), io.disconnect()), { rootMargin: "800px" });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  if (!SCENE) return null;
  return (
    <div ref={ref} className="relative mx-auto h-[70svh] max-w-7xl" data-cursor="Drag">
      {near && <Spline scene={SCENE} />}
    </div>
  );
}
