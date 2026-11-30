"use client";

import { AnimatePresence, motion, useInView, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { asset, cn, EASE } from "@/lib";

import { sfx } from "./Sound";

type Msg = { t: "text" | "urdu" | "voice" | "photo"; s?: string; d?: string; shop: string; lines: number };
const DESK: Msg[] = [
  { t: "text", s: "bhai 10 dabbe Augmentin 625 aur 5 patte Risek 20mg bhej do, 3 botal Gaviscon bhi", shop: "Shifa Pharmacy", lines: 3 },
  { t: "voice", d: "0:07", shop: "City Care Pharmacy", lines: 3 },
  { t: "urdu", s: "السلام علیکم، دس ڈبے پیناڈول ایکسٹرا اور پانچ بوتل کالپول بھیج دیں", shop: "Madina Medical", lines: 2 },
  { t: "photo", shop: "Al-Rehman Chemist", lines: 5 },
  { t: "text", s: "same as last week + calpol 5", shop: "Fazal Din Medicos", lines: 4 },
  { t: "text", s: "Risek wali capsule nahi, sachet bhejna", shop: "Shifa Pharmacy", lines: 1 },
  { t: "voice", d: "0:12", shop: "Al-Noor Medicos", lines: 2 },
  { t: "text", s: "panadol extra 12 box, flagyl 400 4 box", shop: "Karachi Chemist", lines: 2 },
  { t: "urdu", s: "آگمنٹن کے دس ڈبے اور رائزیک پانچ", shop: "Bismillah Store", lines: 2 },
  { t: "text", s: "augmentin 1g 6 dabbe URGENT", shop: "Hayat Pharmacy", lines: 1 },
];
// hand-placed mess (percent of the desk) and tilt; deterministic so server and client agree
const MESS = [
  { l: 3, t: 6, r: -6 }, { l: 38, t: 3, r: 4 }, { l: 66, t: 9, r: -3 }, { l: 14, t: 38, r: 7 }, { l: 46, t: 33, r: -8 },
  { l: 72, t: 42, r: 5 }, { l: 2, t: 70, r: 3 }, { l: 30, t: 64, r: -4 }, { l: 56, t: 72, r: 8 }, { l: 78, t: 76, r: -6 },
];

function Bubble({ m }: { m: Msg }) {
  return (
    <div className="w-max max-w-[260px] rounded-2xl rounded-tl-sm border border-black/10 bg-wa-out px-3 py-2 text-[13.5px] text-ink shadow-[0_1px_2px_rgba(20,20,19,.04),0_12px_32px_-16px_rgba(20,20,19,.18)]">
      <div className="mb-0.5 text-[10.5px] font-bold text-wa-deep">{m.shop}</div>
      {m.t === "text" && <span>{m.s}</span>}
      {m.t === "urdu" && <span className="urdu block text-[14px] leading-[2.1]">{m.s}</span>}
      {m.t === "voice" && (
        <span className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-wa-deep text-[11px] text-white">▶</span>
          <span className="flex h-6 items-center gap-[2px]">
            {Array.from({ length: 20 }, (_, i) => (
              <span key={i} className="w-[2.5px] rounded bg-ink/55" style={{ height: `${25 + ((i * 37) % 70)}%` }} />
            ))}
          </span>
          <span className="font-mono text-[11px] text-ink/75">{m.d}</span>
        </span>
      )}
      {m.t === "photo" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={asset("samples/photo-order-list.png")} alt="" className="h-20 w-28 rounded-md object-cover" />
      )}
    </div>
  );
}

export function Problem() {
  return (
    <section id="problem" className="relative isolate overflow-hidden bg-paper py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Kicker tone="light">The problem</Kicker>
        <Reveal>
          <h2 className="display max-w-4xl text-balance text-[clamp(2.3rem,5.6vw,4.6rem)] font-semibold leading-[1.02]">
            Hundreds of orders a day.{" "}
            <span className="serif-i text-mute">Every one retyped by hand.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-ink/75">
            Roman Urdu, Urdu script, English, voice notes over traffic, photos of handwritten lists. This is a distributor&apos;s
            order desk at 9 pm. Drag the messages around, then let Ordexa tidy them.
          </p>
        </Reveal>
      </div>
      <MessyDesk />
      <div className="mx-auto mt-24 grid max-w-7xl gap-10 px-5 md:grid-cols-2 md:items-center md:px-8">
        <Reveal>
          <p className="display text-3xl font-semibold leading-tight md:text-4xl">
            One look-alike name, <span className="serif-i text-mute">one wrong box.</span>
            <span className="mt-4 block font-sans text-lg font-normal leading-relaxed text-ink/75 md:text-xl">
              Risek 20mg and Rovista 20mg sit next to each other in the catalogue. A tired person typing at 9 pm picks the wrong
              one, and the distributor pays in returns and lost trust.
            </span>
          </p>
        </Reveal>
        <SlotRoll />
      </div>
    </section>
  );
}

/**
 * The 9 pm order desk: WhatsApp messages scattered like stickers. Drag them about; "Tidy it with Ordexa" files
 * each one into a neat column of draft bills (with how many lines Ordexa read), and back again.
 */
function MessyDesk() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 1200, h: 620 });
  const [tidy, setTidy] = useState(false);
  const [round, setRound] = useState(0); // resets dragged positions
  const inView = useInView(ref, { amount: 0.35, once: true });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const narrow = size.w < 700;
  const toggle = () => {
    sfx(tidy ? "whoosh" : "stamp");
    setTidy(!tidy);
    setRound((r) => r + 1);
  };

  return (
    <div className="mx-auto mt-10 max-w-[1400px] px-3 md:px-6">
      <div
        ref={ref}
        className="ledger relative h-[760px] overflow-hidden rounded-[28px] border border-black/10 shadow-[0_1px_2px_rgba(20,20,19,.04),0_12px_32px_-16px_rgba(20,20,19,.18)] md:h-[620px]"
      >
        {DESK.map((m, i) => {
          const spot = MESS[i];
          // tidy target: a neat column (two on wide screens) of "draft bill" rows
          const cols = narrow ? 1 : 2;
          const col = i % cols;
          const row = Math.floor(i / cols);
          const tx = (narrow ? 16 : 40 + col * (size.w / 2 - 20)) - (spot.l / 100) * size.w;
          const ty = (narrow ? 70 + row * 62 : 90 + row * 92) - (spot.t / 100) * size.h;
          return (
            <motion.div
              key={`${i}-${round}`}
              className="absolute z-10"
              style={{ left: `${spot.l}%`, top: `${spot.t}%` }}
              drag={!tidy}
              dragConstraints={ref}
              dragElastic={0.2}
              whileDrag={{ scale: 1.06, rotate: 0, zIndex: 30 }}
              onDragStart={() => sfx("pop")}
              data-cursor={tidy ? undefined : "Drag"}
              initial={{ opacity: 0, y: -80, rotate: spot.r * 3 }}
              animate={
                !inView
                  ? { opacity: 0 }
                  : tidy
                    ? { opacity: 1, x: tx, y: ty, rotate: 0, scale: narrow ? 0.82 : 0.9 }
                    : { opacity: 1, x: 0, y: 0, rotate: spot.r, scale: 1 }
              }
              transition={{ type: "spring", stiffness: 170, damping: 19, delay: tidy ? i * 0.05 : inView && round === 0 ? 0.1 + i * 0.07 : i * 0.03 }}
            >
              {tidy ? <Filed m={m} i={i} /> : <Bubble m={m} />}
            </motion.div>
          );
        })}

        <AnimatePresence>
          {tidy && (
            <motion.div
              className="absolute right-4 top-4 z-20 hidden rounded-xl border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-bottle md:block"
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: -4 }}
              exit={{ scale: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 18, delay: 0.6 }}
            >
              10 messages → 10 draft bills · 25 lines · 0 typed
            </motion.div>
          )}
        </AnimatePresence>

        <div className="absolute inset-x-0 bottom-5 z-20 flex justify-center">
          <motion.button
            onClick={toggle}
            whileTap={{ scale: 0.94 }}
            data-cursor={tidy ? "Mess" : "Tidy"}
            className={cn(
              "rounded-full border border-black/10 px-6 py-3 text-[15px] font-bold shadow-[0_1px_2px_rgba(20,20,19,.04),0_12px_32px_-16px_rgba(20,20,19,.18)] transition-colors",
              tidy ? "bg-white text-ink" : "bg-bottle text-paper",
            )}
          >
            {tidy ? "Make a mess again" : "Tidy it with Ordexa"}
          </motion.button>
        </div>
      </div>
    </div>
  );
}

function Filed({ m, i }: { m: Msg; i: number }) {
  const label = m.t === "voice" ? "Voice note" : m.t === "photo" ? "Photo" : m.t === "urdu" ? "Urdu text" : "Text";
  return (
    <div className="flex w-[min(560px,80vw)] items-center gap-3 rounded-xl border border-black/10 bg-white px-3 py-2.5 shadow-[0_1px_2px_rgba(20,20,19,.04),0_12px_32px_-16px_rgba(20,20,19,.18)]">
      <span className="font-mono text-[11px] text-ink/75">AO-{String(i + 1).padStart(4, "0")}</span>
      <span className="min-w-0 flex-1 truncate font-semibold">{m.shop}</span>
      <span className="hidden rounded-full bg-paper-2 px-2 py-0.5 text-[11px] sm:inline">{label}</span>
      <span className="rounded-full bg-mint px-2 py-0.5 text-[11px] font-bold text-bottle">{m.lines} lines ✓</span>
    </div>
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
    const t = setTimeout(() => {
      setStamp(true);
      sfx("stamp");
    }, 1900);
    return () => clearTimeout(t);
  }, [inView]);
  const reel = [...NAMES, ...NAMES, ...NAMES, "Rovista 20mg"];
  return (
    <div ref={ref} className="relative mx-auto w-full max-w-md rounded-2xl border border-black/10 bg-white p-5 shadow-[0_1px_2px_rgba(20,20,19,.04),0_12px_32px_-16px_rgba(20,20,19,.18)]">
      <div className="mb-3 flex justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-ink/75">
        <span>Typed by hand · line 2</span>
        <span>qty 5</span>
      </div>
      <div className="relative h-14 overflow-hidden rounded-xl border border-black/10 bg-paper">
        <motion.div
          className="font-mono text-xl font-semibold md:text-2xl"
          initial={{ y: 0 }}
          animate={inView ? { y: -(reel.length - 1) * 52 } : {}}
          transition={{ duration: 1.8, ease: [0.15, 0.6, 0.15, 1] }}
        >
          {reel.map((n, i) => (
            <div key={i} className="flex h-[52px] items-center px-4">
              {n}
            </div>
          ))}
        </motion.div>
      </div>
      <div className="mt-3 text-sm text-ink/75">
        The shop asked for: <span className="font-semibold text-ink">Risek 20mg</span>
      </div>
      <motion.div
        className="absolute -right-3 -top-4 rounded-lg border-[3px] border-rx bg-white px-3 py-1 font-mono text-sm font-black uppercase tracking-wider text-rx"
        initial={{ scale: 2.2, opacity: 0, rotate: -20 }}
        animate={stamp ? { scale: 1, opacity: 1, rotate: 8 } : {}}
        transition={{ type: "spring", stiffness: 520, damping: 16 }}
      >
        Wrong medicine
      </motion.div>
    </div>
  );
}

/** small section label; the colour depends on the section behind it, so it always meets WCAG AA contrast */
const KICKER = { dark: "text-[#9ed6b8]", light: "text-bottle", ink: "text-bottle", paper: "text-white/70" };
export function Kicker({ children, tone = "dark" }: { children: React.ReactNode; tone?: keyof typeof KICKER }) {
  return (
    <div className={cn("mb-5 flex items-center gap-3 font-mono text-[12px] font-semibold uppercase tracking-[0.22em]", KICKER[tone])}>
      <span className="h-px w-6 bg-current" />
      {children}
    </div>
  );
}

export function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.8, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/** a red marquee band of real-style orders between sections */
export function Ticker() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-12%"]);
  const items = ["10 dabbe Augmentin 625", "پانچ بوتل کالپول", "5 patte Risek 20mg", "3 botal Gaviscon", "glucophage 30 box", "دس ڈبے پیناڈول", "flagyl 400 4 box"];
  return (
    <div ref={ref} className="relative z-10 -rotate-1 overflow-hidden border-y border-black/10 bg-rx py-3 text-paper">
      <motion.div style={{ x }}>
        <div className="flex w-max animate-marquee gap-8 whitespace-nowrap" style={{ ["--dur" as string]: "38s" }}>
          {[...items, ...items, ...items, ...items].map((t, i) => (
            <span key={i} className={cn("display flex items-center gap-8 text-2xl font-bold md:text-3xl", /[؀-ۿ]/.test(t) && "font-urdu text-xl md:text-2xl")}>
              {t}
              <span className="h-2 w-2 rounded-full bg-paper/70" />
            </span>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
