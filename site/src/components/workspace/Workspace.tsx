"use client";

import { AnimatePresence, motion, useMotionTemplate, useMotionValue } from "motion/react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { asset, cn, DOWNLOAD, EASE } from "@/lib";

import { Mark } from "../Mark";
import { sfx } from "../Sound";
import { API, checkLive, type Input, type Kind, type Result, runLive, sampleResult, type Status, TryError } from "./api";
import { Backdrop } from "./Backdrop";
import { Bill } from "./Bill";
import { Composer, type Send } from "./Composer";
import { MatchMap, type Session, Stats } from "./Insights";

const STEPS: Record<Kind, string[]> = {
  text: ["Message received", "AI reads the order lines", "Matching against the catalogue", "Checking stock, price and safety"],
  photo: ["Photo received", "Vision model reads the handwriting", "Matching against the catalogue", "Checking stock, price and safety"],
  voice: ["Voice note received", "Cleaning street noise", "Speech to text (Whisper)", "AI reads the order lines", "Matching sound-alikes"],
};

type Run = { id: number; input: Input; phase: "running" | "done" | "error"; result?: Result; error?: string; t0: number };

export function Workspace() {
  const [status, setStatus] = useState<Status>({ state: API ? "checking" : "samples" });
  const [run, setRun] = useState<Run | null>(null);
  const [history, setHistory] = useState<Run[]>([]);
  const [guide, setGuide] = useState(false);
  const [picks, setPicks] = useState<Record<number, number>>({});
  const [session, setSession] = useState<Session>([]);
  const [initialText, setInitialText] = useState("");
  useEffect(() => {
    // text typed into the landing page's order box arrives as ?text=
    const t = new URLSearchParams(location.search).get("text");
    if (t) setInitialText(t.slice(0, 600));
  }, []);

  // find out whether the live server is on; a free server may need up to a minute to wake
  useEffect(() => {
    if (!API) return;
    let stop = false;
    const ctl = new AbortController();
    const t0 = Date.now();
    const poll = async () => {
      while (!stop) {
        try {
          const s = await checkLive(AbortSignal.timeout(8000));
          if (!stop) setStatus(s);
          return;
        } catch {
          if (stop) return;
          if (Date.now() - t0 > 75_000) return setStatus({ state: "samples" });
          setStatus({ state: "waking" });
          await new Promise((r) => setTimeout(r, 3000));
        }
      }
    };
    void poll();
    return () => {
      stop = true;
      ctl.abort();
    };
  }, []);

  useEffect(() => {
    try {
      if (!localStorage.getItem("ordexa-guide")) setGuide(true);
    } catch {}
  }, []);

  const send = useCallback(async (s: Send) => {
    sfx("whoosh");
    const r: Run = { id: Date.now(), input: s.input, phase: "running", t0: performance.now() };
    setRun(r);
    setPicks({});
    try {
      let result: Result;
      if (s.mode === "sample") {
        await new Promise((res) => setTimeout(res, 2600)); // the recorded run, paced like the real one
        result = sampleResult(s.id);
      } else {
        result = await runLive(s.body);
      }
      const done: Run = { ...r, phase: "done", result };
      setRun(done);
      setHistory((h) => [done, ...h].slice(0, 8));
      setSession((s) => [...s, { kind: s.length >= 0 ? done.input.kind : "text", lines: result.lines.length, questions: result.questions.length, approved: false, total: 0 }]);
    } catch (e) {
      setRun({ ...r, phase: "error", error: e instanceof TryError ? e.message : "Could not reach the live server. Try a sample, or try again in a minute." });
    }
  }, []);

  return (
    <div className="relative isolate min-h-svh text-obsidian">
      <Backdrop />
      <div className="mx-auto max-w-[1500px] px-3 pt-24 md:px-6 md:pt-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mono text-[11px] uppercase tracking-[0.16em] text-obsidian/55">[ Console · the real order desk ]</div>
            <h1 className="mt-2 text-[clamp(2rem,4vw,3.4rem)] font-medium leading-none tracking-[-0.045em]">
              Send an order. <span className="font-serif italic text-emerald">Approve the bill.</span>
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <StatusPill s={status} />
            <button onClick={() => setGuide(true)} className="group min-h-10 whitespace-nowrap rounded-full border hairline bg-raised px-4 text-[13px] hover:border-obsidian">
              How it works
            </button>
          </div>
        </div>
        <Telemetry status={status} run={run} runs={session.length} />
      </div>

      <main inert={guide} className="mx-auto grid gap-4 max-w-[1500px] gap-4 p-3 md:p-6 lg:grid-cols-[minmax(320px,0.9fr)_minmax(320px,1fr)_minmax(380px,1.2fr)]">
        <Panel n={1} title="Send an order, as a shop" hint="Type it, say it, or snap a photo">
          <Composer live={status.state === "live"} busy={run?.phase === "running"} onSend={send} initialText={initialText} />
          {history.length > 0 && (
            <div className="mt-5 border-t border-ink/20 pt-4">
              <div className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink/75">Your tries</div>
              <div className="space-y-1.5">
                {history.map((h) => (
                  <button key={h.id} onClick={() => setRun(h)} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[12.5px] text-ink/75 hover:bg-ink/5 hover:text-ink">
                    <span className="font-mono text-[10px] text-ink/75">{h.input.kind}</span>
                    <span className="truncate">{h.input.label ?? h.input.text ?? (h.input.kind === "photo" ? "Photo" : "Voice note")}</span>
                    <span className="ml-auto shrink-0 font-mono text-[10px] text-ink/75">{h.result?.lines.length ?? 0} lines</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </Panel>

        <Panel n={2} title="Ordexa reads it" hint="Live, step by step" glow={run?.phase === "running"}>
          <Reader run={run} />
        </Panel>

        <Panel n={3} title="You approve the bill" hint="Answer what is unclear, then approve" light>
          <AnimatePresence mode="wait">
            {run?.phase === "done" && run.result ? (
              <motion.div key={run.id} className="h-full" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: EASE }}>
                <Bill
                  r={run.result}
                  onNew={() => setRun(null)}
                  picks={picks}
                  setPicks={setPicks}
                  onApproved={(total) => setSession((s) => s.map((x, i) => (i === s.length - 1 ? { ...x, approved: true, total } : x)))}
                />
              </motion.div>
            ) : (
              <motion.div key="empty" className="flex h-full min-h-[300px] flex-col items-center justify-center gap-3 p-8 text-center text-ink/75" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Ghost />
                <div className="text-[15px] font-medium text-ink/70">{run?.phase === "running" ? "Drafting the bill…" : "The draft bill appears here"}</div>
                <div className="max-w-xs text-[13px]">Ordexa only proposes. Nothing is billed until a person approves.</div>
              </motion.div>
            )}
          </AnimatePresence>
        </Panel>
      </main>
      <section aria-label="Session insights" className="mx-auto grid max-w-[1500px] gap-4 px-3 pb-6 md:px-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Stats session={session} />
        </div>
        <div className="lg:col-span-7">
          <Panel n={4} title="Match map" hint="What the shop said, wired to what Ordexa considered" short>
            <MatchMap r={run?.phase === "done" ? run.result ?? null : null} picks={picks} setPicks={setPicks} />
          </Panel>
        </div>
      </section>
      <p className="mx-auto max-w-[1500px] px-4 pb-10 text-[12px] text-ink/75 md:px-6">
        {status.state === "live"
          ? `Live: your messages are read by the real Ordexa server against ${status.business ?? "the demo business"}'s catalogue (prices are placeholders). Nothing you send is stored. Text, audio and photos are processed by Groq's AI.`
          : "Sample mode: the five samples show Ordexa's real recorded output. Download the app to run everything on your own laptop."}
      </p>
      <AnimatePresence>{guide && <Guide onClose={() => { setGuide(false); try { localStorage.setItem("ordexa-guide", "1"); } catch {} }} />}</AnimatePresence>
    </div>
  );
}

/**
 * A frosted-glass panel: blur of the colour clouds behind, a white rim, a soft light that follows the cursor across it,
 * and (while Ordexa is working on it) a slowly turning glow around the border.
 */
function Panel({ n, title, hint, light, glow, short, children }: { n: number; title: string; hint: string; light?: boolean; glow?: boolean; short?: boolean; children: React.ReactNode }) {
  const mx = useMotionValue(-500);
  const my = useMotionValue(-500);
  const spot = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, rgba(255,255,255,.55), transparent 65%)`;
  return (
    <motion.section
      initial={{ opacity: 0, y: 30, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, ease: EASE, delay: n * 0.1 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
      }}
      className={cn("group relative min-w-0 rounded-[28px] p-[2px]", short ? "h-full" : "min-h-[440px] lg:min-h-[640px]")}
    >
      {/* border: a quiet white rim, or a turning glow while working */}
      <div className="absolute inset-0 overflow-hidden rounded-[28px] bg-white/70 p-[2px] [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]">
        <AnimatePresence>
          {glow && (
            <motion.div
              className="absolute left-1/2 top-1/2 h-[200%] w-[200%] -translate-x-1/2 -translate-y-1/2 [animation:spin-slow_3.5s_linear_infinite] [background:conic-gradient(from_0deg,transparent_0deg,#0e5a3a_100deg,#b08d57_160deg,transparent_220deg)]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
          )}
        </AnimatePresence>
      </div>
      <div className="relative flex h-full flex-col overflow-hidden rounded-[26px] bg-white/45 shadow-[0_30px_80px_-30px_rgba(22,21,20,.45),inset_0_1px_0_rgba(255,255,255,.9)] backdrop-blur-2xl backdrop-saturate-150">
        <motion.div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: spot }} />
        <div className={cn("relative flex items-center gap-3 border-b border-white/70 px-5 py-4", light ? "bg-emerald/[0.08]" : "bg-white/35")}>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-ink font-mono text-[12px] font-bold text-paper shadow-[0_6px_14px_-4px_rgba(22,21,20,.5)]">{n}</span>
          <div>
            <div className="text-[15px] font-semibold leading-tight">{title}</div>
            <div className="text-[12px] text-ink/90">{hint}</div>
          </div>
        </div>
        <div className={cn("relative min-w-0 flex-1", light ? "" : "p-4 md:p-5")}>{children}</div>
      </div>
    </motion.section>
  );
}

function StatusPill({ s }: { s: Status }) {
  const [label, cls, dot] =
    s.state === "live"
      ? [`Live AI · ${s.products ?? ""} medicines`, "bg-mint text-bottle", "bg-wa"]
      : s.state === "waking"
        ? ["Waking the live server… (free server, up to a minute)", "bg-turmeric/35 text-ink", "bg-turmeric"]
        : s.state === "checking"
          ? ["Connecting…", "bg-ink/5 text-ink/75", "bg-ink/40"]
          : ["Sample mode", "bg-ink/5 text-ink/75", "bg-ink/30"];
  return (
    <span className={cn("flex min-w-0 items-center gap-1.5 truncate rounded-full px-2.5 py-1 text-[12px] font-medium", cls)}>
      <span className="relative flex h-2 w-2 shrink-0">
        {s.state !== "samples" && <span className={cn("absolute inset-0 animate-ping rounded-full opacity-60", dot)} />}
        <span className={cn("relative h-2 w-2 rounded-full", dot)} />
      </span>
      <span className="truncate">{label}</span>
    </span>
  );
}

function Reader({ run }: { run: Run | null }) {
  const steps = run ? STEPS[run.input.kind] : [];
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!run) return;
    setShown(0);
    const ids = steps.map((_, i) => setTimeout(() => setShown((n) => Math.max(n, i + 1)), 400 + i * 650));
    return () => ids.forEach(clearTimeout);
  }, [run?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const done = run?.phase === "done";
  const active = done ? steps.length : Math.min(shown, steps.length - 1);
  const secs = useMemo(() => (run?.result?.elapsedMs ? (run.result.elapsedMs / 1000).toFixed(1) : null), [run]);

  if (!run)
    return (
      <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-4 text-center">
        <motion.div animate={{ rotate: [0, 8, -8, 0] }} transition={{ duration: 6, repeat: Infinity }}>
          <Mark className="h-16 w-16 text-ink/15" />
        </motion.div>
        <div className="text-[15px] font-medium text-ink/70">Waiting for an order</div>
        <div className="max-w-xs text-[13px] text-ink/75">Send something from the left. You&apos;ll see each step Ordexa takes, as it happens.</div>
      </div>
    );

  return (
    <div className="flex flex-col gap-3">
      {/* what the shop sent */}
      <motion.div initial={{ opacity: 0, y: 14, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="max-w-[92%] self-end rounded-2xl rounded-tr-sm bg-wa-out text-ink p-3 text-[14.5px]">
        {run.input.kind === "text" && <span dir="auto" className={cn(/[؀-ۿ]/.test(run.input.text ?? "") && "urdu block text-[16px]")}>{run.input.text}</span>}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {run.input.kind === "photo" && <img src={run.input.imageUrl} alt="Order photo" className="max-h-56 rounded-lg" />}
        {run.input.kind === "voice" && <audio src={run.input.audioUrl} controls className="h-9 w-64 max-w-full" />}
      </motion.div>

      <ol className="mt-1 space-y-2.5 rounded-2xl border border-white/80 bg-white/55 p-4 shadow-[inset_0_1px_0_#fff] backdrop-blur">
        {steps.map((label, i) => {
          const ok = done || i < active;
          const now = !done && i === active && run.phase === "running";
          return (
            <motion.li key={label} className="flex items-center gap-3 text-[14px]" initial={{ opacity: 0, x: -10 }} animate={{ opacity: i <= active || done ? 1 : 0.3, x: 0 }} transition={{ delay: i * 0.05 }}>
              <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 text-[11px] transition-colors", ok ? "border-ink bg-wa text-ink" : now ? "border-ink" : "border-ink/20")}>
                {ok ? "✓" : now ? <span className="h-2 w-2 animate-ping rounded-full bg-ink" /> : ""}
              </span>
              <span className={cn(now && "shimmer-text font-medium")}>{label}</span>
            </motion.li>
          );
        })}
        {done && (
          <motion.li initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pl-9 font-mono text-[11.5px] text-ink/75">
            {run.result?.live ? `done in ${secs ?? "—"} s · ${run.result.model.replace("groq:", "")}` : "recorded run · " + run.result?.model.replace("groq:", "")}
          </motion.li>
        )}
      </ol>

      {run.phase === "error" && <div className="rounded-xl border border-rx/40 bg-rx/10 p-3 text-[13.5px] text-rx">{run.error}</div>}

      {done && run.result?.transcript && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-white/80 bg-white/60 p-4 backdrop-blur">
          <div className="mb-1 font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink/75">What Ordexa heard</div>
          <div dir="auto" className={cn("text-[15px]", /[؀-ۿ]/.test(run.result.transcript) && "urdu text-[17px]")}>
            {run.result.transcript.split(" ").map((w, i) => (
              <motion.span key={i} initial={{ opacity: 0, filter: "blur(6px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ delay: i * 0.06 }}>
                {w}{" "}
              </motion.span>
            ))}
          </div>
        </motion.div>
      )}
      {done &&
        run.result?.questions.map((q, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.25 }} className="max-w-[92%] self-start whitespace-pre-line rounded-2xl rounded-tl-sm bg-white text-ink p-3 text-[13px] leading-relaxed">
            <span className="font-medium text-wa-deep">Ordexa asks the shop on WhatsApp</span>
            {"\n"}
            {q}
          </motion.div>
        ))}
    </div>
  );
}

function Ghost() {
  return (
    <div className="w-56 space-y-2 opacity-60">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-9 rounded-lg bg-[linear-gradient(90deg,rgba(15,16,22,.05),rgba(15,16,22,.1),rgba(15,16,22,.05))] bg-[length:200%_100%] animate-shimmer" />
      ))}
    </div>
  );
}

const GUIDE = [
  ["Be the chemist shop", "On the left, send an order the way shops do on WhatsApp: type it, record a voice note, or send a photo of a handwritten list. Or pick one of five samples."],
  ["Watch Ordexa read it", "In the middle you see each step: cleaning the audio, speech to text, reading the order lines, matching them to the catalogue."],
  ["Be the distributor", "On the right is the draft bill. Where a name is unclear, pick the right product, as the shop would answer the bot. Then approve."],
];

function Guide({ onClose }: { onClose: () => void }) {
  const [i, setI] = useState(0);
  return (
    <motion.div className="fixed inset-0 z-[120] grid place-items-center bg-black/60 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        role="dialog"
        aria-label="How the workspace works"
        onClick={(e) => e.stopPropagation()}
        initial={{ y: 30, scale: 0.96, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 20, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 28 }}
        className="w-full max-w-md rounded-[28px] border hairline bg-raised p-7 shadow-[0_30px_80px_-30px_rgba(10,11,10,.45)]"
      >
        <div className="mb-6 flex gap-1.5">
          {GUIDE.map((_, k) => (
            <span key={k} className="h-1 flex-1 overflow-hidden rounded-full bg-ink/5">
              <motion.span className="block h-full bg-emerald" initial={false} animate={{ width: k <= i ? "100%" : "0%" }} />
            </span>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
            <div className="mono mb-3 grid h-10 w-10 place-items-center rounded-full bg-obsidian text-sm text-bone">{i + 1}</div>
            <div className="text-xl font-semibold tracking-tight">{GUIDE[i][0]}</div>
            <p className="mt-2 text-[15px] leading-relaxed text-ink/75">{GUIDE[i][1]}</p>
          </motion.div>
        </AnimatePresence>
        <div className="mt-7 flex justify-between">
          <button onClick={onClose} className="text-[14px] text-ink/75 hover:text-ink">
            Skip
          </button>
          <button onClick={() => (i < GUIDE.length - 1 ? setI(i + 1) : onClose())} className="min-h-11 rounded-full bg-obsidian px-5 text-[14px] font-medium text-bone hover:bg-emerald">
            {i < GUIDE.length - 1 ? "Next" : "Start"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/** mono system telemetry: where reads go, what answered, how fast */
function Telemetry({ status, run, runs }: { status: Status; run: Run | null; runs: number }) {
  const [clock, setClock] = useState("");
  useEffect(() => {
    const id = setInterval(() => setClock(new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Karachi", hour12: false })), 1000);
    return () => clearInterval(id);
  }, []);
  const r = run?.result;
  const cells: [string, string][] = [
    ["Mode", status.state === "live" ? "LIVE AI" : status.state === "waking" ? "WAKING" : "SAMPLES"],
    ["Endpoint", API ? API.replace(/^https?:\/\//, "") : "recorded runs"],
    ["Last model", r ? r.model.replace("groq:", "") || "rules" : "—"],
    ["Latency", r?.elapsedMs ? `${(r.elapsedMs / 1000).toFixed(1)} s` : r ? "recorded" : "—"],
    ["Lines · asks", r ? `${r.lines.length} · ${r.questions.length}` : "—"],
    ["Runs", String(runs).padStart(2, "0")],
    ["PKT", clock || "--:--:--"],
  ];
  return (
    <div className="mono mt-6 grid grid-cols-2 overflow-hidden rounded-[18px] border hairline bg-raised/70 text-[10.5px] uppercase tracking-[0.12em] backdrop-blur sm:grid-cols-4 lg:grid-cols-7">
      {cells.map(([k, v], i) => (
        <div key={k} className={cn("px-4 py-3", i > 0 && "border-l hairline")}>
          <div className="text-obsidian/45">{k}</div>
          <div className="mt-1 truncate text-obsidian/85">{v}</div>
        </div>
      ))}
    </div>
  );
}
