"use client";

import { AnimatePresence, animate, LayoutGroup, motion, type MotionValue, useMotionValue, useScroll, useTransform } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";

import { asset, cn, EASE } from "@/lib";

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
      <div ref={ref} className="display mx-auto max-w-5xl text-[clamp(1.8rem,4.2vw,3.6rem)] font-semibold leading-[1.12]">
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
    <motion.span style={{ opacity, y }} className={cn("mr-[0.25em] inline-block", accent && "serif-i text-bottle")}>
      {w}
    </motion.span>
  );
}

/* ------------------------------------------------------------------ type an order, watch it become a bill */

type Product = { name: string; brand: string; price: number; form?: string };
// a slice of the demo business's real catalogue (names and demo prices from Ordexa's recorded runs)
const CATALOGUE: Product[] = [
  { name: "Augmentin 625mg Tablets", brand: "augmentin", price: 780, form: "625" },
  { name: "Augmentin BD 12s TAB", brand: "augmentin", price: 400, form: "bd" },
  { name: "RISEK SACHET 20MG", brand: "risek", price: 300, form: "sachet" },
  { name: "Risek 20mg Capsules", brand: "risek", price: 510, form: "capsule" },
  { name: "RISEK 40MG CAP", brand: "risek", price: 450, form: "40" },
  { name: "GAVISCON LIQD", brand: "gaviscon", price: 200 },
  { name: "Panadol Extra Tablets", brand: "panadol", price: 620, form: "extra" },
  { name: "Panadol 500mg Tablets", brand: "panadol", price: 450, form: "500" },
  { name: "Calpol Syrup 120ml", brand: "calpol", price: 145 },
  { name: "Flagyl 400mg Tablets", brand: "flagyl", price: 560, form: "400" },
  { name: "GLUCOPHAGE 500MG TAB", brand: "glucophage", price: 400 },
  { name: "CONCOR 5MG TAB", brand: "concor", price: 400, form: "5" },
  { name: "CONCOR 2.5MG TAB", brand: "concor", price: 400, form: "2.5" },
  { name: "LOPRIN 75MG TAB", brand: "loprin", price: 400 },
  { name: "Brufen 400mg Tablets", brand: "brufen", price: 300, form: "400" },
];
const NUMBERS: Record<string, number> = { ek: 1, do: 2, teen: 3, char: 4, chaar: 4, panch: 5, paanch: 5, chay: 6, chhe: 6, saat: 7, aath: 8, nau: 9, das: 10, bara: 12, barah: 12, pandrah: 15, bees: 20, tees: 30 };
const UNITS: Record<string, string> = { dabbe: "box", dabba: "box", dibbe: "box", box: "box", boxes: "box", patte: "strip", patta: "strip", strip: "strip", strips: "strip", botal: "bottle", botalain: "bottle", bottle: "bottle", bottles: "bottle", pack: "pack" };
const FILLER = new Set(["bhai", "bhej", "do", "dein", "de", "aur", "and", "bhi", "please", "jaldi", "kal", "tak", "ka", "ke", "ki", "sir", "ji", "mg", "chahiye", "salam", "assalam"]);

function sim(a: string, b: string): number {
  if (a === b) return 1;
  const m = a.length, n = b.length;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return 1 - d[m][n] / Math.max(m, n);
}

type Read = { qty: number; unit: string; heard: string; choices: Product[]; key: string };

/** a tiny in-browser reader, for the preview only: quantities, pack words and look-alike brands (the real AI is in /app) */
function readOrder(text: string): { lines: Read[]; ignored: string[] } {
  const lines: Read[] = [];
  const ignored: string[] = [];
  for (const seg of text.toLowerCase().split(/,|\baur\b|\band\b|\n|\+|;/)) {
    const toks = seg.match(/[a-z]+|\d+(?:\.\d+)?/g) ?? [];
    let qty = 0, unit = "", brand = "", heard = "", best = 0;
    const rest: string[] = [];
    for (const t of toks) {
      if (/^\d/.test(t) && !qty) qty = parseFloat(t);
      else if (NUMBERS[t] && !qty) qty = NUMBERS[t];
      else if (UNITS[t]) unit = UNITS[t];
      else {
        const s = Math.max(...CATALOGUE.map((p) => sim(t, p.brand)));
        if (s > best && s >= 0.7 && t.length >= 4) {
          best = s;
          brand = CATALOGUE.find((p) => sim(t, p.brand) === s)!.brand;
          heard = t;
        } else rest.push(t);
      }
    }
    if (!brand) {
      ignored.push(...toks.filter((t) => FILLER.has(t) || !/^\d/.test(t)));
      continue;
    }
    let choices = CATALOGUE.filter((p) => p.brand === brand);
    const hints = rest.concat(toks.filter((t) => /^\d/.test(t) && parseFloat(t) !== qty));
    const narrowed = choices.filter((p) => p.form && hints.some((h) => p.form === h || p.form!.startsWith(h) || sim(h, p.form!) > 0.8));
    if (narrowed.length) choices = narrowed;
    ignored.push(...rest.filter((t) => FILLER.has(t)));
    lines.push({ qty: qty || 1, unit: unit || "box", heard, choices, key: `${brand}-${lines.length}` });
  }
  return { lines, ignored: [...new Set(ignored)].slice(0, 8) };
}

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
    <section className="relative overflow-hidden border-y border-black/5 bg-paper-2 py-24 text-ink md:py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "none" }}
      />
      <div className="relative mx-auto max-w-6xl px-5 md:px-8">
        <Kicker tone="light">Go on, be the shop</Kicker>
        <h2 className="display max-w-3xl text-[clamp(2.3rem,5.4vw,4.4rem)] font-semibold leading-[1.02]">
          Type an order like a chemist would. <span className="serif-i text-bottle">Watch it become a bill.</span>
        </h2>
        <div className="mt-12 grid gap-6 lg:grid-cols-[1.05fr_1fr]">
          {/* the message */}
          <div className="rounded-[24px] border border-black/10 bg-white p-2 shadow-[0_1px_2px_rgba(20,20,19,.04),0_12px_32px_-16px_rgba(20,20,19,.18)]">
            <div className="flex items-center gap-2 px-4 pb-2 pt-3 text-[12px] text-ink/60">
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
                className="w-full resize-none rounded-2xl rounded-tr-sm border border-black/10 bg-wa-out p-4 text-[18px] leading-relaxed text-ink shadow-[0_1px_2px_rgba(20,20,19,.04),0_12px_32px_-16px_rgba(20,20,19,.18)] outline-none placeholder:text-ink/45"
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
            <div className="px-4 py-3 text-[12px] text-ink/60">
              {ignored.length > 0 && (
                <span>
                  Skipped as chat: <span className="text-ink/80">{ignored.join(", ")}</span> ·{" "}
                </span>
              )}
              Preview reader in your browser. The real AI also reads Urdu script, voice notes and photos.
            </div>
          </div>

          {/* the bill, assembling itself */}
          <div className="relative rounded-[24px] border border-black/10 bg-white p-5 text-ink shadow-[0_1px_2px_rgba(20,20,19,.04),0_12px_32px_-16px_rgba(20,20,19,.18)] md:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/75">Draft bill · live</div>
                <div className="display text-xl font-semibold">Madina Medical Store</div>
              </div>
              <span className={cn("rounded-full px-3 py-1 text-[11px] font-bold", !lines.length ? "bg-ink/10" : open ? "bg-amber-100 text-amber-800" : "bg-mint text-bottle")}>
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
                        className={cn("rounded-xl border border-black/10 p-3", c ? "bg-white" : "bg-amber-50")}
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
                                className="rounded-lg border border-black/10 bg-white px-2 py-1 text-[12px] font-medium shadow-[0_1px_2px_rgba(20,20,19,.04),0_12px_32px_-16px_rgba(20,20,19,.18)] transition active:translate-y-px"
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
                  <li className="grid h-[180px] place-items-center rounded-xl border border-dashed border-ink/25 text-center text-[14px] text-ink/70">
                    Lines appear here as you type
                  </li>
                )}
              </motion.ul>
            </LayoutGroup>
            <div className="mt-4 flex items-end justify-between border-t border-dashed border-ink/30 pt-4">
              <div>
                <div className="text-[11px] uppercase tracking-[0.18em] text-ink/75">Total</div>
                <Money value={total} />
              </div>
              <a
                href={asset(`app/${text ? `?text=${encodeURIComponent(text)}` : ""}`)}
                className="rounded-full border border-black/10 bg-bottle px-5 py-3 text-[14px] font-semibold text-white shadow-[0_1px_2px_rgba(20,20,19,.04),0_12px_32px_-16px_rgba(20,20,19,.18)] transition hover:-translate-y-0.5"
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
  return <motion.div className="display text-3xl font-semibold tabular-nums">{text}</motion.div>;
}
