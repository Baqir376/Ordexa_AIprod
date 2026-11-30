"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";

/*
 * Sound, made in the browser with Web Audio (no files to download): a soft ambient chord under the page, and small
 * sounds for clicks, hovers, the approval stamp and the pill burst. Browsers do not allow sound before the visitor
 * interacts, so it starts on the first click, tap or key press; the speaker button in the nav turns it off (and the
 * choice is remembered).
 */
type Fx = "tick" | "click" | "stamp" | "pop" | "whoosh";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let pad: { stop: () => void } | null = null;
let muted = false;

function ensure(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function startPad() {
  const c = ensure();
  if (!c || !master || pad) return;
  // Dm9-ish, very quiet, slowly breathing: warm, not a "tech" drone
  const out = c.createGain();
  out.gain.value = 0;
  out.gain.linearRampToValueAtTime(0.05, c.currentTime + 4);
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 900;
  out.connect(lp).connect(master);
  const lfo = c.createOscillator();
  const lfoGain = c.createGain();
  lfo.frequency.value = 0.07;
  lfoGain.gain.value = 300;
  lfo.connect(lfoGain).connect(lp.frequency);
  lfo.start();
  const oscs = [146.83, 220, 261.63, 329.63, 440].map((f, i) => {
    const o = c.createOscillator();
    o.type = i % 2 ? "sine" : "triangle";
    o.frequency.value = f;
    o.detune.value = (i - 2) * 4;
    const g = c.createGain();
    g.gain.value = i === 0 ? 0.5 : 0.22;
    o.connect(g).connect(out);
    o.start();
    return o;
  });
  pad = {
    stop: () => {
      out.gain.linearRampToValueAtTime(0, c.currentTime + 1);
      setTimeout(() => [...oscs, lfo].forEach((o) => o.stop()), 1100);
    },
  };
}

const ENABLED = false; // sound is off on the professional site; kept for a possible opt-in later

export function sfx(kind: Fx) {
  if (muted || !ENABLED) return;
  const c = ensure();
  if (!c || !master) return;
  const t = c.currentTime;
  const g = c.createGain();
  g.connect(master);
  const o = c.createOscillator();
  o.connect(g);
  if (kind === "tick") {
    o.type = "sine";
    o.frequency.setValueAtTime(2200, t);
    g.gain.setValueAtTime(0.025, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    o.start(t);
    o.stop(t + 0.05);
  } else if (kind === "click") {
    o.type = "triangle";
    o.frequency.setValueAtTime(900, t);
    o.frequency.exponentialRampToValueAtTime(420, t + 0.08);
    g.gain.setValueAtTime(0.09, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.start(t);
    o.stop(t + 0.13);
  } else if (kind === "stamp") {
    o.type = "sine";
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(50, t + 0.18);
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.start(t);
    o.stop(t + 0.32);
    // paper slap: a burst of filtered noise
    const n = c.createBufferSource();
    const buf = c.createBuffer(1, c.sampleRate * 0.08, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
    n.buffer = buf;
    const ng = c.createGain();
    ng.gain.value = 0.25;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1800;
    n.connect(bp).connect(ng).connect(master);
    n.start(t);
  } else if (kind === "pop") {
    o.type = "sine";
    o.frequency.setValueAtTime(600 + Math.random() * 500, t);
    o.frequency.exponentialRampToValueAtTime(1500, t + 0.06);
    g.gain.setValueAtTime(0.06, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.start(t);
    o.stop(t + 0.1);
  } else {
    const n = c.createBufferSource();
    const buf = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    n.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = 1.5;
    f.frequency.setValueAtTime(300, t);
    f.frequency.exponentialRampToValueAtTime(3000, t + 0.45);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.06, t + 0.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    n.connect(f).connect(g);
    n.start(t);
  }
}

/** Starts sound on the first interaction, adds hover ticks and click sounds to every link and button. */
export function SoundEngine() {
  useEffect(() => {
    try {
      muted = localStorage.getItem("ordexa-sound") === "off";
    } catch {}
    const first = () => {
      if (!muted) startPad();
      removeEventListener("pointerdown", first);
      removeEventListener("keydown", first);
    };
    addEventListener("pointerdown", first);
    addEventListener("keydown", first);
    let last: Element | null = null;
    let lastAt = 0;
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !ctx) return;
      const el = (e.target as HTMLElement).closest?.("a,button");
      if (el && el !== last && performance.now() - lastAt > 60) {
        sfx("tick");
        lastAt = performance.now();
      }
      last = el;
    };
    const click = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest?.("a,button")) sfx("click");
    };
    addEventListener("pointerover", over);
    addEventListener("click", click, true);
    return () => {
      removeEventListener("pointerdown", first);
      removeEventListener("keydown", first);
      removeEventListener("pointerover", over);
      removeEventListener("click", click, true);
    };
  }, []);
  return null;
}

export function SoundToggle() {
  const [off, setOff] = useState(false);
  useEffect(() => setOff(muted), []);
  const toggle = () => {
    muted = !muted;
    setOff(muted);
    try {
      localStorage.setItem("ordexa-sound", muted ? "off" : "on");
    } catch {}
    const c = ensure();
    if (master && c) master.gain.linearRampToValueAtTime(muted ? 0 : 0.9, c.currentTime + 0.3);
    if (!muted) startPad();
  };
  return (
    <button
      onClick={toggle}
      aria-label={off ? "Turn sound on" : "Turn sound off"}
      data-cursor={off ? "Sound on" : "Mute"}
      className="grid h-9 w-9 place-items-center rounded-full text-ink/70 transition hover:bg-ink/5 hover:text-ink"
    >
      <span className="flex h-3.5 items-end gap-[2px]">
        {[0, 1, 2, 3].map((i) => (
          <motion.span
            key={i}
            className="w-[2px] rounded-full bg-current"
            animate={off ? { height: 2 } : { height: [3, 12, 5, 9, 3] }}
            transition={off ? { duration: 0.2 } : { duration: 1.1 + i * 0.15, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </span>
    </button>
  );
}
