"use client";

import { AnimatePresence, motion, useMotionValue, useSpring, useVelocity, useTransform } from "motion/react";
import { useEffect, useState } from "react";

/**
 * Custom cursor (mouse only): a dot that sits on the pointer and a ring that trails it on a spring. The ring
 * stretches with speed, grows over anything clickable, and shows a label from the nearest [data-cursor] ("Play",
 * "Try", "Spin me"...). It inverts what is under it (mix-blend-difference), so it reads on dark and light sections.
 */
export function Cursor() {
  const [on, setOn] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [hot, setHot] = useState(false);
  const [down, setDown] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 420, damping: 34, mass: 0.6 });
  const ry = useSpring(y, { stiffness: 420, damping: 34, mass: 0.6 });
  const vx = useVelocity(x);
  const vy = useVelocity(y);
  const speed = useTransform(() => Math.min(Math.hypot(vx.get(), vy.get()) / 2400, 0.45));
  const stretch = useSpring(useTransform(speed, (s) => 1 + s), { stiffness: 300, damping: 30 });
  const squash = useSpring(useTransform(speed, (s) => 1 - s * 0.6), { stiffness: 300, damping: 30 });
  const angle = useTransform(() => (Math.atan2(vy.get(), vx.get()) * 180) / Math.PI);

  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setOn(true);
    document.documentElement.classList.add("has-cursor");
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const el = e.target as HTMLElement | null;
      const tagged = el?.closest?.("[data-cursor]") as HTMLElement | null;
      setLabel(tagged?.dataset.cursor ?? document.body.dataset.cursor ?? null);
      setHot(Boolean(el?.closest?.("a,button,[role=button],input,textarea,label,select")));
    };
    const d = () => setDown(true);
    const u = () => setDown(false);
    const leave = () => x.set(-100);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", d);
    addEventListener("pointerup", u);
    document.addEventListener("pointerleave", leave);
    return () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", d);
      removeEventListener("pointerup", u);
      document.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, [x, y]);

  if (!on) return null;
  const size = label ? 84 : hot ? 54 : 34;
  return (
    <div className="pointer-events-none fixed inset-0 z-[200] mix-blend-difference" aria-hidden>
      <motion.div className="absolute left-0 top-0" style={{ x: rx, y: ry }}>
        <motion.div
          className="-translate-x-1/2 -translate-y-1/2 rounded-full border border-white"
          style={{ rotate: angle, scaleX: label ? 1 : stretch, scaleY: label ? 1 : squash }}
          animate={{ width: size, height: size, backgroundColor: label ? "rgba(255,255,255,1)" : "rgba(255,255,255,0)", scale: down ? 0.85 : 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 28 }}
        />
        <AnimatePresence>
          {label && (
            <motion.span
              key={label}
              className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider text-black"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
      <motion.div className="absolute left-0 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" style={{ x, y }} />
    </div>
  );
}
