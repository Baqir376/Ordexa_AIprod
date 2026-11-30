"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { asset, cn, EASE } from "@/lib";

import { Floaters } from "./Floaters";
import { Kicker } from "./Problem";

const STEPS = [
  {
    n: "01",
    title: "Orders arrive on WhatsApp, as they do today.",
    body: "Shops change nothing. Texts, voice notes and photos land in one order desk, each tied to the shop that sent it. New numbers sign up with a shop code and staff approval.",
  },
  {
    n: "02",
    title: "Ordexa hears, reads and matches.",
    body: "Voice notes are cleaned and transcribed, photos are read, and every name is matched to your own catalogue, including sound-alikes across Urdu and English. This is a real street-noise voice note.",
  },
  {
    n: "03",
    title: "Unclear? It asks the shop. It never guesses.",
    body: "Two strengths of Concor, two products that sound like “lowprint”: the bot asks in the chat, the shop replies with a number, and the line resolves itself.",
  },
  {
    n: "04",
    title: "A person approves. Bill, stock and ledger move together.",
    body: "One click posts the bill, takes the stock from the earliest-expiry batch, updates the shop's ledger and sends the PDF back on WhatsApp.",
  },
];

export function HowItWorks() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 60%", "end 70%"] });
  const beam = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  // the picture on the right follows the scroll position itself: four equal bands, one per step
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(Math.min(STEPS.length - 1, Math.max(0, Math.floor(v * STEPS.length)))));

  return (
    <section id="how" ref={ref} className="relative isolate border-t-2 border-ink bg-paper-2 text-ink">
      <Floaters set="cool" className="-z-10" />
      <div className="mx-auto max-w-7xl px-5 pt-24 md:px-8 md:pt-32">
        <Kicker tone="light">How it works</Kicker>
        <h2 className="display max-w-3xl text-balance text-[clamp(2.3rem,5.4vw,4.4rem)] font-extrabold leading-[0.95]">
          From a noisy voice note <span className="serif-i font-normal text-bottle">to an approved bill.</span>
        </h2>
      </div>
      <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-24 md:px-8 lg:grid-cols-[1fr_1.1fr] lg:pb-40">
        <div className="relative min-w-0 pl-10 md:pl-14">
          {/* tracing beam */}
          <div className="absolute bottom-0 left-3 top-0 w-px bg-ink/10 md:left-5">
            <motion.div className="absolute inset-x-0 top-0 h-full origin-top bg-gradient-to-b from-wa via-turmeric to-bottle" style={{ scaleY: beam }} />
          </div>
          {STEPS.map((s, i) => (
            <StepBlock key={s.n} i={i} step={s} active={active === i} />
          ))}
        </div>
        <div className="hidden lg:block">
          <div className="sticky top-[14vh] h-[72vh]">
            <Stage active={active} />
          </div>
        </div>
      </div>
    </section>
  );
}

function StepBlock({ i, step, active }: { i: number; step: (typeof STEPS)[number]; active: boolean }) {
  return (
    <div className="relative flex flex-col justify-center py-14 lg:min-h-[78vh]">
      <motion.span
        className={cn(
          "absolute -left-[30px] grid h-5 w-5 place-items-center rounded-full border-2 transition-colors duration-500 md:-left-[46px]",
          active ? "border-ink bg-turmeric" : "border-ink/20 bg-paper",
        )}
        animate={{ scale: active ? 1.15 : 1 }}
      />
      <div className={cn("font-mono text-sm transition-colors duration-500", active ? "text-ink" : "text-ink/75")}>{step.n}</div>
      <h3
        className={cn(
          "mt-2 max-w-md text-balance text-2xl font-semibold leading-tight tracking-tight transition-colors duration-500 md:text-[2rem]",
          active ? "text-ink" : "text-ink/75",
        )}
      >
        {step.title}
      </h3>
      <p className={cn("mt-4 max-w-md text-[16.5px] leading-relaxed transition-colors duration-500", active ? "text-ink/70" : "text-ink/70")}>
        {step.body}
      </p>
      <div className="mt-8 min-w-0 lg:hidden">
        <div className="h-[420px]">
          <Stage active={i} />
        </div>
      </div>
    </div>
  );
}

function Stage({ active }: { active: number }) {
  return (
    <div className="relative h-full overflow-hidden rounded-[28px] border-2 border-ink bg-ink p-6 text-paper shadow-[8px_8px_0_0_#0e5a3a] md:p-8">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.05) 1px, transparent 1px)", backgroundSize: "18px 18px" }}
      />
      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          className="relative flex h-full flex-col justify-center lg:origin-center lg:scale-[1.12]"
          initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -30, filter: "blur(10px)" }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          {[<Arrive key={0} />, <Read key={1} />, <Ask key={2} />, <Approve key={3} />][active]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

const item = (i: number) => ({
  initial: { opacity: 0, x: -20 },
  animate: { opacity: 1, x: 0 },
  transition: { delay: 0.15 + i * 0.12, duration: 0.5, ease: EASE },
});

function Arrive() {
  const rows = [
    ["Madina Medical Store", "bhai 10 dabbe Augmentin 625 aur 5 patte…", "text", "2"],
    ["City Care Pharmacy", "Voice note · 0:07", "voice", "1"],
    ["Al-Rehman Chemist", "Photo · handwritten list", "photo", "1"],
    ["Shifa Pharmacy", "السلام علیکم، دس ڈبے پیناڈول ایکسٹرا…", "urdu", "3"],
  ];
  return (
    <div>
      <div className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-paper/80">WhatsApp orders · today</div>
      <div className="space-y-2.5">
        {rows.map(([shop, text, kind, n], i) => (
          <motion.div key={shop} {...item(i)} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-ink-2 p-3.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-bottle text-xs font-bold">{shop.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold">{shop}</div>
              <div className={cn("truncate text-[13px] text-paper/80", kind === "urdu" && "urdu text-right text-[13px] leading-[2]")}>{text}</div>
            </div>
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-wa px-1.5 text-[11px] font-bold text-ink">{n}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function Read() {
  const map = [
    ["glue ko phage", "GLUCOPHAGE 500MG TAB", "0.78", "30 box", true],
    ["concord", "CONCOR … which strength?", "0.83", "10 box", false],
    ["lowprint", "LOPRIN 75MG TAB ?", "0.74", "7 box", false],
  ] as const;
  return (
    <div>
      <div className="flex items-center gap-3 rounded-2xl bg-wa-out text-ink p-3">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-wa text-ink">▶</span>
        <Wave />
        <span className="font-mono text-[11px] text-white/60">street noise</span>
      </div>
      <motion.div {...item(1)} className="mt-4 rounded-2xl border border-white/10 bg-ink-2 p-4">
        <div className="mb-1 font-mono text-[11px] uppercase tracking-[0.18em] text-paper/80">Ordexa heard</div>
        <div className="text-[17px]">“glue ko phage 30 box, concord 10 box aur lowprint 7 box chahie”</div>
      </motion.div>
      <div className="mt-4 space-y-2">
        {map.map(([heard, prod, score, qty, ok], i) => (
          <motion.div key={heard} {...item(i + 2)} className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1.4fr)] items-center gap-2 text-[13px] md:gap-3 md:text-[13.5px]">
            <span className="truncate rounded-lg bg-turmeric/15 px-2.5 py-1.5 font-mono text-turmeric">{heard}</span>
            <motion.span
              className="text-paper/80"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.6 + i * 0.12, duration: 0.4 }}
            >
              ⟶
            </motion.span>
            <span className={cn("flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5", ok ? "bg-wa/15" : "bg-white/5")}>
              <span className="truncate font-medium">{prod}</span>
              <span className="font-mono text-[11px] text-paper/80">{score}</span>
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function Wave() {
  return (
    <span className="flex h-8 flex-1 items-center gap-[3px]">
      {Array.from({ length: 34 }, (_, i) => (
        <motion.span
          key={i}
          className="w-[3px] rounded-full bg-white/70"
          initial={{ height: "15%" }}
          animate={{ height: ["15%", `${30 + ((i * 41) % 65)}%`, "20%"] }}
          transition={{ duration: 1.1, repeat: 2, repeatType: "mirror", delay: i * 0.02 }}
        />
      ))}
    </span>
  );
}

function Ask() {
  const [picked, setPicked] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setPicked(true), 1700);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="mx-auto w-full max-w-sm overflow-hidden rounded-[24px] border border-white/10 bg-wa-chat">
      <div className="bg-wa-deep px-4 py-2.5 text-sm font-semibold">City Care Pharmacy</div>
      <div className="flex flex-col gap-2 p-3 text-[13px]">
        <motion.div {...item(0)} className="self-start rounded-xl rounded-tl-sm bg-white text-ink px-3 py-2">
          <span className="font-medium text-wa">Ordexa</span>
          <br />
          &apos;concord (conc)&apos; mein se konsa chahiye? Number likh dein:
          <span className="mt-1 block font-mono text-[12px] text-white/75">
            1) CONCOR 2.5MG TAB
            <br />
            2) CONCOR 5MG TAB
          </span>
        </motion.div>
        <AnimatePresence>
          {picked && (
            <motion.div
              className="self-end rounded-xl rounded-tr-sm bg-wa-out text-ink px-3 py-2"
              initial={{ opacity: 0, y: 12, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
            >
              2
            </motion.div>
          )}
        </AnimatePresence>
        <motion.div
          className="mt-2 flex items-center justify-between rounded-xl bg-paper px-3 py-2.5 text-ink"
          animate={picked ? { backgroundColor: "#d9f7e5" } : {}}
          transition={{ delay: 0.5 }}
        >
          <span className="font-mono text-[12px]">{picked ? "CONCOR 5MG TAB · 10 box" : "concord · 10 box"}</span>
          <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase", picked ? "bg-bottle text-white" : "bg-turmeric/40 text-[#7a5300]")}>
            {picked ? "resolved" : "asking"}
          </span>
        </motion.div>
      </div>
    </div>
  );
}

function Approve() {
  const chips = [
    ["Bill", "W-000001 · Rs 9,900"],
    ["Stock", "Augmentin −10 · batch AU2402 (earliest expiry)"],
    ["Ledger", "Shifa Pharmacy +Rs 9,900"],
    ["WhatsApp", "Bill W-000001.pdf sent"],
  ];
  return (
    <div className="relative">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset("shots/04-order-detail.png")} alt="Order detail screen in Ordexa" className="rounded-xl border border-white/10 opacity-90" />
      <div className="absolute -bottom-2 left-4 right-4 space-y-2">
        {chips.map(([k, v], i) => (
          <motion.div
            key={k}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.3 + i * 0.18, type: "spring", stiffness: 300, damping: 24 }}
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-ink-2/90 px-3.5 py-2.5 text-[13px] backdrop-blur-md"
          >
            <span className="w-20 font-mono text-[11px] uppercase tracking-wider text-turmeric">{k}</span>
            <span>{v}</span>
            <span className="ml-auto text-wa">✓</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
