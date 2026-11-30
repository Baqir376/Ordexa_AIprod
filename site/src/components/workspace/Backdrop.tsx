"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";
import { useEffect } from "react";

/**
 * The workspace's room: soft colour clouds in the brand colours drifting behind frosted glass, a faint dot grid that
 * leans with the pointer (parallax), and medicine shapes floating at different depths. Decorative, fixed, no events.
 */
export function Backdrop() {
  const mx = useSpring(useMotionValue(0), { stiffness: 40, damping: 20 });
  const my = useSpring(useMotionValue(0), { stiffness: 40, damping: 20 });
  useEffect(() => {
    const move = (e: PointerEvent) => {
      mx.set((e.clientX / innerWidth - 0.5) * 2);
      my.set((e.clientY / innerHeight - 0.5) * 2);
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, [mx, my]);
  const gridPos = useMotionTemplate`${mx}px ${my}px`;
  const far = { x: useMotionTemplate`calc(${mx} * -14px)`, y: useMotionTemplate`calc(${my} * -14px)` };
  const near = { x: useMotionTemplate`calc(${mx} * 30px)`, y: useMotionTemplate`calc(${my} * 30px)` };

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-paper">
      {/* colour clouds */}
      <motion.div style={far} className="absolute inset-0">
        <div className="absolute -left-[10vw] -top-[15vh] h-[60vh] w-[60vh] rounded-full bg-mint opacity-90 blur-[90px] [animation:drift-a_18s_ease-in-out_infinite]" />
        <div className="absolute right-[-12vw] top-[5vh] h-[55vh] w-[55vh] rounded-full bg-sky opacity-80 blur-[100px] [animation:drift-b_22s_ease-in-out_infinite]" />
        <div className="absolute bottom-[-20vh] left-[30vw] h-[60vh] w-[60vh] rounded-full bg-turmeric opacity-45 blur-[110px] [animation:drift-c_26s_ease-in-out_infinite]" />
        <div className="absolute bottom-[5vh] right-[10vw] h-[30vh] w-[30vh] rounded-full bg-rx opacity-20 blur-[90px] [animation:drift-a_20s_ease-in-out_infinite_reverse]" />
      </motion.div>
      {/* dot grid */}
      <motion.div
        className="absolute inset-0 opacity-60"
        style={{ backgroundImage: "radial-gradient(rgba(22,21,20,.14) 1px, transparent 1.4px)", backgroundSize: "26px 26px", backgroundPosition: gridPos }}
      />
      {/* floating shapes, nearer ones move more */}
      <motion.div style={near} className="absolute inset-0">
        <Pill className="left-[3%] top-[22%] rotate-[-28deg]" a="#e2402b" />
        <Pill className="right-[2%] top-[62%] rotate-[35deg] scale-75" a="#0e5a3a" b="#cde6d3" />
        <Tablet className="left-[44%] top-[88%]" />
        <Pill className="left-[30%] top-[4%] rotate-[12deg] scale-50 opacity-70" a="#f1b21a" />
      </motion.div>
      <div className="absolute inset-0 [background:radial-gradient(120%_80%_at_50%_0%,transparent_60%,rgba(243,238,227,.7))]" />
    </div>
  );
}

function Pill({ className, a, b = "#ffffff" }: { className: string; a: string; b?: string }) {
  return (
    <motion.div className={`absolute ${className}`} animate={{ y: [0, -14, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
      <svg width="130" height="56" viewBox="0 0 130 56" className="drop-shadow-[0_14px_20px_rgba(22,21,20,.18)]">
        <defs>
          <linearGradient id={`g${a}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".55" />
            <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M28 2h37v52H28a26 26 0 0 1 0-52Z" fill={a} />
        <path d="M65 2h37a26 26 0 0 1 0 52H65Z" fill={b} />
        <rect x="2" y="2" width="126" height="52" rx="26" fill={`url(#g${a})`} />
      </svg>
    </motion.div>
  );
}

function Tablet({ className }: { className: string }) {
  return (
    <motion.div className={`absolute ${className}`} animate={{ rotate: [0, 20, 0] }} transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}>
      <svg width="80" height="80" viewBox="0 0 80 80" className="drop-shadow-[0_14px_20px_rgba(22,21,20,.15)]">
        <circle cx="40" cy="40" r="36" fill="#fff" />
        <path d="M12 40h56" stroke="#dcd2bd" strokeWidth="3" strokeLinecap="round" />
        <circle cx="40" cy="40" r="36" fill="none" stroke="#e8e0cf" strokeWidth="2" />
      </svg>
    </motion.div>
  );
}
