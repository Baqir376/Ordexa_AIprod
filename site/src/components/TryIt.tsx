"use client";

import { AnimatePresence, animate, LayoutGroup, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";

import demo from "@/data/demo.json";
import { asset, cn, EASE } from "@/lib";

import { Kicker, Reveal } from "./Problem";

type Sample = (typeof demo)[number];
type Line = Sample["lines"][number];

const ICON: Record<string, string> = { text: "Aa", photo: "▣", voice: "◉" };
const STEPS: Record<string, string[]> = {
  text: ["Message received from the shop", "AI reads the order lines (gpt-oss-120b)", "Matching against 852 medicines", "Checking stock, price and credit"],
  photo: ["Photo received from the shop", "Vision model reads the handwriting", "Matching against 852 medicines", "Checking stock, price and credit"],
  voice: ["Voice note received", "Cleaning street noise", "Speech to text (whisper-large-v3)", "AI reads the order lines", "Matching sound-alikes across Urdu and English"],
};

export function TryIt() {
  const [id, setId] = useState(demo[0].id);
  const sample = demo.find((s) => s.id === id)!;
  return (
    <section id="try" className="relative overflow-hidden py-24 md:py-36">
      <div
        className="pointer-events-none absolute left-1/2 top-40 h-[600px] w-[900px] -translate-x-1/2 rounded-full opacity-40 blur-[120px]"
        style={{ background: "radial-gradient(closest-side, rgba(37,211,102,.25), transparent)" }}
      />
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <Kicker>Try it</Kicker>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <h2 className="max-w-3xl text-balance text-[clamp(2rem,5vw,4rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
              Send an order. Be the shop.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-sm text-[15px] leading-relaxed text-paper/55">
              The judges&apos; five sample inputs and what Ordexa really produced for each of them. Pick one, answer the
              bot&apos;s question, approve the bill.
            </p>
          </Reveal>
        </div>

        <LayoutGroup>
          <div className="mt-10 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
            {demo.map((s) => (
              <button
                key={s.id}
                onClick={() => setId(s.id)}
                className={cn(
                  "relative shrink-0 rounded-full px-4 py-2.5 text-sm font-medium transition-colors",
                  id === s.id ? "text-ink" : "text-paper/65 hover:text-paper",
                )}
              >
                {id === s.id && (
                  <motion.span layoutId="tab" className="absolute inset-0 rounded-full bg-paper" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
                )}
                <span className="relative flex items-center gap-2">
                  <span className="font-mono text-[11px] opacity-60">{ICON[s.kind]}</span>
                  {s.label}
                </span>
              </button>
            ))}
          </div>
        </LayoutGroup>

        <Console key={id} s={sample} />
        <p className="mt-5 text-[13px] text-paper/40">
          These are Ordexa&apos;s real outputs on these exact files, recorded on the demo business on 30 November 2026
          (prices are placeholders). Download the app to run them live.
        </p>
      </div>
    </section>
  );
}

function Console({ s }: { s: Sample }) {
  const steps = STEPS[s.kind];
  const [phase, setPhase] = useState(0); // 0..steps.length = loading; > = results
  const [picks, setPicks] = useState<Record<number, number>>({});
  const [approved, setApproved] = useState(false);

  useEffect(() => {
    const timers = steps.map((_, i) => setTimeout(() => setPhase(i + 1), 450 + i * 620));
    return () => timers.forEach(clearTimeout);
  }, [steps]);

  const done = phase >= steps.length;
  const resolved = s.lines.map((l, i) => (l.ambiguous ? (picks[i] !== undefined ? l.options[picks[i]] : null) : { name: l.product, price: l.price }));
  const open = resolved.filter((r) => !r).length;
  const total = resolved.reduce((a, r, i) => a + (r?.price ?? 0) * s.lines[i].qty, 0);

  return (
    <div className="mt-6 grid gap-4 rounded-[28px] border border-white/10 bg-ink-2/80 p-3 backdrop-blur md:p-4 lg:grid-cols-[0.9fr_1.25fr] [&>*]:min-w-0">
      {/* ---- the shop's message ---- */}
      <div className="flex flex-col gap-3 rounded-[22px] bg-[#0b141a] p-4">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold">{s.shop}</div>
          <div className="font-mono text-[11px] text-paper/40">{s.number}</div>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 26 }}
          className="max-w-full self-end rounded-2xl rounded-tr-sm bg-[#005c4b] p-3 text-[15px]"
        >
          {s.kind === "text" && <span className={cn(s.id === "urdu" && "urdu block text-[17px]")}>{s.text}</span>}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {s.kind === "photo" && <img src={asset(s.file!)} alt="Handwritten order list" className="max-h-72 rounded-lg" />}
          {s.kind === "voice" && <Player src={asset(s.file!)} />}
        </motion.div>
        {s.transcript && done && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-white/10 bg-ink-3/60 p-3"
          >
            <div className="mb-1 font-mono text-[10.5px] uppercase tracking-[0.18em] text-paper/40">What Ordexa heard</div>
            <TypeOut text={s.transcript} urdu={/[؀-ۿ]/.test(s.transcript)} />
          </motion.div>
        )}
        <AnimatePresence>
          {done &&
            s.questions.map((q, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.3 }}
                className="max-w-[92%] self-start whitespace-pre-line rounded-2xl rounded-tl-sm bg-[#202c33] p-3 text-[13px] leading-relaxed"
              >
                <span className="font-medium text-green">Ordexa asked the shop</span>
                {"\n"}
                {q}
              </motion.div>
            ))}
        </AnimatePresence>
      </div>

      {/* ---- Ordexa's draft ---- */}
      <div className="relative min-h-[420px] rounded-[22px] bg-paper p-4 text-ink md:p-6">
        <AnimatePresence mode="wait">
          {!done ? (
            <motion.ol key="load" className="flex h-full flex-col justify-center gap-4 py-6" exit={{ opacity: 0, filter: "blur(6px)" }}>
              {steps.map((label, i) => (
                <motion.li
                  key={label}
                  className="flex items-center gap-3 text-[15px]"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: i <= phase ? 1 : 0.25, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                >
                  <span
                    className={cn(
                      "grid h-6 w-6 place-items-center rounded-full border-2 text-[11px] transition-colors",
                      i < phase ? "border-teal bg-teal text-white" : i === phase ? "border-ink" : "border-ink/20",
                    )}
                  >
                    {i < phase ? "✓" : i === phase ? <span className="h-2 w-2 animate-ping rounded-full bg-ink" /> : ""}
                  </span>
                  <span className={cn(i === phase && "font-medium")}>{label}</span>
                </motion.li>
              ))}
            </motion.ol>
          ) : (
            <motion.div key="draft" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink/45">Draft bill · read by {s.model.replace("groq:", "")}</div>
                  <div className="text-lg font-semibold">{s.shop}</div>
                </div>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-[11px] font-semibold",
                    approved ? "bg-teal text-white" : open ? "bg-marigold/35 text-[#7a5300]" : "bg-indigo/15 text-indigo",
                  )}
                >
                  {approved ? "Billed" : open ? `${open} to answer` : "Ready to approve"}
                </span>
              </div>
              <div className="space-y-2">
                {s.lines.map((l, i) => (
                  <LineRow key={i} i={i} l={l} pick={picks[i]} onPick={(k) => !approved && setPicks({ ...picks, [i]: k })} />
                ))}
              </div>
              {s.warnings.length > 0 && (
                <div className="mt-3 space-y-1">
                  {s.warnings.map((w) => (
                    <div key={w} className="text-[12.5px] text-ink/55">
                      ⚑ <span className={cn(/[؀-ۿ]/.test(w) && "font-urdu")}>{w}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-5 flex items-end justify-between border-t border-dashed border-ink/20 pt-4">
                <div>
                  <div className="text-[10.5px] uppercase tracking-[0.18em] text-ink/45">Total</div>
                  <Money value={total} />
                </div>
                <motion.button
                  disabled={open > 0 || approved}
                  onClick={() => setApproved(true)}
                  whileTap={{ scale: 0.94 }}
                  className={cn(
                    "rounded-xl px-5 py-3 text-sm font-semibold text-white transition-colors",
                    open > 0 ? "cursor-not-allowed bg-ink/25" : approved ? "bg-teal" : "bg-indigo hover:bg-[#5757f0]",
                  )}
                >
                  {approved ? "Bill sent ✓" : open > 0 ? "Answer the questions first" : "Approve & bill"}
                </motion.button>
              </div>
              <AnimatePresence>
                {approved && (
                  <motion.div
                    className="pointer-events-none absolute right-4 top-4 rounded-lg border-[3px] sm:bottom-24 sm:right-6 sm:top-auto border-teal bg-paper/80 px-3 py-1 font-mono font-bold uppercase tracking-wider text-teal"
                    initial={{ scale: 2.4, opacity: 0, rotate: -20 }}
                    animate={{ scale: 1, opacity: 1, rotate: -8 }}
                    transition={{ type: "spring", stiffness: 500, damping: 18 }}
                  >
                    Approved
                  </motion.div>
                )}
              </AnimatePresence>
              {approved && (
                <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-3 text-[13px] text-ink/60">
                  In the app this posts the bill, takes stock from the earliest-expiry batch, updates {s.shop}&apos;s ledger
                  and sends the bill PDF back on WhatsApp.
                </motion.p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function LineRow({ i, l, pick, onPick }: { i: number; l: Line; pick?: number; onPick: (k: number) => void }) {
  const chosen = l.ambiguous ? (pick !== undefined ? l.options[pick] : null) : { name: l.product!, price: l.price };
  const heardUrdu = /[؀-ۿ]/.test(l.heard);
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20, filter: "blur(6px)" }}
      animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
      transition={{ delay: 0.1 + i * 0.12, duration: 0.5, ease: EASE }}
      className={cn("rounded-xl p-3 transition-colors duration-500", chosen ? "bg-ink/[0.045]" : "bg-marigold/25")}
    >
      <div className="flex items-center gap-3">
        <span className="w-14 shrink-0 font-mono text-[13px] tabular-nums text-ink/60">
          {l.qty} {l.unit}
        </span>
        <div className="min-w-0 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={chosen?.name ?? "?"} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} className="font-semibold leading-snug sm:truncate">
              {chosen?.name ?? "Which one?"}
            </motion.div>
          </AnimatePresence>
          <div className="text-[12px] text-ink/50">
            shop wrote <span className={cn("text-ink/75", heardUrdu && "font-urdu")}>“{l.heard}”</span>
            {l.readAs && <> · read as <span className="text-ink/75">{l.readAs}</span></>}
            {l.score && !l.ambiguous && <> · match {l.score.toFixed(2)}</>}
          </div>
        </div>
        <span className="font-mono text-[13px] tabular-nums">{chosen?.price ? (chosen.price * l.qty).toLocaleString("en-US") : "—"}</span>
      </div>
      {l.ambiguous && (
        <div className="mt-2.5 flex flex-wrap gap-1.5 pl-[68px]">
          {l.options.map((o, k) => (
            <motion.button
              key={o.name}
              onClick={() => onPick(k)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              className={cn(
                "rounded-lg border px-2.5 py-1.5 text-left text-[12px] transition-colors",
                pick === k ? "border-teal bg-teal text-white" : "border-ink/15 bg-paper hover:border-ink/40",
              )}
            >
              <span className="mr-1 font-mono opacity-60">{k + 1})</span>
              {o.name}
              {o.price && <span className="ml-1.5 font-mono opacity-60">Rs {o.price}</span>}
            </motion.button>
          ))}
        </div>
      )}
    </motion.div>
  );
}

function Money({ value }: { value: number }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => `Rs ${Math.round(v).toLocaleString("en-US")}`);
  useEffect(() => {
    const c = animate(mv, value, { duration: 0.8, ease: EASE });
    return () => c.stop();
  }, [value, mv]);
  return <motion.div className="font-mono text-2xl font-semibold tabular-nums">{text}</motion.div>;
}

function TypeOut({ text, urdu }: { text: string; urdu: boolean }) {
  const words = useMemo(() => text.split(" "), [text]);
  return (
    <div className={cn("text-[15px]", urdu && "urdu text-[17px]")}>
      {words.map((w, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, filter: "blur(6px)" }}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          transition={{ delay: i * 0.07, duration: 0.3 }}
        >
          {w}{" "}
        </motion.span>
      ))}
    </div>
  );
}

/** the real voice note: play it and watch the bars fill */
function Player({ src }: { src: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [p, setP] = useState(0);
  return (
    <div className="flex w-[270px] max-w-full items-center gap-3">
      <button
        onClick={() => (playing ? audio.current?.pause() : audio.current?.play())}
        className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-green text-ink transition active:scale-90"
        aria-label={playing ? "Pause voice note" : "Play voice note"}
      >
        {playing ? "❚❚" : "▶"}
      </button>
      <div className="flex h-9 flex-1 items-center gap-[2px]">
        {Array.from({ length: 36 }, (_, i) => (
          <span
            key={i}
            className={cn("w-[3px] rounded-full transition-colors", i / 36 < p ? "bg-white" : "bg-white/35")}
            style={{ height: `${22 + ((i * 53) % 74)}%` }}
          />
        ))}
      </div>
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setP(0);
        }}
        onTimeUpdate={(e) => setP(e.currentTarget.currentTime / (e.currentTarget.duration || 1))}
      />
    </div>
  );
}
