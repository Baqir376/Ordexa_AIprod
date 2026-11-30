"use client";

import { AnimatePresence, motion, useInView, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { asset, cn } from "@/lib";

import { LUX, RevealWords, RollButton, Tag } from "./Shell";

/* ================================================================== /specs */

const SPECS = [
  {
    id: "desk",
    status: "ORDER DESK",
    title: "Order desk",
    img: "shots/3-whatsapp-chats.png",
    rows: [
      ["Channel", "WhatsApp Cloud API (Meta), per-distributor number"],
      ["Inputs", "Text · Urdu script · Roman Urdu · voice notes · photos"],
      ["Sign-up", "Shop code + one-time code, or staff approval"],
      ["Questions", "Asked in the chat; the shop replies with a number"],
      ["Simulator", "Same bot and AI, replies recorded instead of sent"],
    ],
  },
  {
    id: "ai",
    status: "AI READING",
    title: "AI reading",
    img: "shots/1-voice-note-order.png",
    rows: [
      ["Text", "gpt-oss-120b on Groq, strict JSON order lines"],
      ["Voice", "whisper-large-v3, cleaned audio, brand-name hints"],
      ["Photo", "qwen3.8-27b vision, picture shown beside the lines"],
      ["Matching", "Your catalogue: name, strength, pack, sound-alikes"],
      ["Fallback", "Built-in rule parser when the AI is busy or off"],
    ],
  },
  {
    id: "erp",
    status: "COUNTER & ERP",
    title: "Counter & ERP",
    img: "shots/01-new-bill.png",
    rows: [
      ["Billing", "Keyboard-first, works offline, per-PC bill series"],
      ["Stock", "Batches and expiry; earliest expiry first; never expired"],
      ["Money", "Customer and supplier ledgers, cheques, returns, expenses"],
      ["Reports", "Sales, profit, stock value, expiry, reorder"],
      ["People", "Staff accounts with a permission grid; daily backup"],
    ],
  },
  {
    id: "safety",
    status: "DATA & SAFETY",
    title: "Data & safety",
    img: "shots/2-photo-order.png",
    rows: [
      ["Approval", "A person approves every bill; flagged lines block it"],
      ["AI scope", "Proposes a draft only; no database access"],
      ["Prices", "From the ERP, never from the model"],
      ["Sent out", "Order text, audio and photos go to Groq for reading"],
      ["Red-team", "16 of 16 attack cases handled safely"],
    ],
  },
  {
    id: "deploy",
    status: "DEPLOYMENT",
    title: "Deployment",
    img: "shots/05-dashboard.png",
    rows: [
      ["Laptop edition", "One Windows installer: app, Postgres, server, AI"],
      ["Desktop", "Electron + React; local SQLite for offline billing"],
      ["Server", "FastAPI + PostgreSQL; workers for AI, chat, outbox"],
      ["Cloud", "Render + Neon blueprint in the repository"],
      ["Quality", "212 backend tests + desktop and web tests in CI"],
    ],
  },
];

export function Specs() {
  const [active, setActive] = useState(0);
  return (
    <main className="px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <div className="mx-auto max-w-[1600px]">
        <Tag>Specifications</Tag>
        <h1 className="mt-6 max-w-5xl text-[clamp(2.8rem,7vw,7.2rem)] font-medium leading-[0.92] tracking-[-0.055em]">
          <RevealWords text="The specification sheet." accent={["specification"]} />
        </h1>
        <div className="mt-16 grid gap-10 lg:grid-cols-[1.05fr_1fr]">
          {/* pinned gallery */}
          <div className="hidden lg:block">
            <div className="sticky top-28 aspect-[4/3] overflow-hidden rounded-[28px] border hairline bg-raised">
              <AnimatePresence mode="popLayout">
                <motion.img
                  key={SPECS[active].img}
                  src={asset(SPECS[active].img)}
                  alt={`${SPECS[active].title}, in the Ordexa app`}
                  className="absolute inset-0 h-full w-full object-cover object-left-top"
                  initial={{ opacity: 0, scale: 1.04, clipPath: "inset(0 0 100% 0)" }}
                  animate={{ opacity: 1, scale: 1, clipPath: "inset(0 0 0% 0)" }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: LUX }}
                />
              </AnimatePresence>
              <div className="mono absolute left-4 top-4 rounded-full bg-raised/85 px-3 py-1.5 text-[10.5px] uppercase tracking-[0.14em] backdrop-blur">
                Fig. 0{active + 1} — {SPECS[active].title}
              </div>
            </div>
          </div>
          {/* sticky editorial specs */}
          <div>
            {SPECS.map((s, i) => (
              <SpecBlock key={s.id} s={s} i={i} onActive={() => setActive(i)} />
            ))}
            <Savings />
          </div>
        </div>
      </div>
    </main>
  );
}

function SpecBlock({ s, i, onActive }: { s: (typeof SPECS)[number]; i: number; onActive: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  useEffect(() => {
    if (inView) onActive();
  }, [inView, onActive]);
  return (
    <section ref={ref} data-status={s.status} className="border-t hairline py-12 first:border-t-0 first:pt-0">
      <div className="mono text-[11px] uppercase tracking-[0.16em] text-obsidian/50">0{i + 1}</div>
      <h2 className="mt-2 text-[clamp(1.8rem,3vw,2.8rem)] font-medium tracking-[-0.035em]">{s.title}</h2>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset(s.img)} alt="" className="mt-6 aspect-[16/10] w-full rounded-[18px] border hairline object-cover object-left-top lg:hidden" />
      <table className="mt-6 w-full text-[14.5px]">
        <tbody>
          {s.rows.map(([k, v]) => (
            <tr key={k} className="border-b hairline last:border-0">
              <th scope="row" className="mono w-36 py-3 pr-4 text-left align-top text-[11px] font-normal uppercase tracking-[0.14em] text-obsidian/50">
                {k}
              </th>
              <td className="py-3 text-obsidian/85">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/** interactive estimate: what typing orders by hand costs a distributor, and what Ordexa gives back */
function Savings() {
  const [orders, setOrders] = useState(150);
  const [minutes, setMinutes] = useState(3);
  const [cost, setCost] = useState(450);
  const DAYS = 26;
  const REVIEW = 0.5; // minutes a person still spends checking and approving each order
  const hours = Math.max(0, (orders * (minutes - REVIEW) * DAYS) / 60);
  const rupees = hours * cost;
  const lines = orders * 4 * DAYS;
  return (
    <section data-status="ESTIMATE" className="mt-4 rounded-[28px] border hairline bg-raised p-6 md:p-8">
      <Tag>06 — Your numbers</Tag>
      <h2 className="mt-4 text-[clamp(1.6rem,2.6vw,2.4rem)] font-medium tracking-[-0.03em]">What retyping costs you</h2>
      <div className="mt-8 space-y-7">
        <Slider label="Orders a day" value={orders} min={20} max={800} step={10} onChange={setOrders} unit="" />
        <Slider label="Minutes to type one order" value={minutes} min={1} max={10} step={0.5} onChange={setMinutes} unit=" min" />
        <Slider label="Staff cost per hour" value={cost} min={200} max={1500} step={50} onChange={setCost} unit=" Rs" />
      </div>
      <div className="mt-10 grid gap-3 sm:grid-cols-3">
        <Out k="Hours back each month" v={Math.round(hours).toLocaleString("en-US")} />
        <Out k="Rupees back each month" v={`Rs ${Math.round(rupees).toLocaleString("en-US")}`} />
        <Out k="Lines not typed by hand" v={lines.toLocaleString("en-US")} />
      </div>
      <p className="mt-6 text-[12.5px] leading-relaxed text-obsidian/55">
        Estimate, not a promise: 26 working days, about 4 lines an order, and half a minute that a person still spends checking and
        approving each order. Real numbers come from the first pilot.
      </p>
    </section>
  );
}

function Slider({ label, value, min, max, step, onChange, unit }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; unit: string }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="block">
      <span className="flex items-baseline justify-between">
        <span className="text-[14.5px] text-obsidian/80">{label}</span>
        <span className="mono text-[15px] tabular-nums">
          {value}
          {unit}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full accent-emerald"
        style={{ background: `linear-gradient(90deg, #0e5a3a ${pct}%, rgba(10,11,10,.12) ${pct}%)` }}
      />
    </label>
  );
}

function Out({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-[18px] border hairline bg-bone p-4">
      <div className="mono text-[10.5px] uppercase tracking-[0.14em] text-obsidian/50">{k}</div>
      <motion.div key={v} initial={{ y: 6, opacity: 0.4 }} animate={{ y: 0, opacity: 1 }} className="mt-2 text-[clamp(1.3rem,2vw,1.8rem)] font-medium tracking-[-0.03em] tabular-nums">
        {v}
      </motion.div>
    </div>
  );
}

/* ================================================================== /about (archive) */

const TIMELINE = [
  { date: "20 Nov", title: "The ERP foundation", body: "Offline counter billing, stock with batches and expiry, ledgers and reports; the AI order desk and the WhatsApp sign-up bot, all in the first commit." },
  { date: "23 Nov", title: "Free-tier AI", body: "Groq reads text orders, photos of order lists and voice notes. One free container runs the API, webhook and workers." },
  { date: "24 Nov", title: "Guardrails and red-team", body: "Injection, fake prices, credit and identity claims: 16 of 16 live attacks handled safely. 50 scripted shop chats became 25 regression tests. Bills go back as PDFs on WhatsApp." },
  { date: "25 Nov", title: "Voice orders, measured", body: "Catalogue-aware recognition, noise clean-up, script repair and sound-alike matching, scored on a 102-clip benchmark." },
  { date: "29 Nov", title: "Real speech, real noise", body: "199 clips of real Pakistani speech (UrduSpeech) and real recorded street noise (MS-SNSD): items read right went from 35.8% to 80.6%." },
  { date: "30 Nov", title: "On the judges' laptops", body: "The laptop edition: one installer with its own database, server and AI. This website and the live console." },
  { date: "3 Dec", title: "Market readiness review", body: "Ordexa in front of the judges. Next: a 4-week pilot with real distributors and their shops' real voice notes." },
];

const PRINCIPLES = [
  ["Ask, never guess", "When two medicines are close, the shop is asked in the chat. A wrong box costs more than a question."],
  ["Prices come from the ERP", "Rates, stock and credit are ordinary code reading your records. The model never sets a price."],
  ["A person approves", "The AI drafts. Every bill is approved by someone with the right to approve it."],
  ["The counter keeps billing", "When the internet drops, every PC keeps billing on its own series, and syncs later."],
  ["Three languages, two scripts", "Urdu script, Roman Urdu and English, typed, spoken over traffic, or written by hand."],
];

const EVIDENCE = [
  ["Voice orders with real recorded street noise", "34 orders · 20 noise recordings", "80.6% items (35.8% untuned) · 70.6% whole orders (17.6%)"],
  ["Real Pakistani speech (UrduSpeech)", "199 clips · 79 speakers", "Word error 33.8% overall, 15% on Pakistani English"],
  ["Voice-order benchmark", "102 clips", "Transcripts 76.1% of items (was 60.2%)"],
  ["Voice notes with nobody talking", "22 notes", "19 recognised as no speech; none became an order"],
  ["Live red-team", "16 attack cases", "16 / 16 handled safely"],
  ["Scripted WhatsApp conversations", "50 shop chats", "Problems found became 25 regression tests"],
];

export function Archive() {
  const [at, setAt] = useState(4);
  return (
    <main className="pb-24 pt-28 md:pt-36">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <Tag>Archive · Provenance</Tag>
        <h1 className="mt-6 max-w-5xl text-[clamp(2.8rem,7vw,7.2rem)] font-medium leading-[0.92] tracking-[-0.055em]">
          <RevealWords text="How Ordexa was built, and measured." accent={["measured."]} />
        </h1>
      </div>

      {/* interactive timeline */}
      <section data-status="TIMELINE" className="mx-auto mt-16 max-w-[1600px] px-5 md:px-10">
        <div className="relative overflow-x-auto pb-2" data-lenis-prevent>
          <div className="relative flex min-w-[880px] justify-between">
            <div className="absolute inset-x-0 top-[11px] h-px bg-obsidian/15" />
            <motion.div className="absolute left-0 top-[11px] h-px bg-emerald" animate={{ width: `${(at / (TIMELINE.length - 1)) * 100}%` }} transition={{ duration: 0.8, ease: LUX }} />
            {TIMELINE.map((t, i) => (
              <button key={t.date} onClick={() => setAt(i)} onMouseEnter={() => setAt(i)} className="group relative flex min-h-12 flex-col items-center gap-3" aria-pressed={at === i}>
                <span className={cn("relative z-10 h-[23px] w-[23px] rounded-full border-2 transition-colors", i <= at ? "border-emerald bg-emerald" : "border-obsidian/25 bg-bone")}>
                  {at === i && <motion.span layoutId="pulse" className="absolute -inset-2 rounded-full border border-emerald/50" />}
                </span>
                <span className={cn("mono text-[11px] uppercase tracking-[0.14em]", at === i ? "text-obsidian" : "text-obsidian/50")}>{t.date}</span>
              </button>
            ))}
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={at} className="mt-10 grid gap-6 rounded-[28px] border hairline bg-raised p-6 md:grid-cols-[0.4fr_1fr] md:p-10" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.5, ease: LUX }}>
            <div>
              <div className="mono text-[11px] uppercase tracking-[0.16em] text-obsidian/50">
                {String(at + 1).padStart(2, "0")} / {String(TIMELINE.length).padStart(2, "0")} · {TIMELINE[at].date} 2026
              </div>
              <div className="mt-3 text-[clamp(1.6rem,2.6vw,2.4rem)] font-medium tracking-[-0.03em]">{TIMELINE[at].title}</div>
            </div>
            <p className="text-[clamp(1.05rem,1.4vw,1.25rem)] leading-relaxed text-obsidian/70">{TIMELINE[at].body}</p>
          </motion.div>
        </AnimatePresence>
      </section>

      <HorizontalRun />

      {/* data tables */}
      <section data-status="EVIDENCE" className="mx-auto mt-24 max-w-[1600px] px-5 md:px-10">
        <Tag>Evaluation evidence</Tag>
        <div className="mt-8 overflow-x-auto rounded-[24px] border hairline bg-raised" data-lenis-prevent>
          <table className="w-full min-w-[720px] text-left text-[14.5px]">
            <thead>
              <tr className="mono border-b hairline text-[10.5px] uppercase tracking-[0.14em] text-obsidian/50">
                <th className="px-6 py-4 font-normal">What we tested</th>
                <th className="px-6 py-4 font-normal">Cases</th>
                <th className="px-6 py-4 font-normal">Result</th>
              </tr>
            </thead>
            <tbody>
              {EVIDENCE.map(([a, b, c]) => (
                <tr key={a} className="border-b hairline transition-colors last:border-0 hover:bg-emerald/[0.04]">
                  <td className="px-6 py-4">{a}</td>
                  <td className="mono px-6 py-4 text-[12.5px] text-obsidian/70">{b}</td>
                  <td className="px-6 py-4 text-obsidian/85">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 max-w-3xl text-[13px] leading-relaxed text-obsidian/55">
          Honest scope: the spoken orders in the street-noise benchmark use synthetic voices over real noise; real voices were tested
          separately on public recordings. No distributor has piloted Ordexa yet. Measuring real shops&apos; voice notes is the first
          pilot goal.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <RollButton href={asset("app/")} primary>
            Open the console
          </RollButton>
          <RollButton href={asset("specs/")}>Read the specs</RollButton>
        </div>
      </section>
    </main>
  );
}

/** horizontal chapter run: the principles slide sideways as you scroll down */
function HorizontalRun() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-62%"]);
  return (
    <section ref={ref} data-status="PRINCIPLES" className="relative mt-24 h-[260svh]">
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
        <div className="mx-auto w-full max-w-[1600px] px-5 md:px-10">
          <Tag>Principles · chapter run</Tag>
        </div>
        <motion.div style={{ x }} className="mt-10 flex gap-4 px-5 md:px-10">
          {PRINCIPLES.map(([t, d], i) => (
            <article key={t} className="flex h-[min(56svh,460px)] w-[min(78vw,440px)] shrink-0 flex-col justify-between rounded-[28px] border hairline bg-raised p-8">
              <div className="mono text-[12px] tracking-[0.14em] text-obsidian/50">{String(i + 1).padStart(2, "0")}</div>
              <div>
                <div className="text-[clamp(1.8rem,2.8vw,2.6rem)] font-medium leading-[1.05] tracking-[-0.035em]">{t}</div>
                <p className="mt-4 text-[15px] leading-relaxed text-obsidian/65">{d}</p>
              </div>
            </article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
