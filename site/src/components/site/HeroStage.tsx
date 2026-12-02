"use client";

import { AnimatePresence, motion, useSpring, useTransform } from "motion/react";
import { useEffect, useState } from "react";

import { asset, cn } from "@/lib";

const LUX = [0.22, 1, 0.36, 1] as const;
const STEP_MS = 5200;

/* one order's journey, told four ways: the phone, the app and the bill move together */
const STEPS = [
  {
    tab: "Text order",
    src: "app-shots/app-ready-focus.webp",
    note: "A Roman Urdu text, read line by line against your own catalogue",
  },
  {
    tab: "Voice note",
    src: "app-shots/app-voice-order-focus.webp",
    note: "A 7-second Urdu voice note over traffic, heard and matched",
  },
  {
    tab: "Photo list",
    src: "app-shots/app-photo-order-focus.webp",
    note: "A photo of a handwritten list, read into five order lines",
  },
  {
    tab: "Approved",
    src: "app-shots/app-approved-focus.webp",
    note: "One click: the bill posts and goes back to the shop on WhatsApp",
  },
];

const BILL = [
  { n: "Augmentin 625mg", q: "10 box", v: 7800 },
  { n: "Risek Sachet 20mg", q: "5 strip", v: 1500, ask: true },
  { n: "Gaviscon Liquid", q: "3 bottle", v: 600 },
];

export function HeroStage() {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const mx = useSpring(0, { stiffness: 90, damping: 18 });
  const my = useSpring(0, { stiffness: 90, damping: 18 });
  const rotY = useTransform(mx, (v) => -11 + v * 10);
  const rotX = useTransform(my, (v) => 6 - v * 8);
  // each layer slides by its depth, so the scene opens up as you move
  const px = (d: number) => useTransform(mx, (v) => v * d); // eslint-disable-line react-hooks/rules-of-hooks
  const py = (d: number) => useTransform(my, (v) => v * d); // eslint-disable-line react-hooks/rules-of-hooks
  const phoneX = px(-26),
    phoneY = py(-18),
    billX = px(30),
    billY = py(22),
    chipX = px(44),
    chipY = py(30);

  useEffect(() => {
    if (hold) return;
    const t = setTimeout(() => setI((n) => (n + 1) % STEPS.length), STEP_MS);
    return () => clearTimeout(t);
  }, [i, hold]);

  return (
    <div
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerEnter={() => setHold(true)}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
        setHold(false);
      }}
    >
      <div className="relative aspect-[1/0.86] w-full select-none [perspective:1800px]">
        {/* backdrop: an emerald slab and a drafting grid, offset like a print plate */}
        <div
          className="absolute inset-[0%_0%_4%_8%]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(10,11,10,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(10,11,10,.06) 1px,transparent 1px)",
            backgroundSize: "32px 32px",
            maskImage:
              "radial-gradient(ellipse at 60% 45%, #000 30%, transparent 72%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at 60% 45%, #000 30%, transparent 72%)",
          }}
        />

        {/* the app window, tilted in space */}
        <motion.div
          className="absolute left-[14%] top-[8%] w-[84%] [transform-style:preserve-3d]"
          style={{ rotateY: rotY, rotateX: rotX }}
        >
          <div className="overflow-hidden rounded-[12px] border border-white/40 bg-white shadow-[0_60px_90px_-40px_rgba(5,30,20,.75),0_20px_40px_-20px_rgba(5,30,20,.45)]">
            <div className="flex h-[22px] items-center justify-between bg-[#f6f6f8] px-2.5 text-[9.5px] text-obsidian/60 md:h-7 md:text-[11px]">
              <span className="flex items-center gap-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset("brand/app-icon.svg")}
                  alt=""
                  className="h-3 w-3 md:h-3.5 md:w-3.5"
                />
                Ordexa ERP
              </span>
              <span className="tracking-[.3em] opacity-60" aria-hidden>
                — ▢ ✕
              </span>
            </div>
            <div className="relative aspect-[1296/900]">
              {STEPS.map((s, n) => (
                // eslint-disable-next-line @next/next/no-img-element
                <motion.img
                  key={s.src}
                  src={asset(s.src)}
                  alt={`Ordexa Windows app: ${s.tab}`}
                  className="absolute inset-0 h-full w-full object-cover object-top"
                  initial={false}
                  animate={{
                    opacity: n === i ? 1 : 0,
                    filter: n === i ? "blur(0px)" : "blur(6px)",
                  }}
                  transition={{ duration: 0.9, ease: LUX }}
                  draggable={false}
                />
              ))}
              {/* glass glare that follows the tilt */}
              <motion.div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: useTransform(
                    mx,
                    (v) =>
                      `linear-gradient(${110 + v * 40}deg, rgba(255,255,255,0) 30%, rgba(255,255,255,.22) 48%, rgba(255,255,255,0) 62%)`,
                  ),
                }}
              />
            </div>
          </div>
        </motion.div>

        {/* the pulse: phone → app → bill */}
        <svg
          viewBox="0 0 100 86"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden
        >
          <path
            id="pulsePath"
            d="M18 58 C 30 40, 46 34, 58 42 S 80 66, 84 70"
            fill="none"
            stroke="#b08d57"
            strokeWidth="0.7"
            strokeDasharray="0 1.6"
            strokeLinecap="round"
          />
          <circle r="1.1" fill="#b08d57">
            <animateMotion
              dur="2.6s"
              repeatCount="indefinite"
              keyPoints="0;1"
              keyTimes="0;1"
              calcMode="spline"
              keySplines=".6 0 .4 1"
            >
              <mpath href="#pulsePath" />
            </animateMotion>
          </circle>
        </svg>

        {/* the shop's phone */}
        <motion.div
          className="absolute bottom-[4%] left-[1%] w-[27%] min-w-[118px]"
          style={{ x: phoneX, y: phoneY }}
        >
          <motion.div
            animate={{ y: [0, -7, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="rotate-[-7deg]"
          >
            <Phone i={i} />
          </motion.div>
        </motion.div>

        {/* the draft bill */}
        <motion.div
          className="absolute bottom-[4%] right-[2%] w-[36%] min-w-[150px]"
          style={{ x: billX, y: billY }}
        >
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{
              duration: 7,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1,
            }}
            className="rotate-[4deg]"
          >
            <Bill i={i} />
          </motion.div>
        </motion.div>

        {/* floating chips */}
        <motion.div
          className="absolute left-[30%] top-[2%]"
          style={{ x: chipX, y: chipY }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.5, ease: LUX }}
              className="mono flex items-center gap-2 rounded-full border border-obsidian/10 bg-bone/95 px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] text-obsidian shadow-[0_12px_30px_-14px_rgba(10,11,10,.5)] backdrop-blur md:text-[11px]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald" />
              {
                [
                  "Read in 4.4 s · gpt-oss-120b",
                  "Heard over traffic · 0:07",
                  "5 lines read from a photo",
                  "Approved by a person",
                ][i]
              }
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* a handwritten aside */}
        <div
          className="pointer-events-none absolute -top-[3%] right-[22%] hidden rotate-[-4deg] items-end gap-1 text-[clamp(1rem,1.5vw,1.35rem)] text-obsidian/70 md:flex"
          style={{ fontFamily: "var(--font-instrument)", fontStyle: "italic" }}
        >
          the real Windows app
          <svg
            viewBox="0 0 60 40"
            className="h-8 w-12 translate-y-5"
            aria-hidden
          >
            <path
              d="M4 6 C 24 4, 44 14, 50 34 M42 28 l8 6 l2 -10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* chapter tabs */}
      <div
        className="mt-5 flex flex-wrap items-center gap-2"
        role="tablist"
        aria-label="App screens"
      >
        {STEPS.map((s, n) => (
          <button
            key={s.tab}
            role="tab"
            aria-selected={n === i}
            onClick={() => setI(n)}
            className={cn(
              "relative overflow-hidden rounded-full border px-3.5 py-1.5 text-[12.5px] transition-colors",
              n === i
                ? "border-obsidian bg-obsidian text-bone"
                : "border-obsidian/15 text-obsidian/70 hover:border-obsidian/40",
            )}
          >
            <span className="mono mr-1.5 opacity-50">0{n + 1}</span>
            {s.tab}
            {n === i && !hold && (
              <motion.span
                key={i}
                className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-brass"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: STEP_MS / 1000, ease: "linear" }}
              />
            )}
          </button>
        ))}
      </div>
      <p className="mt-3 min-h-[1.5em] text-[14px] text-obsidian/65">
        {STEPS[i].note}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ phone */

function Phone({ i }: { i: number }) {
  return (
    <div className="rounded-[22px] bg-[#111] p-[5px] shadow-[0_40px_60px_-30px_rgba(0,0,0,.7)]">
      <div
        className="relative flex aspect-[9/16] flex-col overflow-hidden rounded-[18px] bg-[#efe7dd]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(7,94,84,.07) 1px, transparent 1px)",
          backgroundSize: "9px 9px",
        }}
      >
        <div className="flex items-center gap-1.5 bg-[#075e54] px-2 py-1.5 text-white">
          <span className="grid h-4 w-4 place-items-center rounded-full bg-white/25 text-[7px] font-semibold">
            MM
          </span>
          <span className="text-[8.5px] font-medium leading-tight md:text-[9.5px]">
            Madina Medical
            <span className="block text-[7px] opacity-70">online</span>
          </span>
        </div>
        <div className="flex flex-1 flex-col justify-end gap-1.5 overflow-hidden p-1.5 text-[8px] leading-snug text-[#111] md:text-[9px]">
          <Bubble show me>
            bhai 10 dabbe Augmentin 625 aur 5 patte Risek 20mg bhej do
          </Bubble>
          <Bubble show={i >= 1} me>
            <span className="flex items-center gap-1">
              <span className="grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full bg-[#075e54] text-[6px] text-white">
                ▶
              </span>
              <span className="flex h-3 flex-1 items-center gap-[1.5px]">
                {Array.from({ length: 16 }, (_, k) => (
                  <motion.span
                    key={k}
                    className="w-[1.5px] rounded-full bg-black/50"
                    animate={
                      i === 1
                        ? { height: ["30%", `${40 + ((k * 37) % 60)}%`, "30%"] }
                        : { height: `${30 + ((k * 23) % 60)}%` }
                    }
                    transition={{
                      duration: 0.8,
                      repeat: i === 1 ? Infinity : 0,
                      delay: k * 0.04,
                    }}
                  />
                ))}
              </span>
              <span className="text-[6.5px] opacity-60">0:07</span>
            </span>
          </Bubble>
          <Bubble show={i >= 0}>
            &apos;Risek 20mg&apos; mein se konsa? <b>1)</b> Sachet <b>2)</b>{" "}
            Capsules
          </Bubble>
          <Bubble show={i >= 1} me>
            1
          </Bubble>
          <Bubble show={i >= 2} me>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={asset("samples/photo-order-list.png")}
              alt=""
              className="h-12 w-full rounded-[4px] object-cover"
            />
          </Bubble>
          <Bubble show={i >= 3}>
            <span className="flex items-center gap-1">
              <span className="grid h-4 w-3.5 place-items-center rounded-[2px] bg-[#d33] text-[5px] font-bold text-white">
                PDF
              </span>
              Bill W-000002 · Rs 9,900 ✓
            </span>
          </Bubble>
          <Bubble show={i >= 3} me>
            shukriya bhai 🙏
          </Bubble>
        </div>
        <div className="flex items-center gap-1 px-1.5 pb-1.5">
          <span className="flex-1 rounded-full bg-white px-2 py-1 text-[7.5px] text-black/40 md:text-[8.5px]">
            Message
          </span>
          <motion.span
            className="grid h-5 w-5 place-items-center rounded-full bg-[#00a884] text-white"
            animate={i === 1 ? { scale: [1, 1.18, 1] } : { scale: 1 }}
            transition={{ duration: 0.9, repeat: i === 1 ? Infinity : 0 }}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-2.5 w-2.5"
              fill="currentColor"
              aria-hidden
            >
              <path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-2.1A7 7 0 0 0 19 12h-2Z" />
            </svg>
          </motion.span>
        </div>
      </div>
    </div>
  );
}

function Bubble({
  show,
  me,
  children,
}: {
  show: boolean;
  me?: boolean;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          layout
          initial={{ opacity: 0, y: 8, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: LUX }}
          className={cn(
            "max-w-[88%] rounded-[7px] px-1.5 py-1 shadow-[0_1px_0_rgba(0,0,0,.12)]",
            me ? "self-end bg-[#d9fdd3]" : "self-start bg-white",
          )}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ bill */

function Bill({ i }: { i: number }) {
  const approved = i >= 3;
  return (
    <div className="relative rounded-[14px] border border-obsidian/10 bg-bone p-3 shadow-[0_40px_60px_-30px_rgba(10,11,10,.55)] md:p-4">
      <div className="flex items-baseline justify-between">
        <span className="mono text-[9px] uppercase tracking-[0.14em] text-obsidian/55 md:text-[10px]">
          {approved ? "Bill" : "Draft bill"}
        </span>
        <span className="mono text-[9px] text-obsidian/45 md:text-[10px]">
          {approved ? "W-000002" : "AO-000001"}
        </span>
      </div>
      <ul className="mt-2 space-y-1.5">
        {BILL.map((l, k) => (
          <motion.li
            key={l.n}
            initial={false}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 border-b border-dashed border-obsidian/15 pb-1.5 text-[10px] md:text-[11.5px]"
          >
            <motion.span
              className={cn(
                "grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full text-[7px] text-white",
                l.ask && i === 0 ? "bg-brass" : "bg-emerald",
              )}
              initial={false}
              animate={{ scale: [0.6, 1] }}
              transition={{ delay: k * 0.15 }}
              key={`${i}-${k}`}
            >
              {l.ask && i === 0 ? "?" : "✓"}
            </motion.span>
            <span className="flex-1 truncate font-medium text-obsidian">
              {l.ask && i === 0 ? "Risek 20mg: which one?" : l.n}
            </span>
            <span className="mono text-obsidian/60">
              {l.v.toLocaleString("en-PK")}
            </span>
          </motion.li>
        ))}
      </ul>
      <div className="mt-2 flex items-baseline justify-between">
        <span className="mono text-[9px] uppercase tracking-[0.14em] text-obsidian/50">
          Total
        </span>
        <span className="text-[15px] font-semibold tracking-tight text-obsidian md:text-[18px]">
          Rs 9,900
        </span>
      </div>
      <AnimatePresence>
        {approved && (
          <motion.div
            initial={{ opacity: 0, scale: 1.8, rotate: -24 }}
            animate={{ opacity: 1, scale: 1, rotate: -12 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 16 }}
            className="mono absolute -top-4 right-3 rounded-[6px] border-2 border-emerald bg-bone px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald md:text-[12px]"
          >
            Approved
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
