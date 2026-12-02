"use client";

import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { asset, cn, DOWNLOAD, REPO } from "@/lib";

import { SmoothScroll } from "../Chrome";
import { Mark } from "../Mark";
import { Concierge } from "../site/Concierge";
import { ArtDefs, Blob, C, Chemist, DeskStaff, PhoneToBill, Spark, Sprig, Starburst, TeamTable } from "./Art";

const EASE = [0.22, 1, 0.36, 1] as const;
const SERIF = { fontFamily: "var(--font-fraunces)", fontVariationSettings: '"SOFT" 100, "WONK" 1, "opsz" 144' } as const;
const HAND = { fontFamily: "var(--font-caveat)" } as const;
const SANS = { fontFamily: "var(--font-dmsans)" } as const;

/* paper grain and the warm concrete the sheets lie on (inline SVG noise, no files) */
const GRAIN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .17 0 0 0 0 .16 0 0 0 0 .15 0 0 0 .16 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
const CONCRETE = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Cfilter id='c'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.012 .02' numOctaves='4' seed='9'/%3E%3CfeColorMatrix values='0 0 0 0 .55 0 0 0 0 .5 0 0 0 0 .44 0 0 0 .18 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23c)'/%3E%3C/svg%3E\")";

/** a soft foliage shadow falling across a sheet from the side; it leans a little with the pointer, never on its own */
function FoliageShadow({ className }: { className?: string }) {
  const x = useSpring(0, { stiffness: 30, damping: 20 });
  const y = useSpring(0, { stiffness: 30, damping: 20 });
  useEffect(() => {
    const m = (e: PointerEvent) => {
      x.set((e.clientX / innerWidth - 0.5) * -18);
      y.set((e.clientY / innerHeight - 0.5) * -12);
    };
    addEventListener("pointermove", m, { passive: true });
    return () => removeEventListener("pointermove", m);
  }, [x, y]);
  return (
    <motion.svg style={{ x, y }} viewBox="0 0 600 600" className={cn("pointer-events-none absolute mix-blend-multiply", className)} aria-hidden>
      <defs>
        <filter id="soft">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <g fill="#3a3326" opacity=".16" filter="url(#soft)">
        <path d="M600 40C470 90 380 150 300 260" stroke="#3a3326" strokeWidth="10" fill="none" />
        {[
          [520, 70, -30], [450, 110, 20], [400, 170, -40], [350, 220, 15], [470, 160, -60], [380, 120, 50], [300, 270, -20],
        ].map(([cx, cy, r], i) => (
          <ellipse key={i} cx={cx} cy={cy} rx="70" ry="26" transform={`rotate(${r} ${cx} ${cy})`} />
        ))}
      </g>
    </motion.svg>
  );
}

/** cut-paper pieces lift toward you when you point at them */
function Lift({ children, className, style, r = 0 }: { children: React.ReactNode; className?: string; style?: React.CSSProperties; r?: number }) {
  return (
    <motion.div className={cn("absolute", className)} style={{ rotate: r, ...style }} whileHover={{ y: -8, rotate: r + 4, scale: 1.04 }} transition={{ type: "spring", stiffness: 260, damping: 14 }}>
      {children}
    </motion.div>
  );
}

function Nav() {
  return (
    <header className="relative z-20 mx-auto flex max-w-[1380px] items-center justify-between px-5 pt-5 md:px-8" style={SANS}>
      <a href={asset("")} className="flex items-center gap-2.5 text-[17px] font-semibold" style={{ color: C.charcoal }}>
        <span className="grid h-9 w-9 place-items-center rounded-full" style={{ background: C.paper, boxShadow: "0 2px 6px rgba(43,42,39,.15)" }}>
          <Mark className="h-5 w-5" color={C.charcoal} />
        </span>
        Ordexa
      </a>
      <nav className="hidden items-center gap-1 md:flex" aria-label="Sections">
        {[
          ["How it works", "#how"],
          ["Flip an order", "#flip"],
          ["Proof", "#proof"],
          ["Specs", asset("specs/")],
        ].map(([l, h]) => (
          <a key={l} href={h} className="rounded-full px-4 py-2 text-[14.5px] transition hover:bg-black/5" style={{ color: C.charcoal }}>
            {l}
          </a>
        ))}
      </nav>
      <a href={asset("app/")} className="rounded-full px-5 py-2.5 text-[14px] font-semibold text-white transition hover:-translate-y-0.5" style={{ background: C.emerald, boxShadow: "0 3px 0 #0a3d27" }}>
        Try it live
      </a>
    </header>
  );
}

/* ------------------------------------------------------------------ hero sheet */

function Hero() {
  const words = ["Rethink", "the", "order", "desk."];
  return (
    <section className="relative px-3 pb-10 pt-6 md:px-8 md:pt-10">
      <motion.div
        className="relative mx-auto max-w-[1380px] overflow-hidden rounded-[10px]"
        style={{ background: C.paper, backgroundImage: GRAIN, boxShadow: "0 1px 0 rgba(255,255,255,.6) inset, 0 30px 60px -30px rgba(43,42,39,.45), 0 10px 20px -10px rgba(43,42,39,.25)" }}
        initial={{ opacity: 0, y: 40, rotate: -2 }}
        animate={{ opacity: 1, y: 0, rotate: -0.5 }}
        transition={{ duration: 1.1, ease: EASE }}
      >
        <FoliageShadow className="-right-24 -top-24 h-[720px] w-[720px]" />
        {/* organic frame */}
        <div className="pointer-events-none absolute inset-3 rounded-[8px] border-2 border-dashed md:inset-5" style={{ borderColor: "rgba(43,42,39,.18)" }} />

        {/* cut-paper composition */}
        <Lift className="-left-16 -top-16 w-56 md:w-72" r={-12}>
          <Blob color={C.terracotta} v={0} />
        </Lift>
        <Lift className="-bottom-24 -right-20 hidden w-80 md:block" r={18}>
          <Blob color={C.sage} v={1} />
        </Lift>
        <Lift className="right-[8%] top-[10%] hidden w-24 lg:block" r={10}>
          <Blob color={C.mustard} v={2} />
        </Lift>
        <Lift className="left-[6%] top-[38%] hidden w-16 lg:block" r={0}>
          <Blob color={C.burnt} v={2} />
        </Lift>
        <motion.div className="absolute left-[2%] top-[18%] hidden w-28 md:block" whileHover={{ rotate: -12 }} style={{ rotate: -20 }}>
          <Sprig color={C.sage} vein={C.sageDeep} />
        </motion.div>
        <motion.div className="absolute right-[3%] top-[34%] hidden w-24 lg:block" whileHover={{ rotate: 30 }} style={{ rotate: 18 }}>
          <Sprig color={C.emeraldSoft} vein={C.emerald} />
        </motion.div>

        {/* whimsical dotted curves weaving through */}
        <svg viewBox="0 0 1380 820" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <clipPath id="heroReveal">
              <motion.rect x="0" y="0" height="820" initial={{ width: 0 }} animate={{ width: 1380 }} transition={{ duration: 2.4, ease: EASE, delay: 0.6 }} />
            </clipPath>
          </defs>
          <path
            clipPath="url(#heroReveal)"
            d="M40 640C220 520 300 760 470 640C620 540 560 380 720 360C880 340 900 520 1060 470C1180 430 1220 300 1340 250"
            stroke={C.charcoal}
            strokeOpacity=".45"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="0.1 16"
            vectorEffect="non-scaling-stroke"
            fill="none"
          />
        </svg>

        <div className="relative z-10 flex flex-col items-center px-5 pb-10 pt-10 text-center md:pt-14">
          <LogoBadge />
          <h1 className="mt-8 max-w-5xl text-[clamp(3.2rem,9vw,8.4rem)] font-[750] leading-[0.92] tracking-[-0.02em]" style={{ ...SERIF, color: C.charcoal }}>
            {words.map((w, i) => (
              <span key={w} className="mr-[0.22em] inline-block overflow-hidden pb-[0.12em] align-bottom last:mr-0">
                <motion.span
                  className={cn("inline-block", (w === "order" || w === "desk.") && "italic")}
                  style={w === "order" || w === "desk." ? { color: C.emerald } : undefined}
                  initial={{ y: "110%", rotate: 6 }}
                  animate={{ y: 0, rotate: 0 }}
                  transition={{ duration: 1, ease: EASE, delay: 0.4 + i * 0.09 }}
                >
                  {w}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p
            className="mt-6 max-w-2xl text-[clamp(1.05rem,1.6vw,1.35rem)] leading-relaxed"
            style={{ ...SANS, color: "#4a463f" }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.95, duration: 0.8, ease: EASE }}
          >
            An AI order desk for Pakistan&apos;s medicine distributors: WhatsApp texts, Urdu voice notes and handwritten lists,
            turned into bills a person approves.
          </motion.p>
          <motion.div className="relative mt-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }}>
            <span className="text-[22px]" style={{ ...HAND, color: C.terracotta }}>
              it really reads Urdu voice notes over traffic!
            </span>
            <Spark className="absolute -right-8 -top-3 h-7 w-7" color={C.terracotta} />
          </motion.div>

          {/* figures */}
          <div className="mt-6 grid w-full max-w-[1180px] grid-cols-1 items-end gap-4 md:grid-cols-[1fr_auto_1fr]">
            <motion.div className="mx-auto w-[min(78vw,300px)] md:mx-0" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.1, duration: 1, ease: EASE }}>
              <Chemist className="w-full" />
            </motion.div>

            {/* the poster's details strip, as a working control bar */}
            <motion.div
              className="order-first mx-auto flex flex-col items-center gap-4 pb-6 md:order-none"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2, duration: 0.8, ease: EASE }}
            >
              <div className="relative">
                <Starburst className="absolute -left-12 -top-10 h-16 w-16 animate-[spin_40s_linear_infinite]" color={C.mustard} />
                <a
                  href={asset("app/")}
                  className="relative block rounded-full px-9 py-4 text-[17px] font-semibold text-white transition-transform hover:-translate-y-1 active:translate-y-0.5"
                  style={{ ...SANS, background: C.emerald, boxShadow: "0 5px 0 #0a3d27, 0 14px 24px -10px rgba(14,90,58,.6)" }}
                >
                  Try it live →
                </a>
              </div>
              <a href={DOWNLOAD} className="text-[14.5px] font-medium underline decoration-dotted underline-offset-4" style={{ ...SANS, color: C.charcoal }}>
                or download the Windows app
              </a>
            </motion.div>

            <motion.div className="mx-auto hidden w-[min(78vw,300px)] md:mx-0 md:ml-auto md:block" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.25, duration: 1, ease: EASE }}>
              <DeskStaff className="w-full" />
            </motion.div>
          </div>

          {/* details: date · where · contact */}
          <div className="mt-2 grid w-full max-w-[1180px] gap-4 border-t-2 border-dashed pt-6 text-left md:grid-cols-3" style={{ ...SANS, borderColor: "rgba(43,42,39,.18)" }}>
            <div>
              <div className="text-[12px] font-bold uppercase tracking-[0.18em]" style={{ color: C.terracotta }}>Live for review</div>
              <div className="mt-1 text-[16px] font-semibold" style={{ color: C.charcoal }}>3 December 2026</div>
              <div className="text-[14px]" style={{ color: "#5a554c" }}>On any phone, or on your own Windows laptop</div>
            </div>
            <div className="md:text-center">
              <div className="text-[12px] font-bold uppercase tracking-[0.18em]" style={{ color: C.terracotta }}>Demo login</div>
              <div className="mt-1 font-mono text-[15px]" style={{ color: C.charcoal }}>demo · admin · judge-demo-2026</div>
              <div className="text-[14px]" style={{ color: "#5a554c" }}>for the Windows app (pre-filled)</div>
            </div>
            <div className="md:text-right">
              <div className="text-[12px] font-bold uppercase tracking-[0.18em]" style={{ color: C.terracotta }}>Contact</div>
              <a href={REPO} className="mt-1 inline-flex items-center gap-2 text-[16px] font-semibold hover:underline" style={{ color: C.charcoal }}>
                <ChatIcon /> @Baqir376 on GitHub
              </a>
              <div className="text-[14px]" style={{ color: "#5a554c" }}>Baqir Raza · Ali Reza · Murtaza Nawaz</div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path d="M4 5h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H10l-5 4v-4H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" fill={C.emerald} />
      <path d="M7 10h10M7 13h6" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** the circular badge: the Ordexa mark in a hand-cut circle, with its name revolving slowly around it */
function LogoBadge() {
  return (
    <motion.div
      className="relative h-[136px] w-[136px] md:h-[152px] md:w-[152px]"
      initial={{ scale: 0.6, opacity: 0, rotate: -40 }}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 140, damping: 14, delay: 0.2 }}
      whileHover={{ scale: 1.06 }}
    >
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full animate-[spin_60s_linear_infinite]" aria-hidden>
        <defs>
          <path id="ring" d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0" />
        </defs>
        <text fontSize="15" letterSpacing="4.2" fill={C.charcoal} style={{ fontFamily: "var(--font-dmsans)", fontWeight: 600 }}>
          <textPath href="#ring">ORDEXA · AI ORDER DESK · MADE IN PAKISTAN ·</textPath>
        </text>
      </svg>
      <div className="absolute inset-[22%] grid place-items-center rounded-full" style={{ background: C.cream, boxShadow: "inset 0 0 0 2px rgba(43,42,39,.65), 0 6px 14px -6px rgba(43,42,39,.4)" }}>
        <Mark className="h-[58%] w-[58%]" color={C.charcoal} />
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ how it works */

function How() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const draw = useSpring(scrollYProgress, { stiffness: 80, damping: 25 });
  const drawW = useTransform(draw, [0, 1], [0, 1200]);
  const cards = [
    { n: "1", t: "The shop sends", d: "A text in Roman Urdu, a voice note from the counter, a photo of the list. Exactly as they order today.", art: <Chemist className="w-full" />, bg: C.blush, r: -2 },
    { n: "2", t: "Ordexa reads, and asks", d: "Every name matched to your own catalogue. When two medicines look alike, the shop is asked in the chat.", art: <PhoneToBill className="w-full" />, bg: "#dfe8d6", r: 1.5 },
    { n: "3", t: "Your team approves", d: "One click posts the bill, moves the stock and the ledger, and sends the PDF back on WhatsApp.", art: <TeamTable className="w-full" />, bg: "#f1ddb0", r: -1 },
  ];
  return (
    <section id="how" ref={ref} className="relative px-4 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-[1300px]">
        <Heading kicker="How it works" title="From a WhatsApp message to an approved bill." accent="approved bill." />
        <div className="relative mt-14 grid gap-8 md:grid-cols-3">
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="pointer-events-none absolute -top-8 left-0 hidden h-28 w-full md:block" aria-hidden>
            <defs>
              <clipPath id="howReveal">
                <motion.rect x="0" y="0" height="120" style={{ width: drawW }} />
              </clipPath>
            </defs>
            <path clipPath="url(#howReveal)" d="M120 100C300 -20 460 140 600 60C740 -20 900 140 1080 40" stroke={C.charcoal} strokeOpacity=".5" strokeWidth="4" strokeLinecap="round" strokeDasharray="0.1 16" vectorEffect="non-scaling-stroke" fill="none" />
          </svg>
          {cards.map((c, i) => (
            <motion.article
              key={c.n}
              className="relative rounded-[10px] p-6 pt-4"
              style={{ background: C.paper, backgroundImage: GRAIN, rotate: c.r, boxShadow: "0 20px 40px -24px rgba(43,42,39,.5), 0 4px 10px -6px rgba(43,42,39,.2)" }}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.9, ease: EASE, delay: i * 0.12 }}
              whileHover={{ rotate: 0, y: -6 }}
            >
              {/* washi tape */}
              <span className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-[-3deg] rounded-[2px] opacity-80" style={{ background: i === 1 ? C.mustard : C.sage }} />
              <div className="mt-3 overflow-hidden rounded-[8px] px-4 pt-4" style={{ background: c.bg }}>
                {c.art}
              </div>
              <div className="mt-5 flex items-baseline gap-3">
                <span className="text-[44px] leading-none" style={{ ...SERIF, color: C.terracotta }}>
                  {c.n}
                </span>
                <h3 className="text-[26px] font-semibold leading-tight" style={{ ...SERIF, color: C.charcoal }}>
                  {c.t}
                </h3>
              </div>
              <p className="mt-2 text-[16px] leading-relaxed" style={{ ...SANS, color: "#4a463f" }}>
                {c.d}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Heading({ kicker, title, accent }: { kicker: string; title: string; accent: string }) {
  const [a, b] = title.split(accent);
  return (
    <div className="text-center">
      <div className="inline-flex items-center gap-2 text-[22px]" style={{ ...HAND, color: C.terracotta }}>
        <Spark className="h-5 w-5" color={C.terracotta} />
        {kicker}
      </div>
      <h2 className="mx-auto mt-2 max-w-4xl text-[clamp(2.2rem,5vw,4.4rem)] font-[700] leading-[1] tracking-[-0.015em]" style={{ ...SERIF, color: C.charcoal }}>
        {a}
        <span className="italic" style={{ color: C.emerald }}>
          {accent}
        </span>
        {b}
      </h2>
    </div>
  );
}

/* ------------------------------------------------------------------ flip an order (interactive) */

const FLIPS = [
  {
    front: "text",
    shop: "Shifa Pharmacy",
    msg: "bhai 10 dabbe Augmentin 625 aur 5 patte Risek 20mg bhej do, 3 botal Gaviscon bhi",
    lines: [["Augmentin 625mg Tablets", "×10", "7,800"], ["Risek 20mg: sachet or capsule?", "×5", "asked"], ["GAVISCON LIQD", "×3", "600"]],
    note: "Risek is asked about, never guessed.",
  },
  {
    front: "voice",
    shop: "City Care Pharmacy",
    msg: "0:07 · street noise",
    lines: [["GLUCOPHAGE 500MG TAB", "×30", "heard “glue ko phage”"], ["CONCOR 2.5 or 5 mg?", "×10", "asked"], ["LOPRIN 75MG TAB?", "×7", "asked"]],
    note: "Heard over traffic, matched across Urdu and English.",
  },
  {
    front: "photo",
    shop: "Al-Rehman Chemist",
    msg: "photo of a handwritten list",
    lines: [["Augmentin 625mg Tablets", "×10", "read"], ["Panadol Extra Tablets", "×12", "read"], ["Flagyl 400mg Tablets", "×4", "read"]],
    note: "Five lines read from the picture, shown side by side.",
  },
];

function Flip() {
  return (
    <section id="flip" className="relative px-4 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-[1300px]">
        <Heading kicker="Go on, tap a message" title="Flip an order and see what Ordexa drafts." accent="Ordexa drafts." />
        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {FLIPS.map((f, i) => (
            <FlipCard key={f.shop} f={f} i={i} />
          ))}
        </div>
        <p className="mt-8 text-center text-[14px]" style={{ ...SANS, color: "#5a554c" }}>
          These are real results from Ordexa on these exact messages. Send your own in the{" "}
          <a href={asset("app/")} className="font-semibold underline decoration-dotted underline-offset-4" style={{ color: C.emerald }}>
            live console
          </a>
          .
        </p>
      </div>
    </section>
  );
}

function FlipCard({ f, i }: { f: (typeof FLIPS)[number]; i: number }) {
  const [flipped, setFlipped] = useState(false);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const sx = useSpring(rx, { stiffness: 200, damping: 18 });
  const sy = useSpring(ry, { stiffness: 200, damping: 18 });
  const tilt = useTransform(sy, (v) => v + (flipped ? 180 : 0));
  return (
    <motion.button
      onClick={() => setFlipped(!flipped)}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 12);
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * 10);
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
      aria-pressed={flipped}
      aria-label={`${f.shop}: ${flipped ? "show the message" : "show what Ordexa drafted"}`}
      className="relative h-[340px] w-full text-left [perspective:1200px]"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.8, ease: EASE, delay: i * 0.1 }}
    >
      <motion.div className="relative h-full w-full [transform-style:preserve-3d]" style={{ rotateX: sx, rotateY: tilt }} transition={{ duration: 0.7 }}>
        {/* front: the WhatsApp message */}
        <div className="absolute inset-0 flex flex-col rounded-[12px] p-6 [backface-visibility:hidden]" style={{ background: "#e9f2e3", backgroundImage: GRAIN, boxShadow: "0 22px 40px -24px rgba(43,42,39,.55)" }}>
          <div className="flex items-center gap-2 text-[13px] font-semibold" style={{ ...SANS, color: C.emerald }}>
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: "#25d366" }} /> WhatsApp · {f.shop}
          </div>
          <div className="mt-5 self-start rounded-[16px] rounded-tl-[4px] p-4 text-[17px] leading-relaxed" style={{ ...SANS, background: "#d9fdd3", color: C.charcoal, boxShadow: "0 2px 0 rgba(43,42,39,.12)" }}>
            {f.front === "text" && f.msg}
            {f.front === "voice" && (
              <span className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full text-white" style={{ background: C.emerald }}>▶</span>
                <span className="flex h-7 items-center gap-[3px]">
                  {Array.from({ length: 22 }, (_, k) => (
                    <span key={k} className="w-[3px] rounded-full" style={{ height: `${25 + ((k * 37) % 70)}%`, background: "rgba(43,42,39,.55)" }} />
                  ))}
                </span>
                <span className="text-[13px] opacity-60">0:07</span>
              </span>
            )}
            {f.front === "photo" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={asset("samples/photo-order-list.png")} alt="A handwritten order list" className="h-36 rounded-[8px] object-cover" />
            )}
          </div>
          <div className="mt-auto flex items-center justify-between text-[20px]" style={{ ...HAND, color: C.terracotta }}>
            <span>tap to flip</span>
            <span aria-hidden>↻</span>
          </div>
        </div>
        {/* back: the draft bill */}
        <div className="absolute inset-0 flex flex-col rounded-[12px] p-6 [backface-visibility:hidden] [transform:rotateY(180deg)]" style={{ background: C.paper, backgroundImage: GRAIN, boxShadow: "0 22px 40px -24px rgba(43,42,39,.55)" }}>
          <div className="flex items-baseline justify-between">
            <span className="text-[24px]" style={{ ...HAND, color: C.charcoal }}>Draft bill</span>
            <span className="text-[12px] font-semibold uppercase tracking-[0.14em]" style={{ ...SANS, color: C.terracotta }}>{f.shop}</span>
          </div>
          <ul className="mt-3 space-y-2" style={SANS}>
            {f.lines.map(([name, q, v]) => (
              <li key={name} className="flex items-center gap-3 border-b border-dashed pb-2 text-[14.5px]" style={{ borderColor: "rgba(43,42,39,.2)", color: C.charcoal }}>
                <span className="w-10 font-mono text-[13px] opacity-70">{q}</span>
                <span className="flex-1 font-semibold">{name}</span>
                <span className="text-[13px]" style={{ color: v === "asked" ? C.burnt : C.emerald }}>{v}</span>
              </li>
            ))}
          </ul>
          <p className="mt-auto text-[15px]" style={{ ...SANS, color: "#4a463f" }}>{f.note}</p>
          <div className="absolute right-5 top-14 rotate-[-10deg] rounded-md border-2 px-2 py-0.5 text-[12px] font-bold uppercase tracking-wider" style={{ ...SANS, borderColor: C.emerald, color: C.emerald }}>
            needs your OK
          </div>
        </div>
      </motion.div>
    </motion.button>
  );
}

/* ------------------------------------------------------------------ proof on hang tags */

const TAGS = [
  { v: "80.6%", l: "of items read right in voice notes with real street noise", s: "was 35.8% untuned", c: C.sage },
  { v: "16/16", l: "red-team attacks handled safely", s: "injection, fake prices, identity", c: C.mustard },
  { v: "852", l: "medicines matched in the demo catalogue", s: "Urdu script, Roman Urdu, English", c: C.blush },
  { v: "100%", l: "of bills approved by a person", s: "the AI only drafts", c: "#dfe8d6" },
];

function Proof() {
  return (
    <section id="proof" className="relative px-4 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-[1300px]">
        <Heading kicker="Measured, not claimed" title="The proof, on paper tags." accent="paper tags." />
        <div className="mt-16 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4">
          {TAGS.map((t, i) => (
            <motion.div
              key={t.v}
              className="relative mx-auto w-full max-w-[260px] origin-top"
              initial={{ rotate: i % 2 ? 6 : -6, opacity: 0, y: -30 }}
              whileInView={{ rotate: i % 2 ? 3 : -3, opacity: 1, y: 0 }}
              viewport={{ once: true }}
              whileHover={{ rotate: i % 2 ? -4 : 4 }}
              transition={{ type: "spring", stiffness: 120, damping: 8 }}
            >
              {/* the string */}
              <svg viewBox="0 0 40 40" className="absolute -top-9 left-1/2 h-10 w-10 -translate-x-1/2" aria-hidden>
                <path d="M20 0C14 14 26 22 20 38" stroke={C.charcoal} strokeWidth="1.6" fill="none" strokeOpacity=".6" />
              </svg>
              <div className="relative rounded-[14px] p-5 pt-8" style={{ background: t.c, backgroundImage: GRAIN, clipPath: "polygon(16% 0,84% 0,100% 12%,100% 100%,0 100%,0 12%)", boxShadow: "0 16px 30px -20px rgba(43,42,39,.6)" }}>
                <span className="absolute left-1/2 top-3 h-3.5 w-3.5 -translate-x-1/2 rounded-full" style={{ background: C.paper, boxShadow: "inset 0 0 0 2px rgba(43,42,39,.4)" }} />
                <div className="text-[clamp(2.2rem,3.4vw,3rem)] font-[750] leading-none" style={{ ...SERIF, color: C.charcoal }}>
                  {t.v}
                </div>
                <div className="mt-3 text-[15px] leading-snug" style={{ ...SANS, color: C.charcoal }}>{t.l}</div>
                <div className="mt-3 text-[18px]" style={{ ...HAND, color: C.terracotta }}>{t.s}</div>
              </div>
            </motion.div>
          ))}
        </div>
        <p className="mx-auto mt-10 max-w-2xl text-center text-[13.5px] leading-relaxed" style={{ ...SANS, color: "#5a554c" }}>
          Honest scope: the street-noise benchmark used synthetic voices over real recorded noise; real Pakistani speech was tested
          separately on public recordings. A pilot with real distributors comes next.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ closing sheet + footer */

function Closing() {
  return (
    <section className="relative px-3 pb-16 pt-8 md:px-8">
      <div className="relative mx-auto max-w-[1300px] overflow-hidden rounded-[10px] px-6 py-14 md:px-14" style={{ background: C.emerald, backgroundImage: GRAIN, rotate: "0.4deg", boxShadow: "0 30px 60px -30px rgba(14,90,58,.7)" }}>
        <Lift className="-right-10 -top-10 w-48" r={20}>
          <Blob color={C.mustard} v={0} />
        </Lift>
        <Lift className="-bottom-16 left-[30%] w-40" r={-10}>
          <Blob color={C.terracotta} v={2} />
        </Lift>
        <div className="relative grid items-center gap-10 md:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="text-[24px]" style={{ ...HAND, color: "#f1ddb0" }}>Your turn</div>
            <h2 className="mt-1 text-[clamp(2.4rem,5vw,4.6rem)] font-[700] leading-[0.98]" style={{ ...SERIF, color: C.paper }}>
              Bring the whole order desk to your <span className="italic" style={{ color: "#f1ddb0" }}>own laptop.</span>
            </h2>
            <div className="mt-8 flex flex-wrap gap-3" style={SANS}>
              <a href={DOWNLOAD} className="rounded-full px-7 py-3.5 text-[16px] font-semibold transition hover:-translate-y-0.5" style={{ background: C.paper, color: C.emerald, boxShadow: "0 4px 0 #c9bfa9" }}>
                Download for Windows
              </a>
              <a href={asset("app/")} className="rounded-full border-2 px-7 py-3 text-[16px] font-semibold text-white transition hover:bg-white/10" style={{ borderColor: "rgba(251,246,236,.6)" }}>
                Try it in the browser
              </a>
            </div>
            <p className="mt-5 text-[14px]" style={{ ...SANS, color: "rgba(251,246,236,.8)" }}>
              Windows 10/11 · its own database, server and AI inside · demo login pre-filled
            </p>
          </div>
          <div className="rounded-[10px] p-4" style={{ background: "#f1ddb0" }}>
            <TeamTable className="w-full" />
          </div>
        </div>
      </div>
      <footer className="mx-auto mt-12 flex max-w-[1300px] flex-wrap items-center justify-between gap-4 px-2 text-[14px]" style={{ ...SANS, color: "#4a463f" }}>
        <div className="flex items-center gap-3">
          <Mark className="h-6 w-6" color={C.charcoal} />
          <span>Ordexa · made in Pakistan by Baqir Raza, Ali Reza and Murtaza Nawaz</span>
        </div>
        <div className="flex flex-wrap gap-5">
          <a href={asset("app/")} className="hover:underline">Live console</a>
          <a href={asset("specs/")} className="hover:underline">Specs</a>
          <a href={asset("about/")} className="hover:underline">Archive</a>
          <a href={REPO} className="hover:underline">GitHub</a>
        </div>
      </footer>
    </section>
  );
}

/* ------------------------------------------------------------------ page */

export function OrganicHome() {
  return (
    <div className="relative min-h-svh overflow-x-clip" style={{ background: C.concrete, backgroundImage: CONCRETE }}>
      <ArtDefs />
      <SmoothScroll />
      <Nav />
      <main>
        <Hero />
        <How />
        <Flip />
        <Proof />
        <Closing />
      </main>
      <AnimatePresence>
        <Concierge />
      </AnimatePresence>
    </div>
  );
}
