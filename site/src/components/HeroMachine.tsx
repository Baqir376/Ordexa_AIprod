"use client";

import { AnimatePresence, animate, motion, useInView, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { cn, EASE } from "@/lib";

/*
 * The whole product in one loop, using the real Shifa order (bill W-000001 from the demo business):
 * message arrives -> Ordexa reads the medicine names -> lines appear on the draft -> one name is unclear, so the bot
 * asks the shop -> the shop answers "1" -> total -> a person presses Approve -> bill PDF goes back on WhatsApp.
 */
const MSG = "bhai 10 dabbe Augmentin 625 aur 5 patte Risek 20mg bhej do, 3 botal Gaviscon bhi";
const HITS = ["Augmentin 625", "Risek 20mg", "Gaviscon"];
const T = { type: 0.4, read: 2.9, lines: 3.5, ask: 5.6, reply: 7.6, resolve: 8.3, press: 9.6, stamp: 10.2, end: 14.5 };

type Step = keyof typeof T | "idle";

export function HeroMachine({ start }: { start: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const [step, setStep] = useState<Step>("idle");
  const [typed, setTyped] = useState(0);
  const [loop, setLoop] = useState(0);

  useEffect(() => {
    if (!start || !inView) return;
    setStep("idle");
    setTyped(0);
    const timers = (Object.keys(T) as (keyof typeof T)[]).map((k) =>
      setTimeout(() => (k === "end" ? setLoop((n) => n + 1) : setStep(k)), T[k] * 1000),
    );
    // typing at a human pace, with a pause after commas
    let i = 0;
    let typer: ReturnType<typeof setTimeout>;
    const tick = () => {
      i++;
      setTyped(i);
      if (i < MSG.length) typer = setTimeout(tick, MSG[i - 1] === "," ? 180 : 22 + ((i * 7) % 13));
    };
    const s = setTimeout(tick, T.type * 1000);
    return () => [...timers, s, typer].forEach(clearTimeout);
  }, [start, inView, loop]);

  const at = (k: keyof typeof T) => step !== "idle" && T[step] >= T[k];

  return (
    <div ref={ref} className="relative mx-auto aspect-[1/1.32] w-full max-w-[1040px] select-none sm:aspect-[1000/560]">
      {/* beam from the chat to the bill */}
      <Beam on={at("read")} key={`b${loop}`} />

      {/* ---------- WhatsApp phone ---------- */}
      <motion.div
        className="absolute left-0 top-0 w-[82%] overflow-hidden rounded-[28px] border border-black/10 bg-wa-chat shadow-[0_1px_2px_rgba(20,20,19,.04),0_12px_32px_-16px_rgba(20,20,19,.18)] sm:left-[3%] sm:w-[40%]"
        initial={{ opacity: 0, y: 40, rotateY: 14 }}
        animate={start ? { opacity: 1, y: 0, rotateY: 6 } : {}}
        transition={{ duration: 1.1, ease: EASE, delay: 0.2 }}
        style={{ transformPerspective: 1200 }}
      >
        <div className="flex items-center gap-2.5 border-b border-black/10 bg-wa-deep px-3.5 py-2.5 text-white">
          <div className="grid h-7 w-7 place-items-center rounded-full bg-white/90 text-[11px] font-bold text-wa-deep">SP</div>
          <div className="leading-tight">
            <div className="text-[12.5px] font-semibold">Shifa Pharmacy</div>
            <div className="text-[10px] text-white/70">{at("ask") && !at("reply") ? "Ordexa is typing…" : "shop 102 · online"}</div>
          </div>
        </div>
        <div
          className="flex h-[400px] flex-col justify-end gap-2 p-3 text-[12px] leading-snug md:h-[470px] md:text-[13px]"
          style={{ backgroundImage: "radial-gradient(rgba(22,21,20,.06) 1px, transparent 1px)", backgroundSize: "14px 14px" }}
        >
          <AnimatePresence mode="popLayout">
            {typed > 0 && (
              <Bubble key={`m${loop}`} side="out">
                <Highlighted text={MSG.slice(0, typed)} on={at("read")} />
                {typed < MSG.length && <span className="ml-0.5 inline-block h-3 w-[2px] translate-y-0.5 animate-blink bg-wa-deep" />}
              </Bubble>
            )}
            {at("ask") && (
              <Bubble key={`q${loop}`} side="in">
                <span className="font-bold text-wa-deep">Ordexa</span>
                <br />
                &apos;Risek 20mg&apos; mein se konsa chahiye? Number likh dein:
                <span className="mt-1 block font-mono text-[10.5px] text-ink/70">
                  1) RISEK SACHET 20MG
                  <br />
                  2) Risek 20mg Capsules
                  <br />
                  3) ROVISTA 20MG
                  <br />
                  4) RISEK 40MG CAP
                </span>
              </Bubble>
            )}
            {at("reply") && (
              <Bubble key={`r${loop}`} side="out">
                1
              </Bubble>
            )}
            {at("stamp") && (
              <Bubble key={`p${loop}`} side="in">
                <span className="flex items-center gap-2">
                  <span className="grid h-8 w-7 place-items-center rounded bg-rx text-[8px] font-bold text-white">PDF</span>
                  <span>
                    Bill W-000001.pdf
                    <span className="block text-[10px] text-ink/75">Rs 9,900 · 3 items</span>
                  </span>
                </span>
              </Bubble>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* ---------- Draft bill in Ordexa ---------- */}
      <motion.div
        className="absolute bottom-0 right-0 w-[88%] rounded-2xl border border-black/10 bg-white p-4 text-ink shadow-[0_1px_2px_rgba(20,20,19,.04),0_12px_32px_-16px_rgba(20,20,19,.18)] sm:bottom-auto sm:right-[3%] sm:top-[14%] sm:w-[47%] md:p-5"
        initial={{ opacity: 0, y: 60, rotateY: -12 }}
        animate={start ? { opacity: 1, y: 0, rotateY: -5 } : {}}
        transition={{ duration: 1.1, ease: EASE, delay: 0.35 }}
        style={{ transformPerspective: 1200 }}
      >
        <div className="mb-3 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-ink/75">Draft bill · AO-000001</div>
            <div className="text-[13px] font-semibold">Shifa Pharmacy</div>
          </div>
          <StatusPill step={step} at={at} />
        </div>
        <div className="space-y-1.5 font-mono text-[11px] md:text-[11.5px]">
          <Line show={at("lines")} delay={0} name="Augmentin 625mg Tablets" qty="10 box" amount="7,800" tag="matched 0.90" />
          <Line
            show={at("lines")}
            delay={0.25}
            name={at("resolve") ? "RISEK SACHET 20MG" : "Risek 20mg ?"}
            qty="5 strip"
            amount={at("resolve") ? "1,500" : "—"}
            tag={at("resolve") ? "shop chose 1" : "asking shop"}
            warn={!at("resolve")}
          />
          <Line show={at("lines")} delay={0.5} name="GAVISCON LIQD" qty="3 bottle" amount="600" tag="matched 0.89" />
        </div>
        <div className="mt-3 flex items-end justify-between border-t border-dashed border-ink/20 pt-3">
          <div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-ink/75">Total</div>
            <Total value={at("resolve") ? 9900 : at("lines") ? 8400 : 0} />
          </div>
          <motion.div
            aria-hidden
            className={cn(
              "relative overflow-hidden rounded-xl px-3.5 py-2 text-[12px] font-semibold text-white transition-colors",
              at("resolve") ? "bg-bottle" : "bg-ink/25",
            )}
            animate={at("press") && !at("stamp") ? { scale: [1, 0.92, 1] } : { scale: 1 }}
            transition={{ duration: 0.35 }}
          >
            Approve &amp; bill
            {at("press") && (
              <motion.span
                className="absolute inset-0 m-auto h-4 w-4 rounded-full bg-white/50"
                initial={{ scale: 0, opacity: 0.8 }}
                animate={{ scale: 12, opacity: 0 }}
                transition={{ duration: 0.7 }}
              />
            )}
          </motion.div>
        </div>
        <AnimatePresence>
          {at("stamp") && (
            <motion.div
              key={`s${loop}`}
              className="pointer-events-none absolute bottom-[74px] right-5 rounded-lg border-[3px] border-bottle bg-white/90 px-3 py-1 font-mono text-[13px] font-bold uppercase tracking-wider text-bottle"
              initial={{ scale: 2.4, opacity: 0, rotate: -18 }}
              animate={{ scale: 1, opacity: 1, rotate: -9 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 18 }}
            >
              Approved · W-000001
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* cursor that presses Approve: the human in the loop */}
      <motion.svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute z-10 h-6 w-6 drop-shadow-lg"
        initial={false}
        animate={
          at("resolve")
            ? { left: "88%", top: "71%", opacity: at("stamp") ? 0 : 1 }
            : { left: "70%", top: "90%", opacity: 0 }
        }
        transition={{ duration: 1.1, ease: EASE }}
      >
        <path d="M4 2l16 9-7 1.6L9.5 20z" fill="#ffffff" stroke="#161514" strokeWidth="1.4" strokeLinejoin="round" />
      </motion.svg>
    </div>
  );
}

function Bubble({ side, children }: { side: "in" | "out"; children: React.ReactNode }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
      className={cn(
        "max-w-[86%] rounded-xl px-2.5 py-1.5 shadow-sm",
        side === "out" ? "self-end rounded-tr-sm bg-wa-out text-ink" : "self-start rounded-tl-sm bg-white text-ink",
      )}
    >
      {children}
    </motion.div>
  );
}

/** the typed message, with the three medicine names lit up one after another when Ordexa reads it */
function Highlighted({ text, on }: { text: string; on: boolean }) {
  const parts: React.ReactNode[] = [];
  let rest = text;
  let k = 0;
  for (const [i, h] of HITS.entries()) {
    const at = rest.indexOf(h);
    if (at < 0) break;
    parts.push(rest.slice(0, at));
    parts.push(
      <span key={k++} className="relative">
        <motion.span
          className="absolute -inset-x-0.5 inset-y-0 -z-0 origin-left rounded bg-mint"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: on ? 1 : 0 }}
          transition={{ delay: on ? i * 0.18 : 0, duration: 0.35, ease: EASE }}
        />
        <span className={cn("relative transition-colors", on && "text-ink")} style={{ transitionDelay: `${i * 180 + 120}ms` }}>
          {h}
        </span>
      </span>,
    );
    rest = rest.slice(at + h.length);
  }
  parts.push(rest);
  return <>{parts}</>;
}

function Line(p: { show: boolean; delay: number; name: string; qty: string; amount: string; tag: string; warn?: boolean }) {
  return (
    <motion.div
      className={cn(
        "grid grid-cols-[1fr_auto] items-center gap-x-3 rounded-lg px-2 py-1.5 transition-colors duration-500",
        p.warn ? "bg-turmeric/35" : "bg-ink/[0.04]",
      )}
      initial={false}
      animate={p.show ? { opacity: 1, x: 0, filter: "blur(0px)" } : { opacity: 0, x: -24, filter: "blur(6px)" }}
      transition={{ delay: p.show ? p.delay : 0, duration: 0.5, ease: EASE }}
    >
      <span className="truncate font-sans font-medium">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={p.name} className="inline-block" initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }}>
            {p.name}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="text-right tabular-nums">{p.amount}</span>
      <span className="text-ink/75">{p.qty}</span>
      <span className={cn("text-right text-[9.5px] uppercase tracking-wider", p.warn ? "text-[#8a5a00]" : "text-bottle")}>{p.tag}</span>
    </motion.div>
  );
}

function Total({ value }: { value: number }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => `Rs ${Math.round(v).toLocaleString("en-US")}`);
  useEffect(() => {
    const c = animate(mv, value, { duration: 0.9, ease: EASE });
    return () => c.stop();
  }, [value, mv]);
  return <motion.div className="font-mono text-lg font-semibold tabular-nums md:text-xl">{text}</motion.div>;
}

function StatusPill({ step, at }: { step: Step; at: (k: keyof typeof T) => boolean }) {
  const [label, cls] = at("stamp")
    ? ["Billed", "bg-bottle text-white"]
    : at("resolve")
      ? ["Ready to approve", "bg-mint text-bottle"]
      : at("ask")
        ? ["Waiting for shop", "bg-turmeric/40 text-[#6a4500]"]
        : at("read")
          ? ["Reading…", "bg-ink/10 text-ink/70"]
          : ["New message", "bg-ink/10 text-ink/75"];
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={step === "idle" ? "idle" : label}
        className={cn("rounded-full px-2.5 py-1 text-[10px] font-semibold", cls)}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.25 }}
      >
        {label}
      </motion.span>
    </AnimatePresence>
  );
}

/** a curved beam from the message to the bill; three sparks travel along it while Ordexa reads */
function Beam({ on }: { on: boolean }) {
  const d = "M 400 330 C 470 330, 470 190, 535 170";
  return (
    <svg viewBox="0 0 1000 600" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 z-[5] hidden h-full w-full sm:block" aria-hidden>
      <defs>
        <linearGradient id="beam" x1="0" x2="1">
          <stop offset="0" stopColor="#0f5d3e" />
          <stop offset="1" stopColor="#0f5d3e" />
        </linearGradient>
      </defs>
      <motion.path
        d={d} fill="none" stroke="url(#beam)" strokeWidth="2.5" strokeDasharray="4 6"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={on ? { pathLength: 1, opacity: 0.8 } : {}}
        transition={{ duration: 0.8, ease: EASE }}
      />
      {on &&
        [0, 1, 2].map((i) => (
          <motion.circle
            key={i} r="5" fill="#0f5d3e" stroke="#ffffff" strokeWidth="2"
            style={{ offsetPath: `path("${d}")`, filter: "drop-shadow(0 0 6px currentColor)" }}
            initial={{ offsetDistance: "0%", opacity: 0 }}
            animate={{ offsetDistance: "100%", opacity: [0, 1, 1, 0] }}
            transition={{ delay: 0.2 + i * 0.22, duration: 0.9, ease: [0.5, 0, 0.3, 1] }}
          />
        ))}
    </svg>
  );
}
