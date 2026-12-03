"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { asset, cn } from "@/lib";

import { blobToBase64, type Input, SAMPLES, shrinkImage } from "./api";

export type Send =
  | { mode: "sample"; id: string; input: Input }
  | { mode: "live"; input: Input; body: { kind: "text" | "image" | "audio"; text?: string; media_base64?: string; media_type?: string } };

const TABS = [
  ["type", "Type"],
  ["voice", "Voice note"],
  ["photo", "Photo"],
  ["samples", "Samples"],
] as const;
type Tab = (typeof TABS)[number][0];

const EXAMPLES = [
  "bhai 10 dabbe Augmentin 625 aur 5 patte Risek 20mg bhej do, 3 botal Gaviscon bhi",
  "السلام علیکم، دس ڈبے پیناڈول ایکسٹرا اور پانچ بوتل کالپول بھیج دیں",
  "panadol extra 12 box, flagyl 400 4 box, brufen 400 2 box",
];
const MAX_REC = 60;

export function Composer({ live, busy, onSend, initialText = "" }: { live: boolean; busy: boolean; onSend: (s: Send) => void; initialText?: string }) {
  const [tab, setTab] = useState<Tab>(live ? "type" : "samples");
  useEffect(() => setTab((t) => (live ? (initialText ? "type" : t) : "samples")), [live, initialText]);
  return (
    <div className="flex h-full min-w-0 flex-col">
      <LayoutGroup id="composer-tabs">
        <div className="flex gap-1 rounded-full border border-white/80 bg-white/40 p-1 shadow-[inset_0_1px_0_#fff] backdrop-blur">
          {TABS.map(([k, label]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={cn("relative flex-1 rounded-full px-2 py-2 text-[13px] font-medium transition-colors", tab === k ? "text-paper" : "text-ink/75 hover:text-ink")}
            >
              {tab === k && <motion.span layoutId="ctab" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
      </LayoutGroup>
      <div className="relative mt-4 min-h-[300px] flex-1">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }} className="h-full">
            {!live && tab !== "samples" ? (
              <Offline />
            ) : tab === "type" ? (
              <TypeIt busy={busy} onSend={onSend} initial={initialText} />
            ) : tab === "voice" ? (
              <Record busy={busy} onSend={onSend} />
            ) : tab === "photo" ? (
              <Photo busy={busy} onSend={onSend} />
            ) : (
              <Samples busy={busy} live={live} onSend={onSend} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Offline() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-ink/20 p-6 text-center">
      <div className="text-[15px] font-semibold">The live AI server is not on right now</div>
      <p className="max-w-xs text-[13.5px] leading-relaxed text-ink/75">
        Typing, recording and photos need the live server. The five samples still work: they show what Ordexa really read from
        them. Or download the app and run everything on your laptop.
      </p>
    </div>
  );
}

function SendButton({ disabled, busy, onClick, children }: { disabled?: boolean; busy: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <motion.button
      disabled={disabled || busy}
      onClick={onClick}
      whileTap={{ scale: 0.95 }}
      data-cursor={disabled || busy ? undefined : "Send"}
      className={cn("inline-flex items-center gap-2 rounded-full px-5 py-3 text-[14px] font-semibold transition", disabled || busy ? "border-2 border-ink/20 bg-ink/5 text-ink/75" : "border-2 border-ink bg-wa text-ink shadow-[3px_3px_0_0_#161514] hover:brightness-105")}
    >
      {busy ? "Ordexa is reading…" : children}
    </motion.button>
  );
}

function TypeIt({ busy, onSend, initial }: { busy: boolean; onSend: (s: Send) => void; initial: string }) {
  const [text, setText] = useState(initial);
  useEffect(() => void (initial && setText(initial)), [initial]);
  const send = () => text.trim() && onSend({ mode: "live", input: { kind: "text", text: text.trim() }, body: { kind: "text", text: text.trim() } });
  return (
    <div className="flex h-full flex-col gap-3">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, 600))}
        onKeyDown={(e) => e.key === "Enter" && (e.metaKey || e.ctrlKey) && send()}
        dir="auto"
        placeholder="Type an order like a chemist shop would, in English, Roman Urdu or Urdu…"
        className="min-h-[150px] flex-1 resize-none rounded-2xl border border-white/80 bg-white/60 p-4 text-[15px] leading-relaxed text-ink shadow-[inset_0_2px_6px_rgba(22,21,20,.06)] outline-none backdrop-blur transition focus:border-bottle/50 focus:bg-white/80"
      />
      <div className="flex flex-wrap gap-1.5">
        {EXAMPLES.map((e) => (
          <button key={e} onClick={() => setText(e)} className={cn("max-w-full truncate rounded-full border border-ink/20 px-3 py-1.5 text-[12px] text-ink/75 transition hover:border-ink/20 hover:text-ink", /[؀-ۿ]/.test(e) && "font-urdu")}>
            {e.length > 38 ? e.slice(0, 38) + "…" : e}
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] text-ink/75">{text.length}/600</span>
        <SendButton busy={busy} disabled={!text.trim()} onClick={send}>
          Send on WhatsApp ↗
        </SendButton>
      </div>
    </div>
  );
}

function Record({ busy, onSend }: { busy: boolean; onSend: (s: Send) => void }) {
  const [state, setState] = useState<"idle" | "rec" | "ending" | "done" | "denied">("idle");
  const [secs, setSecs] = useState(0);
  const [levels, setLevels] = useState<number[]>(Array(32).fill(0.05));
  const [clip, setClip] = useState<{ blob: Blob; url: string } | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const stopAll = useRef<() => void>(() => {});

  useEffect(() => () => stopAll.current(), []);
  // Recorded files carry no length, so the player shows a wrong bar and can stop early: make the browser work it out.
  const fixLength = (a: HTMLAudioElement) => {
    if (a.duration !== Infinity && !Number.isNaN(a.duration)) return;
    const back = () => { a.removeEventListener("timeupdate", back); a.currentTime = 0; };
    a.addEventListener("timeupdate", back);
    a.currentTime = 1e7;
  };

  const start = async () => {
    try {
      // Plain, clean microphone: echo cancellation clips the start of words on a single mic, and the server does its own
      // noise clean-up, so the browser's noise suppression stays off too.
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: true },
      });
      const type = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"].find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
      const mr = new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 96000 });
      const parts: Blob[] = [];
      mr.ondataavailable = (e) => e.data.size && parts.push(e.data);
      // live level meter
      const ac = new AudioContext();
      const an = ac.createAnalyser();
      an.fftSize = 64;
      ac.createMediaStreamSource(stream).connect(an);
      const buf = new Uint8Array(an.frequencyBinCount);
      let raf = 0, t0 = 0, ending = false;
      const release = () => {
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((t) => t.stop());
        void ac.close();
      };
      mr.onstop = () => {
        release(); // the microphone is released only after the last piece of audio is saved
        const blob = new Blob(parts, { type: mr.mimeType || "audio/webm" });
        setClip({ blob, url: URL.createObjectURL(blob) });
        setState("done");
      };
      // Stop keeps listening for half a second, so the last word is never cut off.
      const finish = () => {
        if (ending || mr.state !== "recording") return;
        ending = true;
        setState("ending");
        setTimeout(() => mr.state === "recording" && mr.stop(), 600);
      };
      const tick = () => {
        an.getByteFrequencyData(buf);
        setLevels(Array.from(buf.slice(0, 32), (v) => Math.max(0.05, v / 255)));
        const s = (performance.now() - t0) / 1000;
        setSecs(s);
        if (s >= MAX_REC) finish();
        raf = requestAnimationFrame(tick);
      };
      // The timer and the red button start only when recording has really begun, so the first word is kept.
      mr.onstart = () => {
        t0 = performance.now();
        raf = requestAnimationFrame(tick);
        setState("rec");
      };
      stopAll.current = () => {
        if (mr.state === "recording") finish();
        else release();
      };
      setClip(null);
      setSecs(0);
      mr.start(250); // saves audio every quarter second, so nothing is lost if the page is busy
      rec.current = mr;
    } catch {
      setState("denied");
    }
  };
  const stop = () => stopAll.current();
  const send = async () => {
    if (!clip) return;
    onSend({ mode: "live", input: { kind: "voice", audioUrl: clip.url }, body: { kind: "audio", media_base64: await blobToBase64(clip.blob), media_type: clip.blob.type.split(";")[0] } });
  };

  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 rounded-2xl bg-wa-chat p-5 text-center">
      <div className="flex h-16 w-full max-w-xs items-center justify-center gap-[3px]">
        {levels.map((v, i) => (
          <motion.span key={i} className={cn("w-[4px] rounded-full", state === "rec" ? "bg-wa" : "bg-ink/25")} animate={{ height: `${Math.round(v * 100)}%` }} transition={{ duration: 0.08 }} />
        ))}
      </div>
      <div className="font-mono text-sm text-ink/75">
        {state === "rec" ? `0:${String(Math.floor(secs)).padStart(2, "0")} / 1:00` : state === "ending" ? "Saving…" : state === "done" ? "Recorded" : state === "denied" ? "Microphone blocked: allow it in the browser" : "Say an order, in Urdu, Roman Urdu or English"}
      </div>
      <motion.button
        onClick={state === "rec" ? stop : state === "ending" ? undefined : start}
        whileTap={{ scale: 0.9 }}
        data-cursor={state === "rec" ? "Stop" : "Record"}
        className={cn("relative grid h-20 w-20 place-items-center rounded-full text-ink shadow-[0_0_0_8px_rgba(37,211,102,.12)]", state === "rec" ? "bg-rx" : "bg-wa")}
        aria-label={state === "rec" ? "Stop recording" : "Start recording"}
      >
        {state === "rec" && <motion.span className="absolute inset-0 rounded-full border-2 border-rx" animate={{ scale: [1, 1.5], opacity: [0.8, 0] }} transition={{ duration: 1.2, repeat: Infinity }} />}
        {state === "rec" ? <span className="h-6 w-6 rounded-md bg-ink" /> : <MicIcon />}
      </motion.button>
      {clip && (
        <div className="flex w-full flex-col items-center gap-3">
          <audio src={clip.url} controls preload="metadata" onLoadedMetadata={(e) => fixLength(e.currentTarget)} className="h-9 w-full max-w-xs" />
          <SendButton busy={busy} onClick={send}>
            Send voice note ↗
          </SendButton>
        </div>
      )}
      <div className="text-[12px] text-ink/75">e.g. “Bhai das dabbe Augmentin aur paanch dabbe Risek bhej dein”</div>
    </div>
  );
}

function MicIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-8 w-8" fill="currentColor" aria-hidden>
      <path d="M12 15a3.5 3.5 0 0 0 3.5-3.5v-6a3.5 3.5 0 1 0-7 0v6A3.5 3.5 0 0 0 12 15Zm6-3.5a1 1 0 1 0-2 0 4 4 0 0 1-8 0 1 1 0 1 0-2 0 6 6 0 0 0 5 5.91V20H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-2.59a6 6 0 0 0 5-5.91Z" />
    </svg>
  );
}

function Photo({ busy, onSend }: { busy: boolean; onSend: (s: Send) => void }) {
  const [img, setImg] = useState<{ blob: Blob; url: string } | null>(null);
  const [drag, setDrag] = useState(false);
  const take = async (f?: File | null) => {
    if (!f || !f.type.startsWith("image/")) return;
    const blob = await shrinkImage(f);
    setImg({ blob, url: URL.createObjectURL(blob) });
  };
  const send = async () =>
    img && onSend({ mode: "live", input: { kind: "photo", imageUrl: img.url }, body: { kind: "image", media_base64: await blobToBase64(img.blob), media_type: "image/jpeg" } });
  return (
    <div className="flex h-full flex-col gap-3">
      <label
        data-cursor="Drop"
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          void take(e.dataTransfer.files[0]);
        }}
        className={cn("flex min-h-[220px] flex-1 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed p-4 text-center transition", drag ? "border-wa bg-wa/10" : "border-ink/20 bg-wa-chat hover:border-ink/20")}
      >
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img.url} alt="Your order photo" className="max-h-60 rounded-lg" />
        ) : (
          <>
            <span className="text-3xl">▣</span>
            <span className="text-[15px] font-medium">Drop a photo of a handwritten order list</span>
            <span className="text-[12.5px] text-ink/75">or tap to choose one, or take one with your phone&apos;s camera</span>
          </>
        )}
        <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => void take(e.target.files?.[0])} />
      </label>
      <div className="flex items-center justify-between">
        <button onClick={async () => take(new File([await (await fetch(asset("samples/photo-order-list.png"))).blob()], "list.png", { type: "image/png" }))} className="text-[12.5px] text-ink/75 underline-offset-4 hover:text-ink hover:underline">
          Use the sample list
        </button>
        <SendButton busy={busy} disabled={!img} onClick={send}>
          Send photo ↗
        </SendButton>
      </div>
    </div>
  );
}

function Samples({ busy, live, onSend }: { busy: boolean; live: boolean; onSend: (s: Send) => void }) {
  const pick = async (id: string) => {
    const s = SAMPLES.find((x) => x.id === id)!;
    const kind = s.kind as "text" | "voice" | "photo";
    const input: Input = { kind, text: s.text ?? undefined, imageUrl: kind === "photo" ? asset(s.file!) : undefined, audioUrl: kind === "voice" ? asset(s.file!) : undefined, label: s.label };
    if (!live) return onSend({ mode: "sample", id, input });
    if (kind === "text") return onSend({ mode: "live", input, body: { kind: "text", text: s.text! } });
    const blob = await (await fetch(asset(s.file!))).blob();
    onSend({ mode: "live", input, body: { kind: kind === "photo" ? "image" : "audio", media_base64: await blobToBase64(blob), media_type: kind === "photo" ? "image/png" : "audio/ogg" } });
  };
  return (
    <div className="grid min-w-0 grid-cols-1 gap-2">
      {SAMPLES.map((s, i) => (
        <motion.button
          key={s.id}
          disabled={busy}
          onClick={() => void pick(s.id)}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          whileHover={{ x: 4 }}
          data-cursor="Send"
          className="flex w-full min-w-0 items-center gap-3 rounded-2xl border border-white/80 bg-white/50 p-3 text-left shadow-[0_8px_20px_-12px_rgba(22,21,20,.35)] backdrop-blur transition hover:bg-white/80 disabled:opacity-50"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/[0.06] font-mono text-[12px] text-ink/70">{s.kind === "text" ? "Aa" : s.kind === "photo" ? "▣" : "◉"}</span>
          <span className="min-w-0">
            <span className="block text-[14px] font-medium">{s.label}</span>
            <span className={cn("block truncate text-[12.5px] text-ink/75", s.id === "urdu" && "font-urdu")}>{s.text ?? (s.kind === "photo" ? "A photo of a handwritten list" : "A real noisy voice note")}</span>
          </span>
          <span className="ml-auto text-ink/75">↗</span>
        </motion.button>
      ))}
      <p className="mt-1 text-[12px] text-ink/75">
        {live ? "Samples are sent to the live AI, like any message." : "Sample mode: these show Ordexa's real recorded output for each file."}
      </p>
    </div>
  );
}
