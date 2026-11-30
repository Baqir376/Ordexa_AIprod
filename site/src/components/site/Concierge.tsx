"use client";

import { AnimatePresence, motion, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { asset, cn, DOWNLOAD } from "@/lib";
import { readOrder } from "@/lib/reader";

/*
 * The Ordexa concierge: a frosted capsule in the corner with a live equalizer. It opens a drawer (a bottom sheet on
 * phones) with a voice orb. Speak or type: an order is read on the spot (in-browser preview reader) and can be sent to
 * the console for the real AI; questions about the product get straight answers. Speech-to-text uses the browser's
 * own recogniser where it exists (Chrome, Edge, Safari); replies can be read aloud.
 */

type Msg = { from: "you" | "ordexa"; text: string; link?: { href: string; label: string } };

const SR: (new () => SpeechRecognitionLike) | undefined =
  typeof window !== "undefined" ? ((window as unknown as Record<string, unknown>).SpeechRecognition ?? (window as unknown as Record<string, unknown>).webkitSpeechRecognition) as never : undefined;
type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start(): void;
  stop(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

function answer(q: string): Msg {
  const t = q.toLowerCase();
  const { lines } = readOrder(q);
  if (lines.length) {
    const parts = lines.map((l) => (l.choices.length === 1 ? `${l.qty} ${l.unit} ${l.choices[0].name}` : `${l.qty} ${l.unit} of ${l.heard}, and I'd ask the shop which one: ${l.choices.map((c) => c.name).join(" or ")}`));
    const total = lines.reduce((a, l) => a + (l.choices.length === 1 ? l.choices[0].price * l.qty : 0), 0);
    return {
      from: "ordexa",
      text: `I read ${lines.length} line${lines.length > 1 ? "s" : ""}: ${parts.join("; ")}.${total ? ` Draft so far Rs ${total.toLocaleString("en-US")}.` : ""} Nothing is billed until a person approves. Want the real AI to read it?`,
      link: { href: asset(`app/?text=${encodeURIComponent(q)}`), label: "Open in the console" },
    };
  }
  if (/(price|cost|qeemat|kitne|plan|subscription)/.test(t))
    return { from: "ordexa", text: "Pricing per distributor per month is being set with the first pilot distributors. The laptop edition is free to try today, and the AI runs on free Groq tiers during the pilot." };
  if (/(download|install|windows|laptop|setup)/.test(t))
    return { from: "ordexa", text: "The Windows installer carries the whole system: the app, its own database, the server and the AI reader. Run it, press Activate, and the demo business with 852 medicines is ready.", link: { href: DOWNLOAD, label: "Download for Windows" } };
  if (/(safe|privacy|data|secure|guess|wrong|mistake)/.test(t))
    return { from: "ordexa", text: "The AI only proposes a draft. It has no database access, prices come from your own ERP, look-alike medicines are asked about and never guessed, and a person approves every bill. In our red-team tests, 16 of 16 attacks were handled safely." };
  if (/(voice|urdu|audio|noise|whisper)/.test(t))
    return { from: "ordexa", text: "Voice notes are cleaned of street noise, transcribed with Whisper using your own brand names as hints, and matched across Urdu and English. On orders mixed with real recorded street noise, 80.6% of items were read right, up from 35.8%." };
  if (/(photo|picture|handwrit|image)/.test(t))
    return { from: "ordexa", text: "A photo of a handwritten list is read by a vision model and shown right next to the draft lines, so staff can compare before approving." };
  if (/(how|work|what is|kya hai|ordexa)/.test(t))
    return { from: "ordexa", text: "Shops order on WhatsApp the way they always have. Ordexa reads each text, voice note or photo against your catalogue, asks the shop when a name is unclear, and drafts the bill. A person approves; the bill, stock and ledger update together and the PDF goes back on WhatsApp." };
  return { from: "ordexa", text: "Try an order, like “10 dabbe augmentin aur 5 patte risek”, or ask me about voice notes, safety, pricing or the download." };
}

export function Concierge() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "ordexa", text: "Assalam-o-alaikum. I'm the Ordexa order desk. Say or type an order the way a chemist would, or ask me anything." }]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceOut, setVoiceOut] = useState(false);
  const [level, setLevel] = useState(0);
  const rec = useRef<SpeechRecognitionLike | null>(null);
  const stopMeter = useRef<() => void>(() => {});
  const list = useRef<HTMLDivElement>(null);
  const x = useSpring(0, { stiffness: 200, damping: 16 });
  const y = useSpring(0, { stiffness: 200, damping: 16 });

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);
  useEffect(() => () => stopMeter.current(), []);

  const say = (q: string) => {
    if (!q.trim()) return;
    const reply = answer(q.trim());
    setMsgs((m) => [...m, { from: "you", text: q.trim() }, reply]);
    setInput("");
    if (voiceOut && "speechSynthesis" in window) {
      const u = new SpeechSynthesisUtterance(reply.text);
      u.rate = 1.02;
      u.onstart = () => setSpeaking(true);
      u.onend = () => setSpeaking(false);
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    }
  };

  const listen = async () => {
    if (!SR) return;
    if (listening) return rec.current?.stop();
    const r = new SR();
    r.lang = "en-PK"; // Roman Urdu orders come through best as en-PK; brand names stay in Latin letters
    r.interimResults = true;
    r.continuous = false;
    let finalText = "";
    r.onresult = (e) => {
      let interim = "";
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalText += res[0].transcript;
        else interim += res[0].transcript;
      }
      setInput(finalText + interim);
    };
    r.onend = () => {
      setListening(false);
      stopMeter.current();
      if (finalText) say(finalText);
    };
    r.onerror = () => setListening(false);
    rec.current = r;
    // a level meter for the orb (the recogniser itself gives no audio level)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ac = new AudioContext();
      const an = ac.createAnalyser();
      an.fftSize = 256;
      ac.createMediaStreamSource(stream).connect(an);
      const buf = new Uint8Array(an.fftSize);
      let raf = 0;
      const tick = () => {
        an.getByteTimeDomainData(buf);
        let sum = 0;
        for (const v of buf) sum += ((v - 128) / 128) ** 2;
        setLevel(Math.min(1, Math.sqrt(sum / buf.length) * 4));
        raf = requestAnimationFrame(tick);
      };
      tick();
      stopMeter.current = () => {
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((t) => t.stop());
        void ac.close();
        setLevel(0);
      };
    } catch {}
    setListening(true);
    r.start();
  };

  return (
    <>
      {/* launcher capsule */}
      <AnimatePresence>
        {!open && (
          <motion.button
            key="launcher"
            onClick={() => setOpen(true)}
            onPointerMove={(e) => {
              if (e.pointerType !== "mouse") return;
              const r = e.currentTarget.getBoundingClientRect();
              x.set((e.clientX - r.left - r.width / 2) * 0.3);
              y.set((e.clientY - r.top - r.height / 2) * 0.4);
            }}
            onPointerLeave={() => {
              x.set(0);
              y.set(0);
            }}
            style={{ x, y }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            data-cursor="Talk"
            aria-label="Open the Ordexa voice concierge"
            className="group fixed bottom-5 right-5 z-[90] flex min-h-12 items-center gap-3 rounded-full border border-white/60 bg-white/55 py-2 pl-3 pr-4 shadow-[0_10px_40px_-10px_rgba(14,90,58,.45)] backdrop-blur-[16px]"
          >
            <span className="flex h-6 items-end gap-[3px]" aria-hidden>
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.span
                  key={i}
                  className="w-[3px] rounded-full bg-emerald"
                  animate={{ height: ["30%", "100%", "45%", "80%", "30%"] }}
                  transition={{ duration: 1 + i * 0.13, repeat: Infinity, ease: "easeInOut", delay: i * 0.08 }}
                />
              ))}
            </span>
            <span className="text-left">
              <span className="block text-[13px] font-semibold leading-tight text-obsidian">
                <span className="roll">
                  <span>Ask Ordexa</span>
                  <span aria-hidden>Say an order</span>
                </span>
              </span>
              <span className="mono block text-[10px] uppercase tracking-[0.12em] text-obsidian/60">
                [ Voice AI · Online <span className="text-emerald">●</span> ]
              </span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* drawer / bottom sheet */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-[95] bg-obsidian/20 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              role="dialog"
              aria-label="Ordexa concierge"
              className="fixed inset-x-0 bottom-0 z-[100] flex max-h-[88svh] flex-col rounded-t-[28px] border border-white/70 bg-white/80 shadow-[0_-20px_60px_-20px_rgba(10,11,10,.35)] backdrop-blur-[16px] md:inset-y-4 md:left-auto md:right-4 md:max-h-none md:w-[420px] md:rounded-[28px]"
              initial={{ y: "100%", x: 0 }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
            >
              <div className="flex items-center justify-between border-b hairline px-5 py-4">
                <div>
                  <div className="text-[15px] font-semibold">Ordexa order desk</div>
                  <div className="mono text-[10.5px] uppercase tracking-[0.14em] text-obsidian/55">
                    [ {listening ? "listening" : speaking ? "speaking" : "ready"} · preview reader ]
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setVoiceOut(!voiceOut);
                      if (voiceOut) speechSynthesis?.cancel();
                    }}
                    className={cn("mono min-h-10 rounded-full px-3 text-[11px] uppercase tracking-[0.1em]", voiceOut ? "bg-emerald text-white" : "text-obsidian/60 hover:bg-obsidian/5")}
                    aria-pressed={voiceOut}
                  >
                    Read aloud
                  </button>
                  <button onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full text-lg hover:bg-obsidian/5" aria-label="Close">
                    ×
                  </button>
                </div>
              </div>

              <div className="grid place-items-center py-5">
                <Orb active={listening || speaking} level={listening ? level : speaking ? 0.5 : 0} />
              </div>

              <div ref={list} className="flex-1 space-y-3 overflow-y-auto px-5 pb-4" data-lenis-prevent>
                {msgs.map((m, i) => (
                  <div key={i} className={cn("max-w-[88%] rounded-2xl border px-4 py-3 text-[14px] leading-relaxed", m.from === "you" ? "ml-auto border-emerald/20 bg-emerald/[0.06]" : "border-white/80 bg-white/70")}>
                    {m.from === "ordexa" && i === msgs.length - 1 ? <Stream text={m.text} /> : m.text}
                    {m.link && (
                      <a href={m.link.href} className="mt-2 block w-max rounded-full bg-obsidian px-4 py-2 text-[12.5px] font-medium text-bone hover:bg-emerald">
                        {m.link.label} →
                      </a>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5 px-5 pb-3">
                {["10 dabbe augmentin aur 5 patte risek", "Is it safe?", "How do voice notes work?", "Download"].map((c) => (
                  <button key={c} onClick={() => say(c)} className="min-h-9 rounded-full border hairline bg-white/60 px-3 text-[12px] hover:border-obsidian">
                    {c}
                  </button>
                ))}
              </div>
              <form
                className="flex items-center gap-2 border-t hairline p-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  say(input);
                }}
              >
                {SR && (
                  <button
                    type="button"
                    onClick={() => void listen()}
                    className={cn("grid h-12 w-12 shrink-0 place-items-center rounded-full transition-colors", listening ? "bg-rx text-white" : "bg-emerald text-white")}
                    aria-label={listening ? "Stop listening" : "Speak an order"}
                  >
                    {listening ? "■" : "🎙"}
                  </button>
                )}
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={listening ? "Listening…" : "Type an order or a question"}
                  aria-label="Message to Ordexa"
                  className="min-h-12 flex-1 rounded-full border hairline bg-white/80 px-4 text-[14px] outline-none focus:border-emerald"
                />
                <button type="submit" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-obsidian text-bone" aria-label="Send">
                  ↑
                </button>
              </form>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

/** word-by-word streaming reply */
function Stream({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <span>
      {words.map((w, i) => (
        <motion.span key={i} initial={{ opacity: 0, filter: "blur(4px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ delay: i * 0.035, duration: 0.25 }}>
          {w}{" "}
        </motion.span>
      ))}
    </span>
  );
}

/** the neural voice orb: breathes when idle, swells with the microphone level or while speaking */
function Orb({ active, level }: { active: boolean; level: number }) {
  const s = 1 + level * 0.35;
  return (
    <div className="relative h-28 w-28" aria-hidden>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute inset-0 rounded-full"
          style={{ background: i === 0 ? "radial-gradient(circle at 35% 30%, #3fa67a, #0e5a3a 60%, #0a4429)" : "transparent", border: i ? "1px solid rgba(14,90,58,.35)" : undefined }}
          animate={
            i === 0
              ? { scale: active ? s : [1, 1.04, 1] }
              : { scale: active ? [1, 1.5 + i * 0.25] : [1, 1.15 + i * 0.1], opacity: active ? [0.7, 0] : [0.5, 0] }
          }
          transition={i === 0 ? (active ? { type: "spring", stiffness: 300, damping: 15 } : { duration: 3, repeat: Infinity }) : { duration: active ? 1.1 : 2.6, repeat: Infinity, delay: i * 0.35 }}
        />
      ))}
      <div className="absolute inset-[22%] rounded-full bg-white/15 blur-md" />
    </div>
  );
}
