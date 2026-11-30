"use client";

import { animate, motion, type MotionValue, useInView, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { asset, cn, DOWNLOAD } from "@/lib";

import type { ScrollRef } from "../three/HeroScene";
import { LUX, RevealWords, RollButton, Tag, useReady } from "./Shell";

const HeroScene = dynamic(() => import("../three/HeroScene"), { ssr: false });

/* ------------------------------------------------------------------ hero */

export function Hero() {
  const ready = useReady();
  const ref = useRef<HTMLElement>(null);
  const { scrollY } = useScroll();
  // the headline leans with how fast you scroll, then settles (scroll-velocity scrub)
  const skew = useSpring(useTransform(useVelocity(scrollY), [-2500, 0, 2500], [3, 0, -3]), { stiffness: 200, damping: 30 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scroll = useRef(0) as ScrollRef;
  useMotionValueEvent(scrollYProgress, "change", (v) => (scroll.current = v));
  const [can3d, setCan3d] = useState(false);
  const [lite, setLite] = useState(false);
  useEffect(() => {
    try {
      setCan3d(Boolean(document.createElement("canvas").getContext("webgl2")));
    } catch {}
    setLite(matchMedia("(pointer: coarse)").matches || innerWidth < 768);
  }, []);

  return (
    <section ref={ref} data-status="INDEX" className="relative px-5 pb-16 pt-28 md:px-10 md:pt-32">
      <div className="mx-auto grid max-w-[1600px] gap-10 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
        <div>
          <motion.div className="flex flex-wrap gap-x-6 gap-y-2" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ delay: 0.2 }}>
            <Tag>01 · AI order desk + ERP</Tag>
            <Tag>For Pakistan&apos;s medicine distributors</Tag>
          </motion.div>
          <motion.h1 style={{ skewY: skew }} className="mt-8 text-[clamp(3rem,6vw,7.6rem)] font-medium leading-[0.92] tracking-[-0.055em]">
            <RevealWords text="WhatsApp orders in." delay={0.25} className="block" />
            <RevealWords text="Approved bills out." delay={0.45} accent={["Approved"]} className="block" />
          </motion.h1>
          <motion.p
            className="mt-8 max-w-xl text-[clamp(1.05rem,1.4vw,1.3rem)] leading-relaxed text-obsidian/65"
            initial={{ opacity: 0, y: 14 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, ease: LUX, delay: 0.8 }}
          >
            Chemist shops send Roman Urdu texts, Urdu voice notes over traffic and photos of handwritten lists. Ordexa reads each
            one against your own catalogue, asks when a name is unclear, and drafts the bill. A person approves it.
          </motion.p>
          <motion.div className="mt-10 flex flex-wrap gap-3" initial={{ opacity: 0, y: 14 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.9, ease: LUX, delay: 0.95 }}>
            <RollButton href={asset("app/")} primary>
              Open the console
            </RollButton>
            <RollButton href={DOWNLOAD}>Download for Windows</RollButton>
          </motion.div>
        </div>

        {/* framed figure: the 3D mark */}
        <motion.figure
          className="relative aspect-[4/5] overflow-hidden rounded-[28px] border hairline bg-raised"
          initial={{ opacity: 0, clipPath: "inset(12% 12% 12% 12% round 28px)" }}
          animate={ready ? { opacity: 1, clipPath: "inset(0% 0% 0% 0% round 28px)" } : {}}
          transition={{ duration: 1.3, ease: LUX, delay: 0.3 }}
        >
          <div className="absolute inset-0" style={{ backgroundImage: "linear-gradient(rgba(10,11,10,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(10,11,10,.05) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
          {can3d && <HeroScene scroll={scroll} active lite={lite} centered />}
          <figcaption className="mono pointer-events-none absolute inset-x-4 top-4 flex justify-between text-[10.5px] uppercase tracking-[0.14em] text-obsidian/55">
            <span>Fig. 01 — Ordexa mark</span>
            <span>Drag · tap to spin</span>
          </figcaption>
          <div className="mono pointer-events-none absolute inset-x-4 bottom-4 flex justify-between text-[10.5px] uppercase tracking-[0.14em] text-obsidian/55">
            <span>Text · Voice · Photo → Bill</span>
            <span>24.86°N 67.01°E</span>
          </div>
        </motion.figure>
      </div>

      {/* technical metadata strip */}
      <motion.dl
        className="mx-auto mt-14 grid max-w-[1600px] grid-cols-2 border-y hairline md:grid-cols-4"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ delay: 1.1 }}
      >
        {[
          ["Catalogue", "852 SKU", "matched by name, strength, pack"],
          ["Languages", "UR · RU · EN", "Urdu script, Roman Urdu, English"],
          ["Items read right", "80.6%", "voice notes, real street noise"],
          ["Human approval", "100%", "the AI never bills on its own"],
        ].map(([k, v, n], i) => (
          <div key={k} className={cn("px-4 py-5 md:px-6", i > 0 && "border-l hairline", i === 2 && "border-l-0 md:border-l")}>
            <dt className="mono text-[10.5px] uppercase tracking-[0.16em] text-obsidian/50">{k}</dt>
            <dd className="mt-2 text-[clamp(1.4rem,2.4vw,2.2rem)] font-medium tracking-[-0.03em]">{v}</dd>
            <dd className="mt-1 text-[12.5px] text-obsidian/55">{n}</dd>
          </div>
        ))}
      </motion.dl>
    </section>
  );
}

/* ------------------------------------------------------------------ manifesto */

const MANIFESTO =
  "Every evening, a distributor's order desk retypes hundreds of WhatsApp messages by hand. One look-alike name, Risek or Rovista, and the wrong box goes out. Ordexa reads every order, asks the shop when it isn't sure, and leaves the decision where it belongs: with a person.";

export function Manifesto() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 50%"] });
  const words = MANIFESTO.split(" ");
  return (
    <section data-status="MANIFESTO" className="border-t hairline px-5 py-24 md:px-10 md:py-36">
      <div className="mx-auto grid max-w-[1600px] gap-10 lg:grid-cols-[0.3fr_1fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Tag>02 — Manifesto</Tag>
        </div>
        <div>
          <div ref={ref} className="text-[clamp(1.8rem,3.8vw,3.6rem)] font-medium leading-[1.12] tracking-[-0.03em]">
            {words.map((w, i) => (
              <Word key={i} w={w} p={scrollYProgress} at={i / words.length} accent={["person.", "asks"].includes(w)} />
            ))}
          </div>
          <div className="mt-16 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Metric value={80.6} suffix="%" label="of items read right in voice notes with real street noise" foot="was 35.8% untuned · 34 orders" />
            <Metric value={16} suffix="/16" label="red-team attacks handled safely" foot="injection, fake prices, identity claims" />
            <Metric value={212} label="automated backend tests on every change" foot="CI on GitHub Actions" />
            <Metric value={852} label="medicines in the demo catalogue" foot="matched across Urdu and English" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Word({ w, p, at, accent }: { w: string; p: MotionValue<number>; at: number; accent: boolean }) {
  const opacity = useTransform(p, [at - 0.05, at + 0.02], [0.14, 1]);
  return (
    <motion.span style={{ opacity }} className={cn("mr-[0.24em] inline-block", accent && "font-serif italic text-emerald")}>
      {w}
    </motion.span>
  );
}

function Metric({ value, suffix = "", label, foot }: { value: number; suffix?: string; label: string; foot: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => (value % 1 ? v.toFixed(1) : Math.round(v).toString()) + suffix);
  useEffect(() => {
    if (inView) animate(mv, value, { duration: 1.6, ease: LUX });
  }, [inView, mv, value]);
  return (
    <div ref={ref} className="group rounded-[22px] border hairline bg-raised p-6 transition-colors duration-500 hover:border-emerald/40">
      <motion.div className="text-[clamp(2.4rem,3.6vw,3.4rem)] font-medium leading-none tracking-[-0.04em]">{text}</motion.div>
      <div className="mt-4 text-[14px] leading-snug text-obsidian/75">{label}</div>
      <div className="mono mt-4 text-[10.5px] uppercase tracking-[0.14em] text-obsidian/45">{foot}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ chapter runs (expanding columns) */

const CHAPTERS = [
  {
    n: "01",
    title: "Roman Urdu text",
    img: "shots/3-whatsapp-chats.png",
    copy: "“bhai 10 dabbe Augmentin 625 aur 5 patte Risek bhej do.” Typos, three languages, two scripts. Read into order lines against your own catalogue.",
    spec: [["Reader", "gpt-oss-120b · Groq"], ["Output", "strict JSON lines"], ["Typical read", "2–3 s"], ["Fallback", "built-in rule parser"]],
  },
  {
    n: "02",
    title: "Urdu voice note",
    img: "shots/1-voice-note-order.png",
    copy: "Recorded at the counter with a bus going past. Cleaned, transcribed with your brand names as hints, and matched across Urdu and English sound-alikes.",
    spec: [["Speech", "whisper-large-v3"], ["Clean-up", "high-pass + FFT denoise"], ["Street noise", "80.6% items (35.8% before)"], ["Silence", "never becomes an order"]],
  },
  {
    n: "03",
    title: "Handwritten photo",
    img: "shots/2-photo-order.png",
    copy: "A phone photo of a list from the shop's register. Read by a vision model and shown right beside the draft, so staff compare line by line.",
    spec: [["Vision", "qwen3.8-27b · Groq"], ["Shown", "picture next to the lines"], ["Unclear", "asked, not guessed"], ["Budget", "≤ 1,000 output tokens"]],
  },
  {
    n: "04",
    title: "Approve & bill",
    img: "shots/01-new-bill.png",
    copy: "One click posts the bill, takes stock from the earliest-expiry batch, updates the shop's ledger and sends the PDF back on WhatsApp.",
    spec: [["Approval", "100% by a person"], ["Stock", "earliest expiry first"], ["Ledger", "same click"], ["Red-team", "16 / 16 safe"]],
  },
];

export function Chapters() {
  const [active, setActive] = useState(0);
  return (
    <section data-status="CHAPTER RUNS" className="border-t hairline px-5 py-24 md:px-10 md:py-32">
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <Tag>03 — Chapter runs</Tag>
            <h2 className="mt-6 max-w-3xl text-[clamp(2.2rem,4.6vw,4.4rem)] font-medium leading-[1] tracking-[-0.045em]">
              Four ways an order arrives. <span className="font-serif italic text-emerald">One way it leaves.</span>
            </h2>
          </div>
          <p className="max-w-sm text-[15px] leading-relaxed text-obsidian/60">Hover a chapter to open it. Every screen is the real Ordexa app running the demo business.</p>
        </div>

        {/* desktop: expanding columns */}
        <div className="hidden h-[640px] gap-2 lg:flex">
          {CHAPTERS.map((c, i) => {
            const open = active === i;
            return (
              <motion.button
                key={c.n}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                aria-expanded={open}
                className={cn("relative overflow-hidden rounded-[24px] border hairline text-left", open ? "bg-raised" : "bg-bone-2 hover:bg-raised")}
                animate={{ flex: open ? 3.5 : 1 }}
                transition={{ duration: 0.8, ease: LUX }}
              >
                <div className="mono absolute left-6 top-6 text-[12px] tracking-[0.14em] text-obsidian/50">{c.n}</div>
                <motion.div
                  className="absolute bottom-6 left-6 origin-bottom-left whitespace-nowrap text-[22px] font-medium tracking-[-0.02em]"
                  animate={{ rotate: open ? 0 : -90, y: open ? 0 : -8, opacity: open ? 0 : 1 }}
                  transition={{ duration: 0.6, ease: LUX }}
                  style={{ x: open ? 0 : 28 }}
                >
                  {c.title}
                </motion.div>
                <motion.div className="absolute inset-0 grid grid-rows-[1fr_auto] p-6 pt-14" animate={{ opacity: open ? 1 : 0 }} transition={{ duration: 0.5, delay: open ? 0.25 : 0 }}>
                  <div className="overflow-hidden rounded-[16px] border hairline bg-bone">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={asset(c.img)} alt={`${c.title} in the Ordexa app`} className="h-full w-full object-cover object-left-top" />
                  </div>
                  <div className="mt-5 grid gap-6 xl:grid-cols-[1.2fr_1fr]">
                    <div>
                      <div className="text-[26px] font-medium tracking-[-0.03em]">{c.title}</div>
                      <p className="mt-2 text-[14.5px] leading-relaxed text-obsidian/65">{c.copy}</p>
                    </div>
                    <table className="mono w-full text-[11.5px] uppercase tracking-[0.08em]">
                      <tbody>
                        {c.spec.map(([k, v]) => (
                          <tr key={k} className="border-b hairline last:border-0">
                            <td className="py-1.5 pr-3 text-obsidian/45">{k}</td>
                            <td className="py-1.5 text-right text-obsidian/85">{v}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              </motion.button>
            );
          })}
        </div>

        {/* touch / narrow: stacked cards */}
        <div className="grid gap-3 lg:hidden">
          {CHAPTERS.map((c) => (
            <article key={c.n} className="overflow-hidden rounded-[22px] border hairline bg-raised">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(c.img)} alt={`${c.title} in the Ordexa app`} className="aspect-[16/10] w-full object-cover object-left-top" />
              <div className="p-5">
                <div className="mono text-[11px] tracking-[0.14em] text-obsidian/50">{c.n}</div>
                <div className="mt-1 text-[22px] font-medium tracking-[-0.02em]">{c.title}</div>
                <p className="mt-2 text-[14.5px] leading-relaxed text-obsidian/65">{c.copy}</p>
                <dl className="mono mt-4 grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] uppercase tracking-[0.08em]">
                  {c.spec.map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-obsidian/45">{k}</dt>
                      <dd className="text-right">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ closing call */

export function GetStarted() {
  return (
    <section data-status="GET STARTED" className="border-t hairline px-5 py-28 md:px-10 md:py-40">
      <div className="mx-auto max-w-[1600px]">
        <Tag>06 — Use it</Tag>
        <h2 className="mt-8 max-w-5xl text-[clamp(2.6rem,6.4vw,6.6rem)] font-medium leading-[0.95] tracking-[-0.05em]">
          <RevealWords text="Run the whole order desk" className="block" />
          <RevealWords text="on your own laptop." accent={["own"]} delay={0.2} className="block" />
        </h2>
        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-end">
          <div className="flex flex-wrap gap-3">
            <RollButton href={DOWNLOAD} primary>
              Download for Windows
            </RollButton>
            <RollButton href={asset("app/")}>Open the console</RollButton>
            <RollButton href={asset("specs/")}>Read the specs</RollButton>
          </div>
          <table className="mono w-full text-[12px] uppercase tracking-[0.1em]">
            <tbody>
              {[
                ["Installer", "Windows 10 / 11 · 64-bit · ~220 MB"],
                ["Inside", "app · database · server · AI reader"],
                ["Demo login", "demo · admin · judge-demo-2026"],
                ["First start", "under a minute"],
              ].map(([k, v]) => (
                <tr key={k} className="border-b hairline">
                  <td className="py-2.5 text-obsidian/45">{k}</td>
                  <td className="py-2.5 text-right normal-case tracking-normal text-obsidian/85">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
