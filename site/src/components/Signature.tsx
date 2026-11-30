"use client";

import { AnimatePresence, animate, LayoutGroup, motion, type MotionValue, useMotionValue, useScroll, useTransform } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";

import { asset, cn, EASE } from "@/lib";

import { CATALOGUE, type Read, readOrder } from "@/lib/reader";

import { Kicker } from "./Problem";
import { sfx } from "./Sound";

/* ------------------------------------------------------------------ the statement that lights up as you scroll */

const STATEMENT =
  "Every evening a distributor's staff retype hundreds of WhatsApp orders by hand. Ordexa reads them, asks the shop when a name is unclear, and leaves one click for a person: approve.";

export function ScrollWords() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 45%"] });
  const words = STATEMENT.split(" ");
  return (
    <section className="relative bg-paper px-5 py-28 md:px-8 md:py-40">
      <div ref={ref} className="display mx-auto max-w-5xl text-[clamp(1.9rem,4.6vw,4rem)] font-extrabold leading-[1.08]">
        {words.map((w, i) => (
          <Word key={i} w={w} p={scrollYProgress} at={i / words.length} accent={["Ordexa", "asks", "approve."].includes(w)} />
        ))}
      </div>
    </section>
  );
}

function Word({ w, p, at, accent }: { w: string; p: MotionValue<number>; at: number; accent: boolean }) {
  const opacity = useTransform(p, [at - 0.04, at + 0.02], [0.12, 1]);
  const y = useTransform(p, [at - 0.04, at + 0.02], [8, 0]);
  return (
    <motion.span style={{ opacity, y }} className={cn("mr-[0.25em] inline-block", accent && "serif-i font-normal text-bottle")}>
      {w}
    </motion.span>
  );
}

/* ------------------------------------------------------------------ type an order, watch it become a bill */

const EXAMPLES = [
  "bhai 10 dabbe augmentin 625 aur 5 patte risek, 3 botal gaviscon bhi",
  "das dabbe panadol extra aur paanch botal calpol bhej dein",
  "glucophage 30 box, concord 10 box aur loprin 7 box",
];

export function PlayMatcher() {
  const [text, setText] = useState("");
  const [focus, setFocus] = useState(false);
  const [ph, setPh] = useState(""); // the typewriter placeholder
  const [picks, setPicks] = useState<Record<string, number>>({});
  const { lines, ignored } = useMemo(() => readOrder(text), [text]);

  useEffect(() => {
    if (text || focus) return;
    let i = 0, ex = 0, del = false;
    const id = setInterval(() => {
      const full = EXAMPLES[ex];
      i += del ? -2 : 1;
      if (!del && i > full.length + 18) del = true;
      if (del && i <= 0) {
        del = false;
        ex = (ex + 1) % EXAMPLES.length;
      }
      setPh(full.slice(0, Math.max(0, Math.min(i, full.length))));
    }, 45);
    return () => clearInterval(id);
  }, [text, focus]);

  const chosen = (l: Read) => (l.choices.length === 1 ? l.choices[0] : picks[l.key] !== undefined ? l.choices[picks[l.key]] : null);
  const total = lines.reduce((a, l) => a + (chosen(l)?.price ?? 0) * l.qty, 0);
  const open = lines.filter((l) => !chosen(l)).length;

  return (
    <section data-status="PLAYGROUND" className="relative overflow-hidden border-t hairline bg-bone py-24 text-obsidian md:py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "none" }}
      />
      <div className="relative mx-auto max-w-[1600px] px-5 md:px-10">
        <span className="mono mb-6 block text-[11px] uppercase tracking-[0.16em] text-obsidian/60">[ 05 — Be the shop ]</span>
        <h2 className="max-w-4xl text-[clamp(2.2rem,4.6vw,4.4rem)] font-medium leading-[1] tracking-[-0.045em]">
          Type an order like a chemist would. <span className="font-serif italic text-emerald">Watch it become a bill.</span>
        </h2>
        <div className="mt-12 grid gap-6 lg:grid-cols-[1.05fr_1fr]">
          {/* the message */}
          <div className="rounded-[24px] border hairline bg-raised p-2">
            <div className="mono flex items-center gap-2 px-4 pb-2 pt-3 text-[10.5px] uppercase tracking-[0.14em] text-obsidian/55">
              <span className="h-2 w-2 rounded-full bg-wa" /> WhatsApp · to Demo Pharma Distributors
            </div>
            <div className="relative rounded-[22px] bg-wa-chat p-4 text-ink">
              <textarea
                value={text}
                onChange={(e) => {
                  setText(e.target.value.slice(0, 300));
                  setPicks({});
                }}
                onFocus={() => setFocus(true)}
                onBlur={() => setFocus(false)}
                rows={4}
                aria-label="Type an order as a chemist shop"
                placeholder={focus ? "e.g. 10 dabbe augmentin 625 aur 5 patte risek" : ph}
                className="w-full resize-none rounded-2xl rounded-tr-sm border border-emerald/20 bg-wa-out p-4 text-[18px] leading-relaxed text-ink outline-none placeholder:text-ink/45 focus:border-emerald/50"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {EXAMPLES.map((e, i) => (
                  <button
                    key={e}
                    onClick={() => {
                      setText(e);
                      setPicks({});
                      sfx("pop");
                    }}
                    className="rounded-full border border-ink/20 bg-white px-3 py-1.5 text-[12.5px] transition hover:border-ink"
                  >
                    Example {i + 1}
                  </button>
                ))}
              </div>
            </div>
            <div className="px-4 py-3 text-[12px] text-obsidian/60">
              {ignored.length > 0 && (
                <span>
                  Skipped as chat: <span className="text-obsidian/85">{ignored.join(", ")}</span> ·{" "}
                </span>
              )}
              Preview reader in your browser. The real AI also reads Urdu script, voice notes and photos.
            </div>
          </div>

          {/* the bill, assembling itself */}
          <div className="relative rounded-[24px] border hairline bg-raised p-5 text-obsidian md:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/75">Draft bill · live</div>
                <div className="text-xl font-medium tracking-[-0.02em]">Madina Medical Store</div>
              </div>
              <span className={cn("rounded-full px-3 py-1 text-[11px] font-bold", !lines.length ? "bg-ink/10" : open ? "bg-amber-100 text-amber-900" : "bg-mint text-bottle")}>
                {!lines.length ? "Waiting…" : open ? `${open} to ask the shop` : "Ready to approve"}
              </span>
            </div>
            <LayoutGroup>
              <motion.ul layout className="min-h-[180px] space-y-2">
                <AnimatePresence initial={false}>
                  {lines.map((l) => {
                    const c = chosen(l);
                    return (
                      <motion.li
                        key={l.key}
                        layout
                        initial={{ opacity: 0, x: -40, rotate: -4, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 40, scale: 0.9 }}
                        transition={{ type: "spring", stiffness: 380, damping: 28 }}
                        className={cn("rounded-xl border hairline p-3", c ? "bg-white" : "bg-amber-50")}
                      >
                        <div className="flex items-center gap-3">
                          <span className="grid h-10 min-w-10 place-items-center rounded-lg bg-ink px-2 font-mono text-[13px] font-bold text-paper">{l.qty}</span>
                          <div className="min-w-0 flex-1">
                            <div className="truncate font-bold">{c ? c.name : `Which ${l.heard}?`}</div>
                            <div className="text-[12px] text-ink/75">
                              {l.unit} · shop wrote “{l.heard}”
                            </div>
                          </div>
                          <span className="font-mono text-[14px] font-semibold tabular-nums">{c ? (c.price * l.qty).toLocaleString("en-US") : "—"}</span>
                        </div>
                        {!c && (
                          <div className="mt-2 flex flex-wrap gap-1.5 pl-[52px]">
                            {l.choices.map((o, k) => (
                              <button
                                key={o.name}
                                onClick={() => {
                                  setPicks({ ...picks, [l.key]: k });
                                  sfx("pop");
                                }}
                                className="rounded-lg border hairline bg-white px-2 py-1 text-[12px] font-medium  transition active:translate-y-px"
                              >
                                {k + 1}) {o.name}
                              </button>
                            ))}
                          </div>
                        )}
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
                {!lines.length && (
                  <li className="grid h-[180px] place-items-center rounded-xl border-2 border-dashed border-ink/25 text-center text-[14px] text-ink/70">
                    Lines appear here as you type
                  </li>
                )}
              </motion.ul>
            </LayoutGroup>
            <div className="mt-4 flex items-end justify-between border-t-2 border-dashed border-ink/30 pt-4">
              <div>
                <div className="text-[11px] uppercase tracking-[0.18em] text-ink/75">Total</div>
                <Money value={total} />
              </div>
              <a
                href={asset(`app/${text ? `?text=${encodeURIComponent(text)}` : ""}`)}
                className="rounded-full border hairline bg-obsidian px-5 py-3 text-[14px] font-medium text-bone hover:bg-emerald  transition hover:-translate-y-0.5"
              >
                Read it with the real AI →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Money({ value }: { value: number }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => `Rs ${Math.round(v).toLocaleString("en-US")}`);
  useEffect(() => {
    const c = animate(mv, value, { duration: 0.6, ease: EASE });
    return () => c.stop();
  }, [value, mv]);
  return <motion.div className="text-3xl font-medium tracking-[-0.03em] tabular-nums">{text}</motion.div>;
}
