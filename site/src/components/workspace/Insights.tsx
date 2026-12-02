"use client";

import { animate, motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect, useMemo, useState } from "react";

import type { Result } from "./api";

/* ------------------------------------------------------------------ session stats: tilting glass tiles */

export type Session = { kind: string; lines: number; questions: number; approved: boolean; total: number }[];

export function Stats({ session }: { session: Session }) {
  const read = session.length;
  const lines = session.reduce((a, s) => a + s.lines, 0);
  const asked = session.reduce((a, s) => a + s.questions, 0);
  const billed = session.filter((s) => s.approved);
  const value = billed.reduce((a, s) => a + s.total, 0);
  const kinds = ["text", "voice", "photo"].map((k) => session.filter((s) => s.kind === k).length);
  return (
    <div className="grid h-full grid-cols-2 gap-4">
      <Tile label="Orders read" value={read} accent="#0e5a3a" bars={session.map((s) => s.lines)} note={read ? `${kinds[0]} text · ${kinds[1]} voice · ${kinds[2]} photo` : "send one to start"} />
      <Tile label="Lines matched" value={lines} accent="#a9cbea" bars={session.map((s) => s.lines)} note="to your own catalogue" />
      <Tile label="Asked, not guessed" value={asked} accent="#f1b21a" bars={session.map((s) => s.questions)} note="look-alikes sent to the shop" />
      <Tile label="Approved by you" value={billed.length} accent="#e2402b" bars={session.map((s) => (s.approved ? 1 : 0))} note={value ? `Rs ${value.toLocaleString("en-US")} billed` : "nothing billed without you"} />
    </div>
  );
}

/** a glass tile that tilts toward the pointer, with a border glow that follows it, and a count that rolls up */
function Tile({ label, value, accent, bars, note }: { label: string; value: number; accent: string; bars: number[]; note: string }) {
  const rx = useSpring(0, { stiffness: 220, damping: 18 });
  const ry = useSpring(0, { stiffness: 220, damping: 18 });
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const glow = useMotionTemplate`radial-gradient(220px circle at ${gx}% ${gy}%, ${accent}, transparent 60%)`;
  const shown = useMotionValue(0);
  const text = useTransform(shown, (v) => Math.round(v).toString());
  useEffect(() => {
    const c = animate(shown, value, { duration: 0.8, ease: [0.22, 1, 0.36, 1] });
    return () => c.stop();
  }, [value, shown]);
  const max = Math.max(1, ...bars);
  return (
    <motion.div
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 800 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        gx.set(x * 100);
        gy.set(y * 100);
        ry.set((x - 0.5) * 14);
        rx.set(-(y - 0.5) * 14);
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
      className="group relative rounded-[24px] p-[1.5px]"
    >
      <motion.div className="absolute inset-0 rounded-[24px] opacity-40 transition-opacity duration-300 group-hover:opacity-100" style={{ background: glow }} />
      <div className="relative flex h-full min-h-[152px] flex-col rounded-[23px] bg-white/65 p-4 shadow-[0_16px_40px_-20px_rgba(22,21,20,.4),inset_0_1px_0_#fff] backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-semibold text-ink/75">{label}</span>
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: accent }} />
        </div>
        <motion.div className="mt-2 font-[family-name:var(--font-bricolage)] text-[44px] font-extrabold leading-none tracking-tight">{text}</motion.div>
        <div className="mt-auto flex h-8 items-end gap-[3px] pt-2">
          {(bars.length ? bars.slice(-14) : [0, 0, 0, 0, 0, 0]).map((b, i) => (
            <motion.span
              key={i}
              className="flex-1 rounded-sm"
              style={{ background: accent }}
              initial={{ height: 0 }}
              animate={{ height: `${Math.max(8, (b / max) * 100)}%`, opacity: b ? 1 : 0.25 }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
            />
          ))}
        </div>
        <div className="mt-2 truncate text-[11.5px] text-ink/70">{note}</div>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ the match map */

/**
 * What the shop said (left) wired to the catalogue products Ordexa considered (right). Thicker, brighter wires are
 * stronger matches; dashed, pulsing wires are look-alikes waiting for an answer. Hover a phrase to trace its wires;
 * click a product to answer the question right here.
 */
export function MatchMap({ r, picks, setPicks }: { r: Result | null; picks: Record<number, number>; setPicks: (p: Record<number, number>) => void }) {
  const [hover, setHover] = useState<number | null>(null);
  const graph = useMemo(() => {
    if (!r) return null;
    const prods: string[] = [];
    const edges: { from: number; to: number; score: number; opt: number }[] = [];
    r.lines.forEach((l, i) => {
      const opts = l.options.length ? l.options : l.product ? [{ name: l.product, score: l.score ?? 1, price: l.price }] : [];
      opts.forEach((o, k) => {
        let j = prods.indexOf(o.name);
        if (j < 0) j = prods.push(o.name) - 1;
        edges.push({ from: i, to: j, score: o.score ?? 0.5, opt: k });
      });
    });
    return { prods, edges };
  }, [r]);

  if (!r || !graph)
    return (
      <div className="grid h-full min-h-[300px] place-items-center p-8 text-center">
        <div>
          <svg width="160" height="80" viewBox="0 0 160 80" className="mx-auto opacity-40">
            <circle cx="20" cy="20" r="6" fill="#161514" />
            <circle cx="20" cy="60" r="6" fill="#161514" />
            <circle cx="140" cy="15" r="6" fill="#0e5a3a" />
            <circle cx="140" cy="40" r="6" fill="#0e5a3a" />
            <circle cx="140" cy="65" r="6" fill="#0e5a3a" />
            <path d="M26 20 C 80 20, 80 15, 134 15 M26 20 C 80 20, 80 40, 134 40 M26 60 C 80 60, 80 65, 134 65" stroke="#161514" strokeWidth="2" fill="none" strokeDasharray="4 5" />
          </svg>
          <div className="mt-3 text-[15px] font-semibold">The match map draws itself here</div>
          <div className="mt-1 text-[13px] text-ink/70">Every phrase the shop wrote, wired to the products Ordexa weighed up.</div>
        </div>
      </div>
    );

  const W = 640;
  const rowL = 64, rowR = 44;
  const H = Math.max(r.lines.length * rowL, graph.prods.length * rowR) + 40;
  const ly = (i: number) => 20 + (H - 40) * ((i + 0.5) / r.lines.length);
  const ry = (j: number) => 20 + (H - 40) * ((j + 0.5) / graph.prods.length);
  const urdu = (s: string) => /[؀-ۿ]/.test(s);

  return (
    <div className="relative overflow-x-auto p-4 md:p-6">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[520px]" role="img" aria-label="How each phrase was matched to catalogue products">
        {graph.edges.map((e, k) => {
          const line = r.lines[e.from];
          const picked = picks[e.from];
          const optName = (line.options.length ? line.options : [{ name: line.product }])[e.opt]?.name;
          const isChosen = line.ambiguous ? picked === e.opt : optName === line.product;
          const waiting = line.ambiguous && picked === undefined;
          const dim = hover !== null && hover !== e.from;
          const x1 = 190, y1 = ly(e.from), x2 = W - 230, y2 = ry(e.to);
          const d = `M${x1} ${y1} C ${x1 + 110} ${y1}, ${x2 - 110} ${y2}, ${x2} ${y2}`;
          return (
            <motion.path
              key={k}
              d={d}
              fill="none"
              stroke={waiting ? "#f1b21a" : isChosen ? "#0e5a3a" : "#161514"}
              strokeWidth={1.5 + e.score * 5}
              strokeLinecap="round"
              strokeDasharray={waiting ? "6 8" : undefined}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: dim ? 0.08 : isChosen || waiting ? 0.9 : 0.15, strokeDashoffset: waiting ? [0, -28] : 0 }}
              transition={{
                pathLength: { duration: 0.9, delay: 0.1 + k * 0.06, ease: [0.22, 1, 0.36, 1] },
                opacity: { duration: 0.3 },
                strokeDashoffset: waiting ? { duration: 1.2, repeat: Infinity, ease: "linear" } : { duration: 0 },
              }}
            />
          );
        })}
        {r.lines.map((l, i) => (
          <g key={i} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} style={{ cursor: "default" }}>
            <motion.rect
              x={8} y={ly(i) - 22} width={182} height={44} rx={12}
              fill={l.ambiguous && picks[i] === undefined ? "#fbe3a6" : "#ffffff"}
              stroke="#161514" strokeWidth={2}
              initial={{ x: -30, opacity: 0 }} animate={{ x: 8, opacity: 1 }} transition={{ delay: i * 0.08 }}
            />
            <text x={22} y={ly(i) - 3} fontSize="13" fontWeight="700" fill="#161514" style={urdu(l.heard) ? { fontFamily: "var(--font-nastaliq)" } : undefined}>
              {l.heard.length > 20 ? l.heard.slice(0, 19) + "…" : l.heard}
            </text>
            <text x={22} y={ly(i) + 14} fontSize="11" fill="#4a453d">
              {l.qty} {l.unit ?? ""}{l.readAs ? ` · read as ${l.readAs}` : ""}
            </text>
          </g>
        ))}
        {graph.prods.map((p, j) => {
          const owners = graph.edges.filter((e) => e.to === j);
          const chosen = owners.some((e) => (r.lines[e.from].ambiguous ? picks[e.from] === e.opt : p === r.lines[e.from].product));
          const clickable = owners.find((e) => r.lines[e.from].ambiguous);
          const best = Math.max(...owners.map((e) => e.score));
          return (
            <g
              key={p}
              onClick={() => clickable && setPicks({ ...picks, [clickable.from]: clickable.opt })}
              style={{ cursor: clickable ? "pointer" : "default" }}
              data-cursor={clickable ? "Pick" : undefined}
            >
              <motion.rect
                x={W - 226} y={ry(j) - 17} width={218} height={34} rx={17}
                fill={chosen ? "#0e5a3a" : "#ffffff"} stroke="#161514" strokeWidth={2}
                initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + j * 0.05 }}
                whileHover={clickable ? { scale: 1.04 } : undefined}
                style={{ transformOrigin: `${W - 117}px ${ry(j)}px` }}
              />
              <text x={W - 212} y={ry(j) + 4.5} fontSize="12" fontWeight="600" fill={chosen ? "#f3eee3" : "#161514"} pointerEvents="none">
                {p.length > 24 ? p.slice(0, 23) + "…" : p}
              </text>
              <text x={W - 18} y={ry(j) + 4.5} fontSize="10.5" textAnchor="end" fill={chosen ? "#cde6d3" : "#4a453d"} fontFamily="var(--font-geist-mono)" pointerEvents="none">
                {best.toFixed(2)}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-ink/75">
        <span className="flex items-center gap-1.5"><span className="h-1 w-6 rounded bg-bottle" /> matched</span>
        <span className="flex items-center gap-1.5"><span className="h-1 w-6 rounded border-t-2 border-dashed border-turmeric" /> asking the shop</span>
        <span className="flex items-center gap-1.5"><span className="h-1 w-6 rounded bg-ink/20" /> considered</span>
        <span>· thicker wire = stronger match · click a product to answer</span>
      </div>
    </div>
  );
}

