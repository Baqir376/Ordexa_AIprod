"use client";

import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { cn, EASE } from "@/lib";

import { sfx } from "../Sound";
import { billTotal, type Line, type Result } from "./api";
import { PillBurst } from "./PillBurst";

const urdu = (s: string) => /[؀-ۿ]/.test(s);

/** the draft bill; the answers (picks) live in the workspace so the match map can set them too */
export function Bill({ r, onNew, picks, setPicks, onApproved }: {
  r: Result;
  onNew: () => void;
  picks: Record<number, number>;
  setPicks: (p: Record<number, number>) => void;
  onApproved?: (total: number) => void;
}) {
  const [approved, setApproved] = useState(false);
  const [burst, setBurst] = useState<{ at: { x: number; y: number } | null; n: number }>({ at: null, n: 0 });
  const btn = useRef<HTMLButtonElement>(null);

  const { total, open } = billTotal(r.lines, picks);

  const approve = () => {
    const b = btn.current?.getBoundingClientRect();
    setApproved(true);
    onApproved?.(total);
    sfx("stamp");
    setBurst({ at: b ? { x: b.left + b.width / 2, y: b.top } : null, n: burst.n + 1 });
  };

  if (!r.lines.length)
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
        <div className="text-lg font-semibold">No medicines in this message</div>
        <p className="max-w-xs text-[14px] text-ink/75">
          Ordexa found no order lines, so it would not draft a bill. A question or a greeting goes to your team instead.
        </p>
        {r.warnings.map((w) => (
          <p key={w} className="text-[13px] text-ink/75">⚑ {w}</p>
        ))}
        <button onClick={onNew} className="mt-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-paper">Send another order</button>
      </div>
    );

  return (
    <div className="relative flex h-full flex-col p-4 md:p-6">
      <PillBurst at={burst.at} fire={burst.n} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink/75">Draft bill · {r.model.replace("groq:", "") || "rules"}</div>
          <div className="text-lg font-semibold">{r.shop}</div>
        </div>
        <span className={cn("rounded-full px-3 py-1 text-[11px] font-semibold", approved ? "bg-bottle text-white" : open ? "bg-turmeric/35 text-[#7a5300]" : "bg-bottle/15 text-bottle")}>
          {approved ? "Billed" : open ? `${open} to answer` : "Ready to approve"}
        </span>
      </div>
      <div className="space-y-2">
        {r.lines.map((l, i) => (
          <LineRow
            key={i}
            i={i}
            l={l}
            pick={picks[i]}
            onPick={(k) => {
              if (approved) return;
              sfx("pop");
              setPicks({ ...picks, [i]: k });
            }}
          />
        ))}
      </div>
      {r.warnings.length > 0 && (
        <div className="mt-3 space-y-1">
          {r.warnings.map((w) => (
            <div key={w} className="text-[12.5px] text-ink/75">
              ⚑ <span className={cn(urdu(w) && "font-urdu")}>{w}</span>
            </div>
          ))}
        </div>
      )}
      <div className="mt-auto pt-5">
        <div className="flex items-end justify-between border-t border-dashed border-ink/20 pt-4">
          <div>
            <div className="text-[10.5px] uppercase tracking-[0.18em] text-ink/75">Total</div>
            <Money value={total} />
          </div>
          {approved ? (
            <button onClick={onNew} className="rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-paper transition hover:bg-ink-3">
              New order →
            </button>
          ) : (
            <motion.button
              ref={btn}
              data-cursor={open ? undefined : "Approve"}
              disabled={open > 0}
              onClick={approve}
              whileTap={{ scale: 0.94 }}
              className={cn("rounded-xl px-5 py-3 text-sm font-semibold text-white transition-colors", open > 0 ? "cursor-not-allowed bg-ink/25" : "bg-bottle hover:bg-[#5757f0]")}
            >
              {open > 0 ? "Answer the questions first" : "Approve & bill"}
            </motion.button>
          )}
        </div>
        {approved && (
          <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-3 text-[13px] text-ink/75">
            In the app this posts the bill, takes stock from the earliest-expiry batch, updates the shop&apos;s ledger and sends the PDF back on WhatsApp.
          </motion.p>
        )}
      </div>
      <AnimatePresence>
        {approved && (
          <motion.div
            className="pointer-events-none absolute right-6 top-20 rounded-lg border-[3px] border-rx bg-white/85 px-3 py-1 font-mono font-black uppercase tracking-wider text-rx"
            initial={{ scale: 2.6, opacity: 0, rotate: -22 }}
            animate={{ scale: 1, opacity: 1, rotate: -8 }}
            transition={{ type: "spring", stiffness: 520, damping: 17 }}
          >
            Approved
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LineRow({ i, l, pick, onPick }: { i: number; l: Line; pick?: number; onPick: (k: number) => void }) {
  const chosen = l.ambiguous ? (pick !== undefined ? l.options[pick] : null) : l.product ? { name: l.product, price: l.price } : null;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20, filter: "blur(6px)" }}
      animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
      transition={{ delay: 0.1 + i * 0.12, duration: 0.5, ease: EASE }}
      className={cn("rounded-xl p-3 transition-colors duration-500", chosen ? "bg-white/60 shadow-[inset_0_1px_0_#fff]" : "bg-turmeric/35")}
    >
      <div className="flex items-center gap-3">
        <span className="w-14 shrink-0 font-mono text-[13px] tabular-nums text-ink/75">
          {l.qty} {l.unit}
        </span>
        <div className="min-w-0 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={chosen?.name ?? "?"} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} className="font-semibold leading-snug sm:truncate">
              {chosen?.name ?? (l.options.length ? "Which one?" : "Not in the catalogue")}
            </motion.div>
          </AnimatePresence>
          <div className="text-[12px] text-ink/75">
            shop wrote <span className={cn("text-ink/75", urdu(l.heard) && "font-urdu")}>“{l.heard}”</span>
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
              data-cursor="Pick"
              className={cn("rounded-lg border px-2.5 py-1.5 text-left text-[12px] transition-colors", pick === k ? "border-bottle bg-bottle text-white" : "border-ink/15 bg-paper hover:border-ink/40")}
            >
              <span className="mr-1 font-mono opacity-60">{k + 1})</span>
              {o.name}
              {o.price != null && <span className="ml-1.5 font-mono opacity-60">Rs {o.price}</span>}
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
