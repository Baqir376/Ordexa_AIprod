"use client";

import { motion, useInView, useMotionTemplate, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { asset, cn, EASE } from "@/lib";

type Msg = { t: "text" | "urdu" | "voice" | "photo"; s?: string; d?: string };
const ROW1: Msg[] = [
  { t: "text", s: "bhai 10 dabbe Augmentin 625 aur 5 patte Risek 20mg bhej do, 3 botal Gaviscon bhi" },
  { t: "voice", d: "0:07" },
  { t: "urdu", s: "السلام علیکم، دس ڈبے پیناڈول ایکسٹرا اور پانچ بوتل کالپول بھیج دیں" },
  { t: "text", s: "glucophage 30 box concor 10 loprin 7 kal subah tak" },
  { t: "photo" },
  { t: "text", s: "same as last week + calpol 5" },
];
const ROW2: Msg[] = [
  { t: "text", s: "Risek wali capsule nahi, sachet bhejna" },
  { t: "photo" },
  { t: "text", s: "panadol extra 12 box, flagyl 400 4 box" },
  { t: "voice", d: "0:12" },
  { t: "text", s: "brufen 400 ka rate kya hai bhai?" },
  { t: "urdu", s: "آگمنٹن کے دس ڈبے اور رائزیک پانچ" },
  { t: "text", s: "augmentin 1g 6 dabbe URGENT" },
];

function Bubble({ m }: { m: Msg }) {
  return (
    <div className="mx-2 flex w-max max-w-[340px] shrink-0 items-center gap-2.5 rounded-2xl rounded-tl-sm border border-white/[0.06] bg-[#1f2c33] px-3.5 py-2.5 text-[14px] text-paper/85">
      {m.t === "text" && <span>{m.s}</span>}
      {m.t === "urdu" && <span className="urdu text-[15px] leading-[2.2]">{m.s}</span>}
      {m.t === "voice" && (
        <>
          <span className="grid h-7 w-7 place-items-center rounded-full bg-green text-ink">▶</span>
          <span className="flex h-6 items-center gap-[2px]">
            {Array.from({ length: 26 }, (_, i) => (
              <span key={i} className="w-[2.5px] rounded bg-paper/50" style={{ height: `${25 + ((i * 37) % 70)}%` }} />
            ))}
          </span>
          <span className="font-mono text-[11px] text-paper/50">{m.d}</span>
        </>
      )}
      {m.t === "photo" && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("samples/photo-order-list.png")} alt="" className="h-12 w-16 rounded-md object-cover opacity-80" />
          <span className="text-paper/60">Photo</span>
        </>
      )}
    </div>
  );
}

function Row({ items, reverse, dur }: { items: Msg[]; reverse?: boolean; dur: string }) {
  return (
    <div className="mask-fade-x flex overflow-hidden py-2">
      <div
        className={cn("flex", reverse ? "animate-marquee-rev" : "animate-marquee")}
        style={{ ["--dur" as string]: dur }}
      >
        {[...items, ...items].map((m, i) => (
          <Bubble key={i} m={m} />
        ))}
      </div>
    </div>
  );
}

export function Problem() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 0.45], [0.9, 1]);

  return (
    <section ref={ref} className="relative overflow-hidden py-24 md:py-36">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Kicker>The problem</Kicker>
        <Reveal>
          <h2 className="max-w-4xl text-balance text-[clamp(2rem,5vw,4rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
            Hundreds of orders a day.{" "}
            <span className="text-paper/40">Three languages, two scripts, every one retyped by hand.</span>
          </h2>
        </Reveal>
      </div>

      <motion.div className="mt-14" style={{ scale }}>
        <FlashWall />
      </motion.div>

      <div className="mx-auto mt-20 grid max-w-7xl gap-10 px-5 md:grid-cols-2 md:items-center md:px-8">
        <Reveal>
          <p className="text-2xl font-medium leading-snug tracking-tight md:text-3xl">
            One look-alike name, one wrong box.
            <span className="mt-3 block text-lg font-normal text-paper/55 md:text-xl">
              Risek 20mg and Rovista 20mg sit next to each other in the catalogue. A tired person typing at 9 pm picks the
              wrong one, and the distributor pays in returns and lost trust.
            </span>
          </p>
        </Reveal>
        <SlotRoll />
      </div>
    </section>
  );
}

const NAMES = ["Risek 20mg Capsules", "RISEK SACHET 20MG", "ROVISTA 20MG", "RISEK 40MG CAP", "Rovista 20mg"];

/** A clerk's eye scanning look-alikes: the names roll like a slot machine and land on the wrong one. */
function SlotRoll() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [stamp, setStamp] = useState(false);
  useEffect(() => {
    if (!inView) return;
    const t = setTimeout(() => setStamp(true), 1900);
    return () => clearTimeout(t);
  }, [inView]);
  const reel = [...NAMES, ...NAMES, ...NAMES, "Rovista 20mg"];
  return (
    <div ref={ref} className="relative mx-auto w-full max-w-md rounded-2xl border border-white/10 bg-ink-2 p-5">
      <div className="mb-3 flex justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-paper/40">
        <span>Typed by hand · line 2</span>
        <span>qty 5</span>
      </div>
      <div className="relative h-14 overflow-hidden rounded-xl bg-ink-3">
        <motion.div
          className="font-mono text-xl font-medium md:text-2xl"
          initial={{ y: 0 }}
          animate={inView ? { y: -(reel.length - 1) * 56 } : {}}
          transition={{ duration: 1.8, ease: [0.15, 0.6, 0.15, 1] }}
        >
          {reel.map((n, i) => (
            <div key={i} className="flex h-14 items-center px-4">
              {n}
            </div>
          ))}
        </motion.div>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(#171923,transparent_30%,transparent_70%,#171923)]" />
      </div>
      <div className="mt-3 text-sm text-paper/50">The shop asked for: <span className="text-paper">Risek 20mg</span></div>
      <motion.div
        className="absolute -right-3 -top-4 rounded-lg border-[3px] border-coral bg-ink px-3 py-1 font-mono text-sm font-bold uppercase tracking-wider text-coral"
        initial={{ scale: 2.2, opacity: 0, rotate: -20 }}
        animate={stamp ? { scale: 1, opacity: 1, rotate: 8 } : {}}
        transition={{ type: "spring", stiffness: 520, damping: 16 }}
      >
        Wrong medicine
      </motion.div>
    </div>
  );
}

export function Kicker({ children, tone = "dark" }: { children: React.ReactNode; tone?: "dark" | "light" }) {
  return (
    <div className={cn("mb-5 flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.22em]", tone === "dark" ? "text-marigold" : "text-[#9a6a00]")}>
      <span className="h-px w-8 bg-current" />
      {children}
    </div>
  );
}

export function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ flashlight wall */

const WALL: Msg[] = [...ROW1, ...ROW2, ...ROW1.slice(0, 5), ...ROW2.slice(0, 4)];
// a loose, hand-placed scatter (percent of the wall); deterministic so server and client agree
const SPOTS = WALL.map((_, i) => {
  const col = i % 5;
  const row = Math.floor(i / 5);
  return { left: 2 + col * 19.5 + ((i * 37) % 7), top: 4 + row * 19 + ((i * 53) % 9), rot: ((i * 29) % 9) - 4 };
});

/**
 * The order desk at 9 pm: dark. The cursor is a torch that lights up the pile of orders underneath, and the
 * bubbles lean away from it. On touch screens the torch sweeps by itself.
 */
function FlashWall() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 1200, h: 560 });
  const [touched, setTouched] = useState(false);
  const mx = useMotionValue(-999);
  const my = useMotionValue(-999);
  const sx = useSpring(mx, { stiffness: 260, damping: 30 });
  const sy = useSpring(my, { stiffness: 260, damping: 30 });
  const mask = useMotionTemplate`radial-gradient(circle 260px at ${sx}px ${sy}px, transparent 0%, transparent 40%, rgba(15,16,22,.93) 100%)`;
  const glow = useMotionTemplate`radial-gradient(circle 180px at ${sx}px ${sy}px, rgba(255,184,0,.10), transparent 70%)`;
  const inView = useInView(ref, { amount: 0.3 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // no mouse: the torch sweeps across the wall on its own
  useEffect(() => {
    if (!inView || touched || matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = (t - t0) / 1000;
      mx.set(size.w * (0.5 + 0.38 * Math.sin(k * 0.7)));
      my.set(size.h * (0.5 + 0.3 * Math.sin(k * 1.1 + 1)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, touched, size, mx, my]);

  return (
    <div
      ref={ref}
      data-cursor="Torch"
      className="relative mx-auto h-[620px] max-w-[1400px] overflow-hidden md:h-[560px]"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") setTouched(true);
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
      }}
      onPointerLeave={() => {
        mx.set(-999);
        my.set(-999);
      }}
    >
      {WALL.map((m, i) => (
        <Repel key={i} m={m} spot={SPOTS[i]} size={size} mx={sx} my={sy} />
      ))}
      <motion.div className="pointer-events-none absolute inset-0" style={{ background: mask }} />
      <motion.div className="pointer-events-none absolute inset-0 mix-blend-screen" style={{ background: glow }} />
      <div className="pointer-events-none absolute inset-x-0 bottom-4 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-paper/35">
        Move the torch across the order desk
      </div>
    </div>
  );
}

function Repel({ m, spot, size, mx, my }: { m: Msg; spot: { left: number; top: number; rot: number }; size: { w: number; h: number }; mx: MotionValue<number>; my: MotionValue<number> }) {
  const cx = (spot.left / 100) * size.w + 120;
  const cy = (spot.top / 100) * size.h + 24;
  const push = (axis: "x" | "y") =>
    useTransform(() => {
      const dx = cx - mx.get();
      const dy = cy - my.get();
      const d = Math.hypot(dx, dy) || 1;
      const f = Math.max(0, 1 - d / 230) ** 2 * 70;
      return ((axis === "x" ? dx : dy) / d) * f;
    });
  const x = push("x");
  const y = push("y");
  return (
    <motion.div className="absolute" style={{ left: `${spot.left}%`, top: `${spot.top}%`, x, y, rotate: spot.rot }}>
      <Bubble m={m} />
    </motion.div>
  );
}
