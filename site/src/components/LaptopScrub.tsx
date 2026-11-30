"use client";

import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { asset } from "@/lib";

import { Kicker } from "./Problem";

const FRAMES = 112; // public/scrub/f001..f112.webp: the real app, 62-118 s of the demo recording at 2 fps
const CAPTIONS = [
  { at: 0.12, title: "Every message lands on one order desk.", body: "Texts, voice notes and photos, each tied to its shop, each already a draft bill." },
  { at: 0.38, title: "Look-alikes are asked about, never guessed.", body: "Staff pick the right product with one click, or the shop answers in the chat." },
  { at: 0.62, title: "Hear exactly what the shop said.", body: "Voice notes are cleaned of street noise; the transcript sits next to the lines." },
  { at: 0.84, title: "Approve. Bill, stock, ledger, done.", body: "The PDF goes back to the shop on WhatsApp. Every bill was approved by a person." },
];

/**
 * Apple-style pinned product scene: a laptop drawn in CSS 3D opens its lid as you scroll in, turns to face you, and
 * its screen plays the real app frame by frame with the scroll position. Frames load after the page is idle.
 */
export function LaptopScrub() {
  const ref = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const images = useRef<(HTMLImageElement | null)[]>([]);
  const [loaded, setLoaded] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  const lid = useTransform(p, [0, 0.12], [-92, 0]);
  const turn = useTransform(p, [0, 0.12, 0.9, 1], [-28, 0, 0, 10]);
  const tilt = useTransform(p, [0, 0.12], [38, 8]);
  const scale = useTransform(p, [0, 0.12, 0.92, 1], [0.78, 1, 1, 0.94]);
  const play = useTransform(p, [0.12, 0.95], [0, FRAMES - 1]);

  // load frames once the section is near, nearest-first so scrubbing never shows a blank
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        let n = 0;
        for (let i = 0; i < FRAMES; i++) {
          const img = new Image();
          img.decoding = "async";
          img.src = asset(`scrub/f${String(i + 1).padStart(3, "0")}.webp`);
          img.onload = () => {
            images.current[i] = img;
            setLoaded(++n);
            if (i === 0) draw(0);
          };
        }
      },
      { rootMargin: "600px" },
    );
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  const draw = (f: number) => {
    const c = canvas.current;
    if (!c) return;
    let i = Math.round(f);
    while (i > 0 && !images.current[i]) i--; // nearest loaded frame at or before
    const img = images.current[i];
    if (!img) return;
    const g = c.getContext("2d");
    if (!g) return;
    if (c.width !== img.naturalWidth) {
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
    }
    g.drawImage(img, 0, 0);
  };
  useMotionValueEvent(play, "change", draw);

  return (
    <section id="desk" data-status="ORDER DESK" ref={ref} className="relative h-[420svh] border-t hairline bg-bone-2 text-obsidian">
      <div className="sticky top-0 isolate flex h-svh flex-col items-center justify-center overflow-hidden px-4">
        <div className="mb-6 text-center md:mb-10">
          <span className="mono text-[11px] uppercase tracking-[0.16em] text-obsidian/60">[ 04 — The order desk ]</span>
        </div>
        <motion.div style={{ scale, rotateY: turn, rotateX: tilt, transformPerspective: 2200 }} className="relative w-[min(92vw,1000px)] [transform-style:preserve-3d]">
          {/* lid with the screen */}
          <motion.div style={{ rotateX: lid, transformOrigin: "50% 100%" }} className="relative rounded-t-[22px] bg-[#1b1d26] p-[1.6%] shadow-[0_-1px_0_rgba(255,255,255,.08)_inset] [backface-visibility:hidden]">
            <div className="relative aspect-[1024/583] overflow-hidden rounded-[8px] bg-black">
              <canvas ref={canvas} className="h-full w-full" />
              {loaded < 2 && <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-ink-3 to-ink-2" />}
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,.08),transparent_35%)]" />
            </div>
          </motion.div>
          {/* base */}
          <div className="relative mx-[-4%] h-[18px] rounded-b-[18px] bg-gradient-to-b from-[#c9c6be] to-[#8f8c86] shadow-[0_40px_80px_-20px_rgba(0,0,0,.8)] md:h-[22px]">
            <div className="absolute left-1/2 top-0 h-[6px] w-[16%] -translate-x-1/2 rounded-b-lg bg-black/25" />
          </div>
        </motion.div>
        <Captions p={p} />
      </div>
    </section>
  );
}

function Captions({ p }: { p: ReturnType<typeof useSpring> }) {
  const [i, setI] = useState(-1);
  useMotionValueEvent(p, "change", (v) => {
    let k = -1;
    CAPTIONS.forEach((c, j) => v >= c.at && (k = j));
    setI(k);
  });
  return (
    <div className="relative mt-8 h-28 w-full max-w-2xl text-center md:mt-12">
      {CAPTIONS.map((c, j) => (
        <motion.div
          key={c.title}
          className="absolute inset-x-0 top-0"
          animate={j === i ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 0, y: j < i ? -20 : 20, filter: "blur(8px)" }}
          transition={{ duration: 0.5 }}
        >
          <div className="display text-[clamp(1.5rem,3vw,2.4rem)] font-extrabold">{c.title}</div>
          <div className="mt-2 text-[15px] text-obsidian/60">{c.body}</div>
        </motion.div>
      ))}
    </div>
  );
}
